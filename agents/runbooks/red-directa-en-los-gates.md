---
name: red-directa-en-los-gates
description: "Que los gates de un repo ISWC (build, pruebas de salud, e2e y el gate de reportes del CRM) no se caigan por el proxy del entorno: el proxy del nodo no puede tunelizar el CDN de jsdelivr ni GitHub, y el fallo aparece como «unsuccessful tunnel» (error 598 en las pruebas) o «CONNECT tunnel failed, response 403». Usar cuando un gate sale en rojo por red (no por codigo) en cualquier repo del kit, del CRM o de otra app ISWC."
disparadores:
  - "unsuccessful tunnel"
  - "CONNECT tunnel failed"
  - "no se pudo traer ... del kit al pin"
  - el gate sale en rojo solo por la red
  - las pruebas que consultan el CDN fallan
---

# Runbook: los gates con red directa (el proxy del nodo no tuneliza el CDN ni GitHub)

> Qué resuelve: que un gate ISWC en rojo por RED (no por código) se arregle. En el VPS hay un proxy de entorno
> (`HTTPS_PROXY=http://127.0.0.1:<puerto>`) que **no puede tunelizar** el CDN de jsdelivr ni GitHub: el `CONNECT`
> se corta con `403`. Todo lo que baja de la red (el conversor del kit, las paletas del kit al pin, las precargas
> vivas, `git fetch`, `gh pr list`) se cae con «unsuccessful tunnel» o «CONNECT tunnel failed, response 403».

Encargo `iswc-overlays-viewport` (25-dic-2026, reparación): el gate del kit se caía en `W-PAL-03` (las paletas del
kit al pin) y el del CRM en `W-PRC-01` (las precargas vivas) y en el paso `deno task test:reportes` (`git fetch`).
El código estaba bien; la red del nodo no.

## Rutas (por equipo)

| Qué | PC | VPS |
|---|---|---|
| El kit (el conversor y los runners) | `D:/VPS/transversales/iswc-full/base/iswc-ui-kit` | `/root/work/transversales/iswc-full/base/iswc-ui-kit` |
| El CRM (front y el gate de reportes) | `D:/VPS/projs/crm` | `/root/work/projs/crm` |
| El perfil (los runbooks) | `D:/VPS/transversales/dsh-full/agents/dsh-perfiles` | el repo de perfiles del VPS |
| El verificador de red (diagnóstico) | — | `curl -o /dev/null -w '%{http_code}' <url>` (con el proxy del entorno) |

## La regla (lo que no se rompe)

1. **El que baja algo del CDN o de GitHub sale a red directa**: `no_proxy` / `NO_PROXY` con el host, NO con el proxy.
   El valor `*` vale para los runners que lanzan hijos (los hijos heredan la variable).
2. **El que habla con GitHub (git fetch, gh pr list)**: `no_proxy=github.com,api.github.com,*.github.com`.
3. **NO se desactivan pruebas ni el cooldown** por esto: el arreglo es de red, no de test.

## Pasos (con verificación)

1. **Verificar que el fallo es de red y no de código**: repetir la llamada suelta.
   `deno eval "const r = await fetch('<url del CDN>'); console.log(r.status)"` con el proxy sale `200` (el proxy a
   veces deja pasar) pero el fallo es intermitente: la prueba que lo ve falla con `598` (su propio código de error)
   o con «unsuccessful tunnel».
   - Verifica: el error menciona `unsuccessful tunnel` o `CONNECT tunnel failed`, y la URL es del CDN/GitHub.
2. **Kit — el conversor** (`src/utils/build.ts`): el import del conversor es una URL; para que la descarga no pase
   por el proxy se importa de forma dinámica, DESPUÉS de poner `no_proxy`:
   ```ts
   if (!Deno.env.get('no_proxy')?.includes('*')) Deno.env.set('no_proxy', '*');
   if (!Deno.env.get('NO_PROXY')?.includes('*')) Deno.env.set('NO_PROXY', '*');
   const { construirApp, vigilarApp } = await import('https://cdn.jsdelivr.net/gh/.../construir-app.ts');
   ```
   - Verifica: `deno task build` termina en verde y escribe `dist/cdn/deps.json`.
   - Si falla: el pin del kit (`deno.json` → `@jeff-aporta/iswc-base/`) no existe en jsdelivr → NO es red: es pin.
3. **Kit — el runner de salud** (`agents/scripts/gate/test-health.mjs`): mismo `no_proxy=*` al principio (los hijos
   heredan la variable). El runner de e2e (`agents/scripts/gate/e2e/run.ts`) YA lo hacía.
   - Verifica: `deno task test:health --solo=<la prueba que caia>` en verde.
4. **CRM — el front** (`front-crm/src/utils/build.ts`): igual que el paso 2. Y `front-crm/scripts/gate/test-health.mjs`:
   mismo `no_proxy=*`.
   - Verifica: `cd front-crm && deno task check && deno task test` en verde.
5. **CRM — el gate de reportes** (`agents/scripts/reportes-verde.ts`): el `git fetch` y el `gh pr list` salen con
   `no_proxy=github.com,api.github.com,*.github.com` en el `env` del `Deno.Command`.
   - Verifica: `deno task test:reportes` sale 0 y dice «VERDE pulls».
   - Si falla: el rojo es de estado del repo («faltan N commits de origin/main»), no de red: eso NO es de este runbook.
6. **Gate completo** (una vez, al final): el gate declarado de cada repo (`.dsh-agentes.json`), con el cooldown ACTIVO.
   - Verifica: el resumen del gate en verde y `saltadas=0`.

## Qué hacer si falla

- **El proxy deja pasar la URL suelta pero el gate sigue rojo**: el fallo NO era de red → es código o pin. Volver al
  punto 1 con el mensaje exacto del detector.
- **`deno task build` se queda sin `deps.json`**: el conversor bajó a medias → repetir; si persiste, el pin del kit
  no existe (pin, no red).
- **El gate del CRM pide `git pull`**: el repo está atrasado con `origin/main`, no es red. Que lo arregle el agente
  del CRM, no este runbook.

## Lo que NO se toca

- Las pruebas: no se saltan, no se aislan ni se aflojan (el rojo era de red, y el arreglo es de red).
- El cooldown: sigue activo (para forzar una suite, su mecanismo: `until -1`).
- `dist/`: lo regenera el sistema al publicar; el agente no lo commitea.

## Informe (formato fijo)

- CAUSA: red (proxy del nodo) o código (el detector y su mensaje exacto).
- ARREGLO: qué fichero y qué línea (el `no_proxy` de cada punto).
- VERIFICACIÓN: el gate del repo en verde, `saltadas=0`, y el SHA del commit en cada repo tocado.
