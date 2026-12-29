---
name: red-directa-en-los-gates
description: "Distinguir si un gate ISWC está en rojo por la red (el proxy del entorno corta el CDN o GitHub) o por el código, y qué hacer en cada caso sin esquivar el proxy ni aflojar pruebas."
disparadores:
  - "unsuccessful tunnel"
  - "CONNECT tunnel failed"
  - "no se pudo traer ... del kit al pin"
  - el gate sale en rojo solo por la red
  - las pruebas que consultan el CDN fallan
---

# Runbook: ¿el gate está rojo por la red o por el código?

Los gates bajan cosas del CDN y de GitHub (el conversor, las paletas del pin, las precargas, `git fetch`). Si el entorno tiene un
proxy que no permite esos dominios, fallan con «unsuccessful tunnel» o «CONNECT tunnel failed, response 403» aunque el código esté bien.

## Rutas

`<BAUL>` es la carpeta de trabajo del PC (la carpeta `VPS` del disco `D:`).

| PC | VPS |
| --- | --- |
| `<BAUL>/transversales/iswc-full/base/iswc-ui-kit` | `/root/work/transversales/iswc-full/base/iswc-ui-kit` |

Vale para cualquier repo ISWC: los pasos se corren en el que falla.

## Pasos

1. Ejecuta: busca en el registro del gate `unsuccessful tunnel`, `CONNECT tunnel failed` o `598`
   - Verifica: sale alguno, y la dirección es del CDN o de GitHub.
   - Si falla: si no sale, el rojo es de código o de pin: este runbook no aplica.
2. Ejecuta: `curl -s -o /dev/null -w "%{http_code}\n" <la dirección que falló>`
   - Verifica: `200`: la red pasa ahora, sigue en el paso 4.
   - Si falla: `404`: el pin no existe, es del código. `000` o `403`: paso 3.
3. Ejecuta: `env | grep -i proxy | sed "s#//.*@#//***@#"`
   - Verifica: sabes si hay un proxy, sin enseñar sus claves.
   - Si falla: con proxy: no lo esquives, PARA y pide al autor que permita el dominio. Sin proxy: es la red del equipo, espera y repite una vez.
4. Ejecuta: `deno task test:all` (en el VPS, `turno-pesado deno task test:all`; en el PC, en el turno compartido)
   - Verifica: `build`, `check`, `pin`, `test:health` y `test:e2e` en PASS, `peor exit = 0` y 0 saltadas.
   - Si falla: arregla el primer rojo y repite. No aflojes ni saltes pruebas; el enfriamiento de las verdes no se desactiva.

## Lo que no se hace

- Quitar el proxy, vaciar sus variables ni empujar por otra salida: la lista de dominios la decide el autor.
- Saltar, aislar o aflojar pruebas, ni desactivar su enfriamiento: el arreglo es de red.
- Confirmar `dist/`: lo regenera el sistema al publicar.

## Informe

```
RUNBOOK: red-directa-en-los-gates
NODO: <PC|VPS>
PASOS: <n ok>/4
RESULTADO: <OK|FALLO>
DETALLE: <red|código|pin> · <dominio> · <gate>
```
