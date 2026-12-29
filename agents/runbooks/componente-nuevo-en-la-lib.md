---
name: componente-nuevo-en-la-lib
description: Crear un componente NUEVO en la LIB de interfaz del kit ISWC (iswc-ui-kit): los cuatro archivos, el registro, la página de prueba con el motor de DER, las pruebas y la publicación, sin duplicar lo que ya hay.
disparadores:
  - componente nuevo
  - crear un componente
  - cuatro archivos
  - iswc-preview/v1
  - página de prueba
  - e2e del componente
---

# Runbook: crear un componente nuevo en la LIB (iswc-ui-kit)

Un componente nuevo llega con sus cuatro archivos, un solo registro, su página de prueba y sus pruebas. Para revisar qué exige cada
archivo está la skill `build-component` del kit.

## Rutas

`<BAUL>` es la carpeta de trabajo del PC (la carpeta `VPS` del disco `D:`).

| PC | VPS |
| --- | --- |
| `<BAUL>/transversales/iswc-full/base/iswc-ui-kit` | `/root/work/transversales/iswc-full/base/iswc-ui-kit` |
| `<BAUL>/transversales/iswc-full/base/is-webcomponents` | `/root/work/transversales/iswc-full/base/is-webcomponents` |
| `<BAUL>/transversales/der` | `/root/work/transversales/der` |

En orden: la LIB (los pasos se corren en un worktree propio de ella), el núcleo del kit y DER. El pin del núcleo está en `deno.json`.

## Pasos

1. Ejecuta: `grep -n "<tag>" view/demo/manifest.json src/js/kit-tags.ts`, y mira la carpeta `src/js/components/iswu/<dominio>/`
   - Verifica: no hay un componente que ya haga lo mismo.
   - Si falla: si lo hay, entero o a medias, MEJÓRALO: no crees otro.
2. Ejecuta: escribe `<tag>.ts`, `.scss`, `.md` y `.json` en `src/js/components/iswu/<dominio>/`, los tipos de sus eventos en `schemas/<tag>.schemas.ts` y la lógica sin DOM en `utils/`
   - Verifica: están los cinco archivos y el `.scss` solo usa tokens `--iswc-*` y medidas en `em`.
   - Si falla: `deno check` del componente da `TS4113` y `TS2416` por el núcleo sin tipos, igual que en los demás: solo cuentan los errores distintos.
3. Ejecuta: añade el tag a `APP_TAGS` y a `RUTAS` de `src/js/kit-tags.ts` y su ficha a `view/demo/manifest.json`; corre `deno task build`
   - Verifica: código 0 y `dist/cdn/plugin.json` trae el tag.
   - Si falla: «el tag X no empieza por iswu-»: falta en `APP_TAGS`. «Identifier has already been declared»: hay dos líneas de `APP_TAGS`, deja una con todos.
4. Ejecuta: crea `view/<nombre>/index.html`, añádela a `html` en `src/utils/build.ts` y enlázala en `view/index.html`; repite `deno task build`
   - Verifica: la página muestra todos los estados y marca `data-<nombre>-ready` en el `<html>`.
   - Si falla: mira «La página de prueba».
5. Ejecuta: escribe `agents/tests/<dominio>/<tag>.test.ts` y corre `deno run -A agents/scripts/gate/test-health.mjs --solo=<PREFIJO>`
   - Verifica: verde y `total` mayor que 0.
   - Si falla: `--solo` busca por el NOMBRE de la prueba, no por el archivo. Los identificadores son únicos en todo el repo.
6. Ejecuta: escribe `agents/tests/e2e/<tag>.test.ts` y corre `E2E_FILES=e2e/<tag> deno task test:e2e`
   - Verifica: verde, ninguna saltada.
   - Si falla: mira «El e2e».
7. Ejecuta: `deno task test:all` (en el VPS, `turno-pesado deno task test:all`; en el PC, en el turno compartido)
   - Verifica: `build`, `check`, `pin`, `test:health` y `test:e2e` en PASS, `peor exit = 0` y 0 saltadas.
   - Si falla: arregla el primer rojo y repite. No aflojes ni saltes pruebas; el enfriamiento de las verdes no se desactiva.
