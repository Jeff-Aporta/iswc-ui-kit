---
name: modo-dev-en-el-shell
description: Poner las herramientas de DESARROLLO en el armazón de una app (el boton que borra la memoria guardada) sin que la app haga nada: una sola funcion que decide el modo dev, una fila en el pie y la carga perezosa del tag. Usar cuando el plan pida que en modo dev aparezca una herramienta (limpiar preferencias, reiniciar estado) y fuera de dev no, o cuando haya que replicar el modo dev en otro shell, kit o app.
disparadores:
  - modo dev
  - herramientas de desarrollo
  - iswc-prefs-clear
  - borrar la memoria de la app
  - localhost
  - data-dev
  - ?dev=1
  - herramientas en el pie
---

# Runbook: el modo dev en el shell (herramientas de desarrollo sin tocar la app)

> Ubicación: este runbook vive en el **repo de la LIB** (aquí, `iswc-ui-kit/agents/runbooks/`), como manda el
> estándar (`agents/ESTANDAR-AGENTES.md` §7: "los runbooks y scripts de un proyecto viven EN SU REPO").

Encargo (21-dic-2026, `ui-prefs`): en modo dev, toda app que use `<iswc-app-shell>` muestra en su pie el
botón `<iswc-prefs-clear>` (borra las personalizaciones guardadas en `localStorage`) **sin que la app tenga
que hacer nada**; fuera de dev no aparece.

Lo que dejó el encargo:

| Pieza | Ruta |
|---|---|
| La regla del modo dev (UNA función) | `src/js/components/iswu/_shared/modo-dev.ts` (`esModoDev()`) |
| La fila en el pie | `src/js/components/iswu/layout/app-shell.ts` (`#syncDevTools`, part `dev-tools`) |
| El estilo (hereda el color) | `src/js/components/iswu/layout/app-shell.scss` (`.dev-tools`) |
| La página de prueba | `view/app-shell-dev/index.html` |
| Las pruebas | `agents/tests/layout/app-shell-dev.test.ts` (unitarias) y `agents/tests/e2e/app-shell-dev.test.ts` (navegador) |

## Reglas (lo que no se rompe)

1. **UNA sola función decide el modo dev** (`esModoDev()`): si hay dos reglas, las apps se contradicen.
2. La función es **pura si se le da el contexto** (host, query, memoria de la sesión, `data-dev`): así se
   prueba sin navegador. Sin contexto, lee el navegador (y recuerda la decisión de `?dev=1`).
3. La regla del modo dev, por orden (la primera que se cumple gana):
   `?dev=0`/`?dev=off` (NO, y borra la memoria) → `?dev=1` (SÍ, y se recuerda en `sessionStorage['iswc:dev']`)
   → `<html data-dev>` (SÍ, salvo `0`/`false`/`off`) → la sesión recuerda `iswc:dev=1` (SÍ) → host de
   desarrollo (`localhost`, `127.0.0.1`, `[::1]`, `*.localhost`, `*.test`) (SÍ).
4. **El override de la URL manda sobre el host**: sin él, una página servida en `127.0.0.1` NUNCA puede
   probar el caso «fuera de dev» (es la trampa de esta tarea).
5. La herramienta se carga **perezosa** (al loader del kit si está; si no, con `import()` del módulo
   hermano): fuera de dev no se descarga nada.
6. La fila **no fija colores**: hereda el color de letra del pie (el que ya deriva del fondo con
   `superficie`/`bg2font`).
7. En desarrollo la herramienta va **sin confirmación** (`confirm="false"`): no hay nada que perder.

## Pasos (cada uno con su verificación)

1. **La función del modo dev** → `src/js/components/iswu/_shared/modo-dev.ts`.
   - Verifica: `deno check src/js/components/iswu/_shared/modo-dev.ts` (verde) y la prueba unitaria
     `W-ASD-01..04` (verde).

2. **La fila en el pie del shell** → `app-shell.ts`: un `<div class="dev-tools" part="dev-tools" hidden>`
   dentro del `<footer>` del shadow; al conectar, `#syncDevTools()` la llena (o la vacía) según
   `esModoDev()`. El pie se muestra si hay slot `footer` **o** la fila de dev.
   - Verifica: en el navegador, el shadow del shell tiene `.dev-tools` con un `<iswc-prefs-clear>`.

3. **La carga perezosa** → `loader?.ensure?.('iswc-prefs-clear')` y, si el loader no lo trae,
   `import('../feedback/prefs-clear')` (el módulo hermano).
   - Verifica: la consola del navegador NO pide el módulo fuera de dev; en dev, el botón aparece.

4. **El estilo** → `.dev-tools { display:flex; ...; color: inherit; }` (nada de colores).
   - Verifica: la prueba `W-ASD-05` (verde).

5. **La documentación** → la regla del modo dev en `app-shell.md` (sección «Modo dev»), la nota en
   `prefs-clear.md` y un caso nuevo en el `.json` de demo (`sections[].id = "modo-dev"`).
   - Verifica: la prueba `W-ASD-06` (verde).

6. **La página de prueba** → `view/app-shell-dev/index.html` (un `<iswc-app-shell>` sin slot `footer`),
   en la lista de páginas del `build.ts` y enlazada en `view/index.html`.
   - Verifica: `deno task build` la reescribe (la precarga entra entre las marcas) y la página carga.

7. **Las pruebas** → unitarias (`agents/tests/layout/…`) y e2e (`agents/tests/e2e/…`).
   - Verifica: `deno task test:all` en verde (0 saltadas).

8. **La e2e con servidor propio** (para depurar o cuando el runner no levante servidor):
   ```powershell
   python -m http.server 4320 --bind 127.0.0.1        # NUNCA 8080, 4200, 4300, 8766
   $env:E2E_BASE_URL='http://127.0.0.1:4320/'; $env:E2E_FILES='app-shell-dev'; deno task test:e2e
   Stop-Process -Id (Get-Content .tmp-python.pid)      # matar el servidor al terminar
   ```
   - Verifica: `[pruebas] total=3 ok=3 rojos=0 saltadas=0` y el puerto 4320 libre.

## Qué hacer si falla

- **La fila no aparece en dev**: mira el host (`location.hostname`) y la query: con `?dev=0` la fila se
  apaga a propósito. Si el host es `localhost` y no hay `?dev=0`, mira si `<html>` tiene `data-dev="off"`.
- **El botón aparece pero no borra**: el `<iswc-prefs-clear>` pide confirmación si trae `confirm="true"`;
  la fila del shell lo pone con `confirm="false"`. Comprueba que el clic llega al `<button>` INTERNO del
  `<iswc-button>` (el que vive en su shadow), no al host.
- **El módulo del botón no se descarga**: el loader no conoce el tag si la página no cargó el registrador
  de la LIB; entonces entra el `import()` del módulo hermano. Si tampoco, se avisa en la consola (no
  rompe la página).
- **La e2e falla solo en CI**: el mirror local del CDN exige `--ignore-certificate-errors`
  (`agents/tests/e2e/navegador.ts` lo resuelve); usa ese helper en vez de `chromium.launch` a pelo.

## Informe (formato fijo)

- RESULTADO: `verde` | `rojo` | `parcial` — y por qué, en una línea.
- Ficheros: la función del modo dev, el shell, el estilo, la página de prueba y las pruebas.
- Cómo se detecta dev: la lista de reglas, en orden.
- Evidencia: la salida del gate (`total/ok/rojos/saltadas`) y de la e2e.
- SHA en la rama (`origin/<rama>`).