8. Ejecuta: confirma solo tus rutas con `git add -- <rutas>` y publica: `git fetch origin`; si main avanzó, `git merge origin/main` y repite el paso anterior; después, `git push origin HEAD:main`
   - Verifica: `git rev-parse HEAD origin/main` da dos veces el mismo SHA.
   - Si falla: en un conflicto de `kit-tags.ts`, `view/demo/manifest.json`, `build.ts` o `view/index.html` conserva las entradas de los DOS lados; `dist/` se regenera, no se resuelve a mano. Nunca rebase ni push forzado.

## La página de prueba

- Orden: sembrar la base, poner los escuchas, cargar el componente (`await L.load('<tag>')`), esperar a que tenga sus datos y solo
  entonces marcar lista la página.
- Se limpia y se siembra en cada carga: si no, queda el estado de la corrida anterior.
- La página y el componente declaran LAS MISMAS entidades en la misma base; con entidades distintas, la segunda conexión se bloquea.
- Es JavaScript plano: una anotación de TypeScript la rompe.
- El bloque de precarga lo escribe el build: tras editar la página, recompila.

## El componente

| Tema | Regla |
| --- | --- |
| Nombres | una propiedad no se llama como un método de la base (`estado`) ni del DOM (`remove`, `append`) |
| `value` | en un control de formulario es texto y ya existe: el importe se llama `amount` |
| Texto vacío | si el vacío significa algo, `@prop({ vacio: true })` |
| Booleano que nace en `true` | el atributo no lo apaga: usa un `enum`, o `reflect: false` y la propiedad |
| Repintado | `render()` puede llevarse el foco: guárdalo antes y devuélvelo en `actualizado()`, o usa `static template` si el DOM es fijo |
| Plantilla | sin atributos parciales ni texto dentro de `<textarea>`; los trozos de SVG, con la etiqueta `svg` |
| `<select>` con opciones pintadas | su valor se pone en `actualizado()`, cuando ya hay opciones |
| Eventos | el aviso sale CON el cambio, antes de guardar en la base |
| Datos que llegan tarde | la lectura de la base no pisa lo que la persona ya escribió |
| Reutilizar | los campos del catálogo se piden con `static override deps`; las reglas comunes viven en `utils/`, nunca copiadas |
| Entidad del dominio | si ya existe, se importa: no hay tabla paralela |

## El e2e

- Cada prueba prepara su propio estado: el enfriamiento puede saltarse la anterior y un reintento encuentra lo que dejó el primero.
- Espera a que el control exista y comprueba que se escribió en él.
- Busca en TODAS las anotaciones del registro, no solo en la última.
- Un elemento con `hidden` conserva su texto: sáltalo al leer.
- Lo proyectado en un slot se lee con `assignedNodes({ flatten: true })`.
- `Cannot read properties of null (reading 'evaluate')`: faltan los ganchos `antes` y `despues` en `definirPruebas`.
- `E2E_FILES` compara con la ruta completa: usa `e2e/<tag>`, no solo el nombre.
- Si falla el e2e de OTRO componente, córrelo solo y compáralo con main antes de tocar nada.

## Saber si un rojo ya estaba en main

1) Abre un worktree limpio de `origin/main` en otra carpeta. 2) Corre allí la MISMA prueba (`--solo=<id>`). 3) Roja en los dos: ya
estaba; anótalo en el informe y no publiques hasta que quede verde. Verde solo en main: el fallo es tuyo. 4) Borra ese worktree con
`git worktree remove`. No uses `git stash`: se comparte entre worktrees y puedes mezclar el trabajo de otro.

## Informe

```
RUNBOOK: componente-nuevo-en-la-lib
NODO: <PC|VPS>
PASOS: <n ok>/8
RESULTADO: <OK|FALLO>
DETALLE: <tag> · <archivos> · <pruebas> · <SHA>
```
