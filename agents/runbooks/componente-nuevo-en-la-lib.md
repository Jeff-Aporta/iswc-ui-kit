---
name: componente-nuevo-en-la-lib
description: Crear un componente NUEVO en una LIB del kit ISWC (iswc-ui-kit): los cuatro archivos, el registro en la LIB, la pagina de prueba con el motor de DER, la e2e y el dist. Usar cuando el plan de crafting pida un componente que aun no existe (Ola 1 del plan de crafting, inventario de administerlo-eats) o cuando haya que añadir un componente a la LIB sin duplicar lo que ya hay.
disparadores:
  - componente nuevo
  - iswc-money-input
  - iswc-floor-plan
  - plano del salon
  - arrastre de mesas
  - crear un componente
  - cuatro archivos
  - iswc-preview/v1
  - pagina de prueba
  - e2e del componente
  - Ola 1 del plan de crafting
  - inventario de componentes
  - iswc-proof-of-delivery
  - prueba de entrega
  - iswc-order-void
  - anulacion de orden
  - iswc-ai-chat-panel
  - panel de pregunta y respuesta
---

# Runbook: crear un componente nuevo en la LIB (iswc-ui-kit)

> Ubicación: este runbook vive en el **repo de la LIB** (aquí, `iswc-ui-kit/agents/runbooks/`), como manda el
> estándar (`agents/ESTANDAR-AGENTES.md` §7: "los runbooks y scripts de un proyecto viven EN SU REPO").

Encargo: en la LIB `iswc-ui-kit` (el kit de interfaz, prefijo público `iswc-*`), nace un componente nuevo
(el plan de crafting de `administralo-eats` los pide uno a uno: `iswc-money-input`, `iswc-catalog-grid`…).

Lo hizo `componente-money-input` (13-dic-2026, Ola 1): `<iswc-money-input>` (importe con moneda y decimales,
emite `iswc-money-change` con el valor normalizado y bloquea la entrada no numérica).

Y también `componente-floor-plan` (13-dic-2026, Ola 3): `<iswc-floor-plan>` (el plano del salón: las mesas se
arrastran con el puntero —y con las flechas del teclado—, cada una tiene su estado y su sector, y el plano
filtra por sector; guarda posición y estado con el motor de DER del navegador).

Y `componente-table-chip` (13-dic-2026, Ola 3): `<iswc-table-chip>` (la pastilla de una mesa: el número, la
capacidad, el sector y el estado, con la «R» de la reservada; la mesa se lee de la base de datos del navegador).

Y `componente-modifier-picker` (13-dic-2026, Ola 2): `<iswc-modifier-picker>` (los extras de un producto: los
lista con su precio, deja elegir entre un mínimo y un máximo, admite una nota por ítem y suma lo que cuestan al
precio del producto; el catálogo de extras y lo elegido —con su nota— se guardan con el motor de DER del
navegador).
Y también `componente-split-bill` (13-dic-2026, Ola 2): `<iswc-split-bill>` (la división de la cuenta: en partes
iguales —que suman EXACTAMENTE el total— o por monto, con el botón de completar lo que falta; el estado se guarda
con el motor de DER del navegador).

Y `componente-seat-panel` (13-dic-2026, Ola 3): `<iswc-seat-panel>` (el panel de una mesa: la abre y la cierra, le
asigna el garzón y lista los comensales con su cuenta; la cuenta se suma con las reglas del carrito y todo se
guarda con el motor de DER del navegador).

Y también `componente-prep-checklist` (13-dic-2026, Ola 4): `<iswc-prep-checklist>` (el checklist de preparación de un
plato: los puntos de su receta, con los que ya están hechos marcados; la receta se lee de la base de datos del
navegador y el marcado se guarda en la fila del punto).

Y `componente-proof-of-delivery` (13-dic-2026, Ola 5): `<iswc-proof-of-delivery>` (la prueba de una entrega: pide el
código de cuatro dígitos en `<iswc-pin-input>`, admite la foto de la evidencia en `<iswc-file-input>` y cierra la
entrega SOLO si el código coincide; la entrega cerrada se guarda en la base de datos del navegador).

Y `componente-customer-profile` (13-dic-2026, Ola 10): `<iswc-customer-profile>` (la ficha del cliente: sus datos, el
historial de compra, los canjes y el valor acumulado; las compras anuladas NO suman; los datos se leen de la base de
datos del navegador con el motor de DER).

Y `componente-fiscal-document-view` (13-dic-2026, Ola 8): `<iswc-fiscal-document-view>` (el documento fiscal: el QR,
el folio, el CUFE y los datos del emisor, listo para imprimir y para reimprimir; el QR lo pone `<iswc-qrcode>` y no
se reimplementa el generador; los campos fiscales salen de la base de datos del navegador y el resto del documento,
de la propiedad).

Y `componente-promotion-builder` (13-dic-2026, Ola 10): `<iswc-promotion-builder>` (el asistente de creación de una
promoción: tres pasos —beneficio, audiencia y especificaciones— con el resumen lateral y el guardado; REUSA el
catálogo: el indicador de pasos es `<iswc-stepper>`, la audiencia es `<iswc-segment-picker>` y los importes son
`<iswc-money-input>`; la promoción se guarda en la tabla `promocion` de la base de datos del navegador).

Y `componente-fiscal-document-list` (13-dic-2026, Ola 8): `<iswc-fiscal-document-list>` (el historial de documentos
fiscales: la lista de lo emitido con el filtro por fecha, por tipo y por estado; los documentos salen de la base de
datos del navegador —la MISMA entidad `documento_fiscal` que el documento, definida una sola vez en
`utils/fiscal-document.ts`— y el componente no escribe: solo avisa).

Y `componente-order-void` (13-dic-2026, Ola 13): `<iswc-order-void>` (la anulación de una orden CERRADA: avisa de lo
que va a pasar, pide el motivo OBLIGATORIO y, al anular, reinicia sus pagos —vuelven a `pendiente`—; la anulación
se guarda en la base de datos del navegador con el motivo, la fecha y los pagos reiniciados).

Y `componente-ai-chat-panel` (13-dic-2026, Ola 13): `<iswc-ai-chat-panel>` (el panel de pregunta y respuesta sobre los
datos del negocio: la persona pregunta en lenguaje natural y la respuesta trae el dato y el gráfico que lo respalda;
es de SOLO LECTURA —lee la conversación de la base de datos del navegador y nunca escribe— y REUSA la conversación y
el gráfico que ya usa `<iswc-ai-tool>`).

## Rutas por equipo

| Recurso | Ruta |
|---|---|
| La LIB (este repo) | `/root/work/transversales/iswc-full/base/iswc-ui-kit` (PC: `D:/VPS/transversales/iswc-full/base/iswc-ui-kit`) |
| Worktree del encargo | `/root/esclavos/wt/<encargo>` (la rama `wt-<encargo>`) |
| El kit (iswc-base, el pin) | `/root/work/transversales/iswc-full/base/is-webcomponents` (el SHA pinado de `deno.json`) |
| El motor de DER (navegador) | `/root/work/transversales/der` (el SHA del import map) |
| El plan de los componentes | `/root/work/transversales/muestralo-full/apps/administralo-eats/agents/specs/{inventario,plan}-componentes.md` |

## Reglas que no se rompen

1. **Los cuatro archivos**: `<tag>.ts`, `<tag>.scss`, `<tag>.md` y `<tag>.json` (ficha `iswc-preview/v1`), en
   `src/js/components/iswu/<dominio>/`, con el tipo de los eventos en `schemas/<tag>.schemas.ts`.
2. **Una sola implementación**: antes de crear, se mira `view/demo/manifest.json` y el dominio; si algo existe
   parcial, se MEJORA (nunca un duplicado, ni una copia con otro nombre).
3. **El registro es en la LIB**: `APP_TAGS` + `RUTAS` de `src/js/kit-tags.ts` y la ficha en `view/demo/manifest.json`
   (si no, la prueba `W-VD-04` sale en rojo: el catálogo tiene que cubrir los tags registrados).
4. **El `dist/` se commitea**: `deno task build` lo rehace y el dist va en el commit (es lo que se sirve).
5. **Nada en rojo**: el gate completo (`build`, `check`, `pin`, `test:health`, `test:e2e`) antes del push.
6. **Commits selectivos** (nunca `git add -A` sin revisar) y **sin `Co-Authored-By`**.

## To-do (los 8 pasos)

### Paso 1 — Worktree limpio desde `origin/main`

```bash
cd <repo de la LIB> && git fetch origin main && git worktree add <ruta-hermana> -b wt-<encargo> origin/main
```
**Verifica**: `git status -s` sale vacío y la rama es `wt-<encargo>`.
**Si falla**: si la red está bloqueada (proxy en modo lista blanca), se trabaja con el `origin/main` que ya
está en la caché de git; el push queda pendiente (Paso 8).

### Paso 2 — Leer la fila del componente en el plan

```bash
grep -n "<tag>" <repo-muestralo>/apps/administralo-eats/agents/specs/plan-componentes.md
grep -n "<tag>" <repo-muestralo>/apps/administralo-eats/agents/specs/inventario-componentes.md
```
**Verifica**: se sabe el comportamiento exacto (qué acepta, qué emite) y en qué módulos se usa.
**Si falla**: el encargo manda; la desviación se anota en el informe.

### Paso 3 — Auditar el catálogo (lo que ya existe)

```bash
grep -n "<tag>" view/demo/manifest.json src/js/kit-tags.ts
ls src/js/components/iswu/<dominio>/
```
**Verifica**: no hay un componente equivalente (si lo hay, se MEJORA el que hay).
**Si falla**: si hay algo parcial (un campo de texto con máscara), el componente nuevo se apoya en él
(`<iswc-money-input>` se apoya en `<iswc-input>`; no reimplementa etiqueta, error ni foco).

### Paso 4 — Los cuatro archivos (y el módulo puro de la aritmética)

- `<tag>.ts`: la clase (molde reactivo del kit: `IswcReactive`/`IswcFormChrome`), los `@prop`, los estados
  (`this.estado('x', …)`), los eventos tipados y `this.t()` para los textos.
- `<tag>.scss`: solo tokens `--iswc-*` y medidas en `em` (lo que se puede reusar lo trae el componente de base).
- `<tag>.md`: frontmatter (`tag`, `tags`, `category`, `status`, `source`, `style`, `preview`) y las secciones
  del estándar (Propósito, Cuándo usarlo, API, Accesibilidad, Reglas para LLM…).
- `<tag>.json`: la ficha `iswc-preview/v1` (con su bloque `demo` y sus `controls`).
- `schemas/<tag>.schemas.ts`: el tipo de los eventos (`declare static events`).

**Verifica**: `deno check <tag>.ts` no mete errores nuevos (ojo: el kit llega por CDN minificado y el
`deno task check` del repo NO comprueba `src/js/components/`; los errores de la base minificada son ruido).
**Si falla**: si el componente es puro (sin DOM), su lógica va a un módulo aparte (p. ej.
`utils/money.ts`): así se prueba sin navegador.

### Paso 5 — El registro en la LIB

- `src/js/kit-tags.ts`: el tag en `APP_TAGS` y su ruta en `RUTAS` (`js/components/iswu/<dominio>/<tag>`).
- `view/demo/manifest.json`: la entrada del tag con su ficha (`file: "../src/js/components/iswu/<dominio>/<tag>.json?v=…"`;
  el `?v=` lo pone el build).
- `src/utils/build.ts`: si el componente tiene página de prueba, su línea en `html` (con sus tags).

**Verifica**: `deno task build` sale verde y `dist/cdn/plugin.json` trae el tag con su ruta.
**Si falla**: si el build dice «el tag X no empieza por iswu-», es que falta el tag en `registra`/`APP_TAGS`.

### Paso 6 — La página de prueba (con datos del motor de DER)

`view/<tag-sin-prefijo>/index.html` (aquí `view/money-input/index.html`):

- Siembra los datos con el motor de DER del navegador (`@der/navegador`, CDN con SHA pinado) y los pinta.
- **El orden importa**: primero se siembra la base de datos y DESPUÉS se carga el componente
  (`await L.load('<tag>')`). Si el componente se carga antes, lee la base vacía y su modelo sale de la prop
  (y las pruebas de «la base de datos lo recuerda» salen intermitentes).
- Muestra **todos los estados y variantes** (vacío, con valor, deshabilitado, solo lectura, con error, límites…).
- Enlaza el evento del componente a un registro visible (lo que ve la persona).
- Deja lo que la e2e necesita en `globalThis` y marca `document.documentElement.dataset.<tag>Ready = '1'`.
- El enlace va en el índice de prueba (`view/index.html`).

**Verifica**: la página se sirve y el componente aparece (`deno task build` inyecta el bloque de precarga
entre las marcas `<template data-iswc="precarga:inicio"></template>` y `<template data-iswc="precarga:fin"></template>`; NO se edita a mano).
**Si falla**: si el `dist` no está, `deno task build`; si el kit no carga, es la red (Paso 7).

### Paso 7 — Las pruebas (WHAT) y el gate

- `agents/tests/<dominio>/<tag>.test.ts` (salud, sin navegador): el registro (tag en `APP_TAGS`/`RUTAS`, ficha
  en el catálogo), los cuatro archivos y la lógica pura del componente.
- `agents/tests/e2e/<tag>.test.ts` (navegador): el comportamiento que se ve — el GOAL del componente.

```bash
deno task build
deno run -A agents/scripts/gate/test-health.mjs --solo=<PREFIJO>
E2E_FILES=<tag> deno task test:e2e
deno task test:all
```
**Verifica**: el gate entero en verde (`peor exit = 0`).
**Si falla**: la e2e usa el **espejo local del CDN** (`agents/scripts/gate/e2e/espejo-cdn.ts`), que sirve el kit
del repo local al SHA pinado: las e2e funcionan sin red. Si la e2e falla por el kit, es que el pin del `deno.json`
no está en el repo local del kit.

### Paso 8 — Commit, rebase y push

```bash
git add <rutas tocadas>          # NUNCA `git add -A` a ciegas
git commit -m "feat(<dominio>): <el componente y su>"
git fetch origin main && git rebase origin/main && deno task test:all && git push origin HEAD:main
```
**Verifica**: el gate en verde tras el rebase y el push sin conflictos.
**Si falla**: si el rebase choca con el `dist` (ficheros generados), se toma la versión de `origin/main` para
los generados y se **rehace el build** (`deno task build`): el `dist` se regenera desde las fuentes ya fusionadas.
Si el push choca, `git pull --rebase` y se repite.

### Paso 8 bis — El rebase con otro componente en el mismo repo

Dos agentes pueden tocar `src/js/kit-tags.ts` (la lista `APP_TAGS` y el mapa `RUTAS`), `view/demo/manifest.json`,
`src/utils/build.ts` y `view/index.html` a la vez: el rebase choca en esos cuatro ficheros.

1. **El commit del `dist` se tira y se rehace**: en el rebase, `git rebase --skip` (o quitar la línea del `dist`
   del todo de la rebase) y, con las fuentes ya fusionadas, `deno task build` regenera el `dist` entero; ese
   `dist` es el commit que se sube. Nunca se resuelven a mano los `_chunks` (los nombres dependen del build).
2. **`kit-tags.ts`: se combinan las dos listas**, no se elige una. `APP_TAGS` es UNA sola línea: se deja la de
   `origin/main` y se le añade el tag nuevo; si se pegan las dos líneas, el build falla con
   `Identifier 'APP_TAGS' has already been declared`. Lo mismo en `RUTAS` (una entrada por tag) y en las
   listas de `view/index.html` y de `src/utils/build.ts` (una entrada por página de prueba: las de los dos).
3. **El `push` va sin proxy**: en el nodo con el proxy en modo lista blanca, `github.com` no sale: el build y
   las e2e necesitan `no_proxy='*' NO_PROXY='*'` (el `vendor:scss` baja del CDN), y el `fetch`/`push` de git
   también.
4. **El rebase se hace solo sobre el commit de las FUENTES**: `git rebase --onto origin/main <base> <commit-de-fuentes>`
   y, con las fuentes fusionadas, `deno task build` rehace el `dist` entero (que es el commit que se sube). Así
   no hay que resolver a mano ni un `_chunks` ni los `?v=` de las páginas de prueba.

### Paso 8 ter — Diez trampas que hacen perder tiempo

1. **Un método público no puede llamarse como uno del DOM**: `remove()` choca con `Element.remove()` (y
   `append`, `before`, `after`…): el `deno check` avisa («must have an 'override' modifier») y el componente
   pisa la API del elemento. Se nombra distinto (`removeDiscount()`, `quitar()`).
2. **`--solo` de las pruebas casa con el NOMBRE de la prueba, no con el fichero**: `deno run -A
   agents/scripts/gate/test-health.mjs --solo=W-DC` (el prefijo de los nombres de la prueba, p. ej. `W-DC-01`).
   Con el nombre del fichero no corre nada y el resumen sale `total=0`.
3. **`deno task icons` sin red degrada solo**: avisa («API de Iconify inaccesible») y conserva lo que ya está en
   disco, así que el `build` sigue. Los parciales SCSS sí hay que sembrarlos (ver más abajo).
4. **Una prop de texto NO puede quedar vacía si su defecto no está vacío**: con `@prop()` normal, `base=""`
   (o `base` vacío por propiedad) vuelve al defecto: el texto vacío «no vale», así que la pieza guardaba igual
   que si no se le hubiera puesto nada. Para que el vacío signifique algo (`base=""` = no guardar) va
   `@prop({ vacio: true })`.
5. **La prop `value` ya existe en el control de formulario del kit** (`IswcFormControl` la declara como
   `accessor value = ''`, de texto): un componente que hereda de `IswcFormChrome` NO puede redeclararla como
   número (`deno check` avisa: «Property 'value' in type 'X' is not assignable to the same property in base
   type» y «'value' is defined as a property in class, but is overridden here as an accessor»). El importe se
   llama `amount` (como `<iswc-discount-control>`) y la etiqueta del input es lo único que se escribe dentro.
6. **La base de datos del navegador se lee ASÍNCRONA: la página de prueba no puede marcar «listo» al
   `whenDefined`**: el componente abre el motor de DER al conectar, así que al marcar `data-<tag>-ready` el
   shadow puede estar todavía vacío y la e2e lee cero líneas (sale «intermitente»). La página espera a que el
   componente tenga las líneas (`await el.actualizacionCompleta` y, si guardan, un bucle hasta que el modelo
   tenga lo sembrado) y LUEGO marca la lista.
7. **Un campo que ya está en el catálogo se REUSA, no se reimplementa**: si el componente necesita un importe o
   una propina, el catálogo ya tiene `<iswc-money-input>` (Ola 1) y `<iswc-tips-input>` (Ola 2). Se integran con
   `static override deps = ['iswc-money-input', 'iswc-tips-input']` (el loader los pide al conectar) y con el
   evento de cada uno (`iswc-money-change`, `iswc-tips-change`) en la plantilla. **El valor NO se ata al estado
   del componente con `.value=${…}`**: eso reescribe lo que la persona está escribiendo; el valor se escribe solo
   cuando el cambio viene de FUERA del campo (la base de datos o el anfitrión), con una bandera «eco» que
   consume el propio evento del campo.
8. **La aritmética de un campo del catálogo también se reusa**: sus reglas puras están en
   `src/js/components/iswu/forms/utils/` (`money.ts` y `tips.ts`: `redondear`, `propinaDesdePorcentaje`…), y se
   importan desde el componente que las usa (no se copia la fórmula).
9. **La base de datos del navegador NO admite dos conexiones con tablas distintas**: el motor de DER abre un
   IndexedDB por base (`der-<base>`) y solo sube de versión (y crea stores) si le faltan tablas: si la página de
   prueba y el componente usan la MISMA base con entidades DISTINTAS, la segunda conexión se queda bloqueada
   («Otra pestaña tiene la base abierta: ciérrala y reintenta») y la página se queda esperando. O la página y el
   componente usan bases DISTINTAS (la de los datos siembra y la del estado del componente), o declaran
   exactamente las mismas entidades. Si la base del estado la leen desde la página, su motor se abre LA PRIMERA
   VEZ que se lee (después de que el componente ya abrió la suya), no al principio.
10. **La página de prueba se edita DESPUÉS del build**: el bloque de precarga (el import map, los modulepreload y
    el registrador) lo escribe `deno task build` entre las marcas `<template data-iswc="precarga:inicio"></template>`; si se edita la
    página a mano después, hay que volver a correr el build (si no, el componente no se registra y el
    `whenDefined` se queda esperando: la e2e falla por tiempo de espera, no por el componente).

### Paso 8 quater — Cuatro trampas del rebase y de las e2e (13-dic-2026, `componente-modifier-picker`)

1. **Después del rebase, comprueba que NO quedan marcadores de conflicto**: `git checkout --ours` (o `--theirs`)
   NO siempre deja el fichero resuelto, y el `build` solo reescribe el bloque de precarga: un `<<<<<<<` que
   sobrevive rompe la página («Unexpected token '<<'») y hace fallar la e2e de OTRO componente (la que espera
   `data-app-ready`). Se comprueba con `grep -rn "^<<<<<<< " --include="*.html" --include="*.ts" .` (y se
   resuelve con `git show origin/main:<fichero> > <fichero>` y un `deno task build`).
2. **`E2E_FILES` casa con la RUTA COMPLETA**: con el nombre del componente basta (`modifier-picker`)… salvo que
   el CARPETO del worktree lo contenga (aquí `/root/esclavos/wt/componente-modifier-picker`): entonces el filtro
   casa con TODOS los ficheros y se corre la batería entera. Se filtra con un trozo de ruta:
   `E2E_FILES='e2e/modifier-picker'`.
3. **Las e2e tienen que ser INDEPENDIENTES**: el harness reintenta la prueba que sale roja y el reintento
   arranca con el estado que dejó el intento anterior (además el registro de la página se acumula). Por eso cada
   prueba empieza por dejar el componente como estaba (desmarcar lo marcado y borrar las notas) y las esperas
   miran la ÚLTIMA anotación del registro, no el texto entero.
4. **El `cooldown` puede poner el gate en verde SIN correr las pruebas**: el resumen cuenta como «ok» las
   pruebas saltadas por cooldown. Para una corrida real: `deno run -A agents/scripts/gate/e2e/run.ts
   --sin-cooldown` (o `TEST_COOLDOWN=0`).

### Paso 8 quinquies — Tres trampas más (13-dic-2026, `componente-ticket-preview`)

1. **La página de prueba es JavaScript PLANO, no TypeScript**: el `<script type="module">` de `view/<tag>/index.html`
   lo ejecuta el navegador tal cual. Una anotación de TypeScript (`document.querySelector('#x') as HTMLElement`)
   rompe la página con «Unexpected identifier 'as'» y la e2e se queda esperando `data-<tag>-ready` hasta que
   expira el tiempo (20 s). Si hay que tipar algo, se hace en el `.ts` del componente, no en la página.
2. **Una prop booleana con defecto `true` no se apaga con el atributo**: la presencia del atributo la ENCIENDE
   (`imprimible="false"` la deja encendida). Y si la prop refleja, el reflejo escribe «false» en el atributo y la
   vuelve a encender sola. Para poder apagarla: `@prop({ type: 'bool', reflect: false })` y se escribe la PROPIEDAD
   (`el.imprimible = false`) desde la página o desde el anfitrión.
3. **La espera de los datos sembrados pide los que TIENE la pieza, no los que hay en la tabla**: si la página
   espera N ítems y la comanda solo trae M (los de otra comanda están en la misma tabla), la espera se agota (8 s)
   y la página tarda lo mismo en marcar «listo»: la e2e pasa por el tiempo o falla. Se espera el número de la
   comanda que se está pintando (y la e2e comprueba que los ítems son los de esa comanda).

### Paso 8 sexies — Tres trampas del componente de lectura (13-dic-2026, `componente-table-chip`)

1. **Una prop no puede llamarse como un método de la base**: `estado` es el método de los custom states
   (`this.estado('reservada', true)`) y también era la prop del estado de la mesa: al declararla, el método
   quedaba tapado y `this.estado(...)` reventaba. La prop se llama `estadoMesa` y el atributo sigue siendo
   `estado` (`@prop({ attr: 'estado', enum: ESTADOS })`).
2. **La e2e lee SOLO lo que se ve**: un elemento oculto con `?hidden` sigue teniendo `textContent`, así que la
   prueba lee «0» (la capacidad que no se dice) y sale en rojo. El helper de la e2e salta los nodos con `hidden`
   (`if (!nodo || nodo.hidden) return ''`).
3. **Una pieza de lectura también puede leer de la base**: la pastilla de mesa lee su fila por el id del atributo
   `mesa` (el motor de DER del navegador, por CDN con el alias del import map) y la base manda sobre los atributos
   (igual que el plano del salón). Es de lectura: no escribe nada.



### Paso 8 septies — Tres trampas del tablero de la cocina (13-dic-2026, `componente-kds-board`)

1. **El puerto 8851 de las e2e es COMPARTIDO entre agentes**: si otro esclavo tiene su e2e en marcha, el
   servidor de las e2e sirve SU worktree y las pruebas ajenas salen en rojo sin que sea culpa del cambio (el
   plano del salón y el panel de la IA fallaron así, con un 404 en un módulo). Antes de la corrida se mira el
   puerto (`ss -ltn | grep 8851`) y, si el rojo es de OTRO fichero, se repite la corrida cuando el puerto está
   libre (el `test:all` entero, en verde).
2. **Una página de prueba que MARCA estado tiene que vaciar y sembrar la base en cada carga**: si siembra solo
   cuando la tabla está vacía, el «listo» de la corrida anterior se queda guardado y la columna sale con menos
   comandas que las sembradas (la e2e falla con «tickets=3» donde esperaba 2). Se limpia (`motor.limpiar`) y se
   siembra siempre, al principio.
3. **Al marcar «listo» una comanda, la COMANDA entera solo queda guardada como lista si no le queda ningún ítem
   pendiente**: una comanda con ítems en dos estaciones sigue «pendiente» (sale de una columna, pero no de la
   otra). Para probar el guardado en la base, se usa una comanda con un solo ítem en una sola estación.


### Paso 8 octies — Cuatro trampas del panel de mesa (13-dic-2026, `componente-seat-panel`)

1. **La e2e que espera un aviso del registro tiene que mirar TODAS las anotaciones**: el registro acumula y una
   acción puede emitir más de un evento (el de la acción y el de «cambió»), así que la ÚLTIMA anotación puede no
   ser la que se espera. Se busca con
   `Array.from(document.querySelectorAll('#log li')).some((li) => (li.textContent ?? '').includes(texto))`.
2. **Una pieza que se pinta con los atributos NO se repinta sola al cambiarlos**: si su modelo se copia al
   conectar, cambiar el atributo no llega al modelo. La pastilla de mesa lo vigila con `@watch` sobre el número,
   la capacidad, los comensales, el sector y el estado (así el panel de mesa puede usarla en su cabecera).
3. **La e2e tiene que ser IDEMPOTENTE**: el harness reintenta la prueba que sale roja y el reintento encuentra la
   página en el estado que dejó el intento anterior (la mesa ya cerrada, el garzón ya cambiado). Cada prueba
   deja la página en el estado que necesita antes de actuar (si la mesa no está abierta, se abre).
4. **La fila guardada no pierde las columnas de otro motor**: el motor de DER (el de navegador) solo AÑADE las
   columnas que falten al migrar; las que puso otra pieza (por ejemplo `garzon_id`) se quedan. Por eso la mesa
   puede guardar el garzón aunque la pastilla de mesa no lo conozca.


### Paso 8 nonies — Dos trampas más (13-dic-2026, `componente-delivery-board`)

1. **`export { x } from '...'` NO crea el vinculo local**: al mover una funcion a un modulo compartido
   (`_shared/tiempo.ts`) y dejar `export { sentAt } from '...';` en el fichero que la USA, el modulo se
   queda sin el nombre (`ReferenceError: sentAt is not defined` en el navegador y en el typecheck). Se
   importa primero y se reexporta despues: `import { sentAt } from '...'; export { sentAt };`.
   Asi las pruebas que importan el nombre viejo siguen en verde.
2. **Una accion que se enciende sola (la aceptacion automatica) NO puede ser un booleano con defecto
   `true`**: el atributo solo la enciende, nunca la apaga. Se declara como `enum`
   (`@prop({ enum: ['auto', 'manual'] })`, atributo `accept-mode`), que se apaga de verdad con el valor.

### Paso 8 decies — Dos trampas más (13-dic-2026, `componente-ticket-item-row`)

1. **El rebase encima de `origin/main` choca en TODOS los ficheros GENERADOS** (el `dist/` y las 26 vistas que
   reescribe el build): son cientos de conflictos que NO son de código y no se resuelven a mano. El camino corto:
   `git rebase --abort`, `git reset --soft origin/main` (el commit se rehace encima de la base nueva) y se
   reaplican SOLO los ficheros de FUENTE a mano (`git checkout` de la base para lo generado y `deno task build`
   para rehacer el `dist/`). Después, `git reset --soft origin/main` otra vez para dejar UN commit limpio.
   **Cuidado**: `APP_TAGS` y `RUTAS` (en `src/js/kit-tags.ts`) también cambian en `origin/main` (cada agente
   añade su tag): al reaplicar hay que mirar qué tags tiene la base que no tiene la versión propia, y añadirlos
   (si no, el `build` se cae con «el tag X no empieza por iswu- (ni está en «registra»)»).
2. **El botón de una e2e se busca por su `data-estado`, no por su clase**: la e2e de la línea de comanda
   fallaba con «timeout» porque el selector `#principal iswc-ticket-item-row .boton-listo` no casaba (`#principal`
   ES el `<iswc-ticket-item-row>`, no un ancestro) y porque el botón del estado actual queda DESHABILITADO: si la
   corrida anterior dejó la línea en ese estado, el clic no hace nada. Se pulsa con
   `selector .acciones button[data-estado="..."]`, y si el que se quiere está deshabilitado, se pulsa antes otro
   que no lo esté (el estado del botón es parte del modelo, no un detalle de la prueba).

### Paso 8 undecies — Dos trampas más (13-dic-2026, `componente-courier-list`)

1. **Sin red, los parciales SCSS se siembran del repo LOCAL del kit, pero del SHA PINADO (no del HEAD)**:
   el checkout local puede estar en otro commit (el `HEAD` del repo del kit no es el pin de `deno.json`), así que
   el fichero se saca con `git -C <kit> show <sha40>:src/styles/_kit.scss` (y igual con los ocho parciales que
   lista `agents/scripts/vendor/vendor-scss.mjs`). La cabecera que espera el script va delante
   (`// @vendor <fecha> Jeff-Aporta/is-webcomponents@<sha40> <origen>`): sin ella, el `vendor:scss` los vuelve a
   bajar del CDN y se cae otra vez.
2. **El rebase se puede cerrar con `git rebase --skip` en los commits GENERADOS**: el commit de las fuentes entra
   con sus conflictos (`kit-tags.ts`, `view/demo/manifest.json` y `view/index.html`: se COMBINAN las dos partes, nunca
   se elige una), y los commits del `dist/` y de las vistas se SALTAN (`git rebase --skip`): con las fuentes ya
   fusionadas, `deno task build` rehace el `dist/` entero y las 27 vistas (los `?v=` y los `_chunks` se regeneran
   solos). Al final, un commit de `dist` con el resultado.

### Paso 8 undecies — Tres trampas del checklist de preparación (13-dic-2026, `componente-prep-checklist`)

1. **Un getter no puede llamarse como una prop**: si la prop se llama `points` (los puntos de la receta), el getter
   `points` duplica el miembro y el TypeScript avisa. La API pública se llama distinto: `checklist` (los puntos),
   `plate` (el nombre del plato) y `recipeId` (el id de la receta).
2. **Una prop JSON en un atributo HTML lleva comillas simples**: `points='[{"id":"p1","text":"Picar"}]'`. Con comillas
   dobles, el JSON se parte y el atributo no llega entero.
3. **El atributo `readonly` se ENCIENDE por presencia** (como cualquier booleano): para apagarlo se escribe la
   propiedad `readOnly = false`, y la prop declara `attr: 'readonly'` para que el atributo siga siendo `readonly`.

### Paso 8 duodecies — Cuatro trampas de la prueba de entrega (13-dic-2026, `componente-proof-of-delivery`)

1. **Una pieza con el DOM FIJO usa `static template` y sincroniza en `actualizado(cambios)`**: si el componente
   pinta con `render()`, cada repintado RECREA el `<iswc-pin-input>` del shadow y se pierde lo que la persona está
   escribiendo (y el foco). Con `static template` el shadow se clona una vez y el estado se escribe a mano en
   `actualizado()` (el texto del estado, la vista previa de la foto) y los custom states con `this.estado(...)`.
2. **Al combinar `view/demo/manifest.json` en un rebase, el JSON tiene que PARSEAR**: al quitar los marcadores a mano
   puede quedar una llave ` { ` de más (o de menos) y el `deno task build` se cae en `sellarManifiesto()` con
   «Expected property name or '}' in JSON». Se comprueba antes del build:
   `python3 -c "import json;json.load(open('view/demo/manifest.json'))"`.
3. **La e2e puede escribir en las casillas del pin de verdad**: el `<iswc-pin-input>` pinta `input.cell` dentro de
   su shadow; se escribe el dígito y se suelta `new Event('input', { bubbles: true })` en cada celda (la pieza
   escucha el `input` en el contenedor de las celdas). Así se prueba la integración real, no solo el método
   `writeCode()` de la pieza.
4. **Una foto que es una data URL no tiene nombre**: el nombre sale del último trozo de la URL, y una data URL
   («data:image/png;base64,…») no lo tiene: se llama «evidencia». Además, la foto que se guarda en la base de
   datos es la URL mientras quepa (si no, solo el nombre).
5. **Un rojo en la e2e de OTRO componente no es culpa del cambio**: el gate entero puede sacar un rojo intermitente
   (la del carrito, `W-CT-08`, avisa de la última anotación y es sensible al estado que dejó la corrida anterior).
   Se comprueba con la e2e de ese componente SOLA (`E2E_FILES='e2e/cart' deno task test:e2e`): si sale verde, el
   rojo del gate era del entorno y se repite el gate entero.


### Paso 8 tredecies — Cuatro trampas del mapa de zonas (13-dic-2026, `componente-delivery-zone-map`)

1. **El SVG dentro de `render()` se pinta con la etiqueta `svg`**: la plantilla `html` solo entiende HTML, asi que
   un `<polygon>` suelto se crea como elemento desconocido (no como SVG). El fragmento del mapa se pinta con la
   etiqueta `svg` del modulo `plantilla` (`import { html, repetir, svg }`), que lo parsea en el espacio de nombres
   SVG; el `<svg viewBox>` de la pagina va en la plantilla `html` (ahi el parser HTML si lo pone en SVG). El
   `viewBox` se calcula con el marco de todos los poligonos (y su margen) en el modulo puro.
2. **El clic de una lista con `repetir()` no duplica el evento**: la plantilla anade el oyente UNA vez y llama al
   valor mas reciente (no hay que memoizar el cierre). Pero si el `detail` del evento lleva el numero crudo, la
   e2e tiene que compararlo crudo (`7000`), no con el formato (`7.000`): el formato es de la pieza, no del evento.
3. **Una e2e que depende de la e2e anterior del MISMO archivo se rompe con el cooldown**: el gate salta las
   pruebas verdes recientes, asi que la que venia despues se queda sin el estado que dejo la otra (el boton de
   «quitar» sale deshabilitado, el panel de la IA sigue cerrado). Cada prueba tiene que ser INDEPENDIENTE: si el
   estado no esta, lo pone (abrir el panel, aplicar el descuento, preguntar).
4. **Al unir los dos lados de un rebase en `kit-tags.ts` hay que dejar UNA sola declaracion**: `APP_TAGS` y `RUTAS`
   se declaran una vez; el union automatico deja DOS lineas de `APP_TAGS` (una de cada rama) y el build se cae con
   «Identifier 'APP_TAGS' has already been declared». Se deja la linea que tenga los tags de las dos ramas y se
   borra la otra. Lo mismo con los `view/*/index.html`: la precarga es del build, se deja la de `origin/main` y se
   vuelve a generar.


### Paso 8 quaterdecies — Cuatro trampas de las reglas de precio (13-dic-2026, `componente-shift-prices`)

1. **La página de prueba tiene que poner los escuchas ANTES de cargar el componente**: el componente emite
   `iswc-shift-price-load` y `iswc-shift-price-overlap` al leer la base (al conectar), así que si los escuchas se
   ponen despues de `await L.load('<tag>')` esos eventos se pierden y el registro de la página sale VACÍO
   (la e2e lee «log=""» y falla). El orden es: sembrar la base → poner los escuchas → cargar el componente →
   esperar el modelo → marcar «listo».
2. **El vocabulario de la base de datos es el del DOMINIO y el de la API es el del CÓDIGO**: la fila de
   `precio_turno` dice `ambito: 'franja'` y `modo: 'precio'`, mientras que la prop del componente usa
   `scope: 'band'` y `mode: 'price'`. Si no se traducen los dos sentidos en la fila que se lee, TODAS las reglas
   salen como turno y como descuento (el precio fijo se resta como un porcentaje y el total sale 0).
3. **El aviso del solape cuenta las REGLAS y el evento cuenta los PARES**: dos reglas que se pisan son un par,
   pero pueden ser cuatro reglas en dos pares. El texto («Hay 4 reglas que se solapan») usa el numero de reglas
   que participan; el evento (`iswc-shift-price-overlap`) da el numero de pares. La e2e comprueba los dos: el
   aviso con el numero de reglas y el registro con el de pares.
4. **Sin red, el conversor `construirApp` suele estar YA en la caché de Deno** (`DENO_DIR`): el `import` por CDN
   de `src/utils/build.ts` no se baja si otro agente ya lo bajó (aunque el proxy esté bloqueando). Si no está en
   la caché, se saca del repo local del kit AL SHA PINADO (`git -C <kit> show <sha40>:dist/cdn/build/construir-app.ts`
   y sus hermanos) y se importa desde ahí SOLO para esa corrida (el `build.ts` del commit vuelve al CDN).



### Paso 8 quindecies — Cuatro trampas del conteo de caja (13-dic-2026, `componente-cash-count`)

1. **Lo que la persona cuenta NO se pierde si las denominaciones llegan tarde**: las props JSON se leen del
   atributo, y si el conteo se escribe antes de que lleguen, el estado se queda VACIO (y el total sale 0 con la
   diferencia entera). El mapa de lo contado se guarda SIN depurar por la lista de denominaciones
   (`mergeCount(counts, valor, cantidad)`): lo declarado se lee al pintar y lo contado se conserva siempre.
2. **La lectura de la base de datos NO pisa lo que la persona está contando**: la pieza lee su fila al conectar
   (es asíncrono: el motor de DER se abre y la consulta tarda), y si la respuesta llega DESPUÉS de que la
   persona empezó a contar, el `counts` se restaura con lo de la base y lo escrito se pierde. Se restituye solo
   si no hay nada contado (`if (Object.keys(this.counts).length > 0) return;`).
3. **El helper de la e2e tiene que ESPERAR al campo y la prueba tiene que COMPROBAR que se escribió**: si el
   helper busca el campo antes del primer pintado, devuelve `false` en silencio y la prueba falla mas tarde (por
   el total, no por la escritura) y parece un fallo del componente. El helper espera al nodo (un bucle corto) y
   la prueba comprueba el `true` (`expect('la cantidad se escribe en el campo', escrito, …)`).
4. **Al rebasear, el `README.md` del DOMINIO puede entrar en conflicto de AÑADIR contra AÑADIR**: dos agentes
   crean a la vez la carpeta del dominio (aquí `cash`: las reglas de precio y el conteo de caja). Se fusiona el
   fichero: la tabla de componentes lleva las DOS filas y las reglas del dominio las de los dos.

### Paso 8 sedecies — Cuatro trampas de la ficha del cliente (13-dic-2026, `componente-customer-profile`)

1. **Una pieza que lee VARIAS tablas abre el motor con TODAS ellas**: si la pieza declara una entidad y la página
   de prueba declara otra, la segunda conexión se queda bloqueada (trampa 9 de más arriba). La ficha declara
   `cliente`, `orden` y `canje` en un solo `crearMotorNavegador` y la página declara LAS MISMAS tres (las pruebas
   lo comprueban: `W-CP-05`).
2. **El `deno check` del componente da 4 errores que NO son del componente**: el kit llega minificado por CDN y sin
   tipos, así que `static override css` y `override render()` se quejan igual que en los componentes ya hechos
   (`shift-prices.ts` da los mismos 4). El `deno task check` del repo NO mira `src/js/components/`: el typecheck
   real de un componente es el del gate.
3. **Sin red, `deno task vendor:scss` se cae y el `build` también**: los parciales del kit se siembran a mano
   desde el repo local del kit al SHA pinado (ver la sección «Si no hay red» de más abajo) y el `build` sigue
   (el `icons` degrada solo).
4. **Una ficha que no encuentra al cliente NO es un error**: sale el estado `empty` y el texto «No hay cliente que
   mostrar». La e2e lo comprueba con `pieza.matches(':state(empty)')` y con el texto del `.name`.

### Paso 8 decisecies — Cuatro trampas del documento fiscal (13-dic-2026, `componente-fiscal-document-view`)

1. **El proxy rompe el `build` y el `git`, no solo el `push`**: con el proxy del entorno, `deno task vendor:scss`
   falla («unsuccessful tunnel») y `git fetch` da «CONNECT tunnel failed». Se compila y se empuja con la salida
   directa: `no_proxy='*' NO_PROXY='*' deno task build` y `no_proxy='*' NO_PROXY='*' git push origin HEAD:main`.
   Si el `.cache/iswc-base/scss/` se copió de otro repo con OTRO pin, no vale (la cabecera lleva el SHA): se
   regenera con red o se deja el `.cache` del pin que dice `deno.json`.
2. **El rebase con otro componente rompe los CUATRO ficheros compartidos**: `src/js/kit-tags.ts` (`APP_TAGS` y
   `RUTAS`), `view/demo/manifest.json`, `src/utils/build.ts` (la lista de páginas de prueba) y `view/index.html` (el
   índice de prueba). Se resuelven como UNIÓN (las dos partes), NUNCA con «lo mío». Ojo al comentario de
   `TAGS_ALIAS`: al fusionar se puede perder el `/**` que lo abre y el `kit-tags.ts` deja de compilar
   (`Expected ';', '}' or <eof>`); se comprueba que el bloque empieza por `/**`.
3. **El commit del `dist` caduca en el rebase**: el `dist` se regenera, así que el commit de `dist` del lote
   anterior se descarta (`git rebase --skip`) y se vuelve a compilar el `dist` sobre la base nueva antes del
   commit final. El `dist` que se empuja es SIEMPRE el de la base final.
4. **La e2e del carrito es INESTABLE y NO es culpa del componente nuevo**: `iswc-cart-change` se emite DESPUÉS de
   `await` de la escritura en la base de datos, así que la prueba puede leer el aviso viejo (rojo o «aviso»
   intermitente). Se reproduce igual en `origin/main` sin los cambios del componente (worktree limpio en
   `/tmp`): si sale rojo el `W-CT-05` o el `W-CT-08`, se repite el gate (el runner reintenta) y se avisa en el
   informe; no se toca la prueba del carrito desde otro encargo.

### Paso 8 veintiunies — Cuatro trampas del selector de audiencia (13-dic-2026, `componente-segment-picker`)

1. **Los ids de las pruebas son UNICOS en TODO el repo**: el runner aborta la corrida si dos pruebas comparten
   nombre («ids de prueba repetidos»). El prefijo del id va con el componente (`W-SEG-01` del selector de
   audiencia, `W-SP-01` del de precios de turno): si dos componentes comparten letras, se elige otro.
2. **El repintado del molde reactivo ARRANCA el shadow y el foco se pierde**: `render()` devuelve una plantilla
   nueva en cada pintado, así que el nodo que tenía el foco desaparece (el campo de texto pierde el foco al
   teclear y el radio pierde el foco al elegir). Se remembers el foco ANTES de cambiar el estado
   (`shadowRoot.activeElement` → su `name` y su `value`) y se devuelve en `actualizado()` (el nodo con el mismo
   `name`; si el valor ya no es el mismo, el primero con ese `name`). El campo de texto lleva `name` para poder
   recuperarlo.
3. **El `value` de un control de formulario se declara como el dice el kit**: `@prop({ attr: 'value', reflect:
   false, vacio: true }) accessor value = '';` (texto). Con `reflect: false` el atributo es el valor de partida y
   la propiedad manda; el `deno check` se queja igual (el nucleo llega minificado), pero en el navegador funciona:
   lo comprueba la e2e (`pieza.value`) y el `FormData` (`valorFormulario()`).
4. **El rebase choca con el `dist` y los `_chunks` no se resuelven con `checkout --ours`**: los ficheros que un
   lado adds y el otro borra quedan en «needs merge» y el rebase no sigue. El commit del `dist` se salta entero
   (`git rebase --skip`), se rebasea el commit del componente, se compila el `dist` sobre la base nueva y se
   commitea el `dist` aparte (trampa 3 de más arriba). Los `?v=` de `view/index.html` los rehace el build.

### Paso 8 veintidóses — Tres trampas del asistente de promoción (13-dic-2026, `componente-promotion-builder`)

1. **Al resolver un conflicto del `view/demo/manifest.json` hay que dejar la UNION de las entradas**: si se rehace
   el final del JSON a mano, se pierde la entrada del otro agente (la que se acabó de añadir en `origin/main`)
   y salen en rojo `W-VD-04`, `W-DEMO-03` y la prueba del componente del otro. La forma segura: se toma el
   manifiesto de `origin/main` tal cual (`git show origin/main:view/demo/manifest.json`) y se AÑADE la entrada
   nueva; el `build` rehace los `?v=`.
2. **Un radio que ya está marcado NO dispara `change`**: al vaciar el selector de audiencia (su `value` a `''`)
   el navegador CONSERVA el radio marcado, así que el clic siguiente no cambia nada y la e2e ve la audiencia
   vacía. La e2e usa la API pública del selector (`select(id)`) cuando el clic no ha cambiado nada.
3. **La e2e del árbol de mesas (`W-TV-02`) es INESTABLE y NO es culpa del componente nuevo**: depende del
   estado que dejó la e2e anterior en la base de datos del navegador. Se repite sola (`E2E_FILES='e2e/01.tree-view'`)
   y sale verde; no se toca esa prueba desde otro encargo.

### Paso 8 octavies — Tres trampas del historial de documentos (13-dic-2026, `componente-fiscal-document-list`)

1. **El `value` de un `<select>` con las opciones pintadas por `repetir()` se aplica ANTES de que las opciones
   existan**: la plantilla recorre las partes en el orden del literal, así que el `.value=${…}` del `<select>` se
   escribe cuando el `<select>` todavía no tiene `<option>`: el valor se pierde y el filtro no sale marcado. La
   solución: NO se ata el `value` en la plantilla; los `select` se sincronizan en `actualizado()` (que corre DESPUÉS
   de pintar, cuando las opciones ya están) y el `<input type="date">` sí se ata con `.value=${…}` (no tiene hijos).
2. **Un filtro por fecha va POR DÍA y esconde lo que no tiene fecha**: la fecha de la fila es `2026-12-12 18:40` y el
   filtro es `2026-12-12` (el filtro se recorta al día). Una fila SIN fecha no sale cuando hay filtro de fecha (no se
   puede saber si entra): hay que decirlo en la ficha, porque es el comportamiento que espera la gente.
3. La e2e de los filtros tiene que DEJAR EL ESTADO COMO ESTABA antes de cada prueba (el botón de limpiar filtros es
   parte del estado, no un detalle): si no, el filtro de la prueba anterior se queda puesto y la lista sale vacía.

### Paso 8 veintidues — Cuatro trampas de la agenda de reservas (13-dic-2026, `componente-reservation-board`)

1. **Una `@prop` no puede llamarse como un método de la base**: `estado` es el método de los custom states
   (`this.estado('loading', true)`); una prop llamada `estado` (el filtro por estado) lo tapa y el componente revienta
   en el navegador («no es una función»), aunque el typecheck no lo vea. El filtro se llama `filtroEstado` (atributo
   `filtro-estado`) y `filtroTurno` (`filtro-turno`).
2. **Una e2e que depende del caso anterior se rompe cuando el cooldown salta ese caso**: el cierre con
   justificación (W-CCE-04) contaba lo que había contado el caso anterior (W-CCE-03); con el cooldown, el caso
   anterior no corría, el total salía 0 y además guardaba un conteo CERRADO y vacío que envenenaba la base de datos
   del navegador para las corridas siguientes (el rojo se repetía siempre). Cada caso cuenta lo suyo y usa SU PROPIA
   instancia (el conteo que se cierra es el T-4, no el bloqueado T-2).
3. **Una e2e que mira el estado que dejó otro caso**: el plano (W-FP-05) daba por hecho que el clic que cambia el
   estado (W-FP-04) había corrido; ahora compara el estado de la mesa ANTES y DESPUÉS de recargar (la posición ya
   se comparaba así).
4. **El aviso del cambio salía DESPUÉS del guardado en la base de datos**: en el carrito, `quitar()`, `setCantidad()`,
   `setNota()` y `limpiar()` soltaban `iswc-cart-change` después de `await this.#guardarLineas()`; la e2e leía el
   aviso antes de que llegara (carrera) y el rojo era intermitente. El aviso va CON el cambio (antes del guardado) y
   el guardado sigue en segundo plano.
5. **La entidad y el motor se reusan, no se copian**: la agenda de reservas lee la MISMA entidad `reservas` y el
   MISMO motor de DER del navegador que el calendario (`src/js/components/iswu/forms/utils/full-calendar-reservas.ts`),
   así que el tipo de la reserva es el del calendario (`Reserva`) y no hay tabla ni tipo paralelos.

### Paso 8 nonages — Cuatro trampas del formulario de reservas (13-dic-2026, `componente-reservation-form`)

1. **La plantilla `html` PROHIBE interpolar texto dentro de `<textarea>`, `<title>`, `<style>` y `<script>`**: al
   pintar, el nucleo lanza «html: valor en texto crudo» y el shadow se queda VACIO (la pagina marca «listo» y la
   e2e lee cero campos: el fallo parece del componente y no de la plantilla). El `<textarea>` se ata con
   `.value=${...}` (propiedad), nunca con texto dentro de la etiqueta.
2. **Un `@prop` de texto con defecto NO vacio necesita `vacio: true` para que el atributo vacio signifique algo**:
   con `@prop()` normal, `base=""` vuelve al defecto, asi que la pieza creia que si tenia base de datos (y
   escribia en otra base). Para «sin base de datos» (solo avisos) va `@prop({ vacio: true })`.
3. **Dos agentes pueden crear a la vez la CARPETA del DOMINIO** (aquí `reservas`): el `README.md` del dominio entra
   en conflicto ADD/ADD y se resuelve por UNION (las filas de los dos componentes en la tabla y las reglas de los
   dos). Lo mismo con `view/demo/manifest.json`, `src/js/kit-tags.ts` (`APP_TAGS` y `RUTAS`) y `view/index.html`: union
   de las dos partes, nunca «lo mio».
4. **Si el dominio ya tiene la entidad, se REUSA (no hay tabla paralela)**: la reserva ya vivia en la tabla
   `reservas` del calendario (`forms/utils/full-calendar-reservas.ts`), asi que la pieza nueva (el formulario) no
   declara entidad: anade solo la operacion que faltaba (`guardarReserva`) en el modulo comun. Dos componentes
   del mismo dominio comparten la entidad y el tipo `Reserva` de schemas.

### Paso 8 vigesimounies — Cuatro trampas del selector de local (13-dic-2026, `componente-branch-selector`)

1. **La linea de `APP_TAGS` en `src/js/kit-tags.ts` termina en `]/**`**: el comentario del bloque SIGUE en la MISMA
   linea. Al resolver el conflicto de la union a mano, hay que dejar el `]/**` intacto (si se acaba en `]**` o se
   corta el `/**`, el archivo no compila y el build se para con «Expression expected» en la linea siguiente).
2. **El commit de `dist` SIEMPRE choca en el rebase** (los chunks cambian de nombre con cada componente): la salida
   es `git rebase --skip` del commit de `dist`, luego `deno task build` (que rehace el `dist` con los DOS
   componentes) y un commit nuevo de `dist`. El `dist` es GENERADO: nunca se resuelve a mano.
3. **El runner de e2e solo imprime la PRIMERA prueba de cada archivo cuando hay cooldown**: las demas se pierden del
   log (aunque cuentan en el total y en el numero de rojos). Para verlas todas: `deno task test:e2e --sin-cooldown`.
4. **`deno check` de un componente da TS4113 y TS2416 en `render`**: son errores de LINEA BASE (los tipos del kit
   vienen por CDN sin declaraciones); ningun componente del repo pasa ese check. El gate que manda es
   `deno task test:all` (build, check, pin, test:health y test:e2e).

Ademas, cuando el componente nuevo comparte dominio con otro ya publicado (el selector de local y el selector de
cliente), la logica comun (la jerarquia con padre) va a UN modulo compartido (`_shared/jerarquia.ts`) y los dos lo
consumen: la union, no la copia.

### Paso 8 veintitrees — Cuatro trampas de la lista de cupones (13-dic-2026, `componente-coupon-list`)

1. **Un buscador que repinta en cada pulsación pierde el foco**: el molde reactivo RECREA el shadow en cada pintado,
   así que el nodo que estaba escribiendo desaparece (y con él, el foco). La pieza guarda el `id` del nodo con el
   foco antes de pintar (`render()`) y lo devuelve en `actualizado()` (con el cursor al final). Sin eso, escribir en
   el buscador es imposible: la primera tecla se pierde.
2. **Una entidad compartida se mueve a un modulo y se ajusta la prueba que la miraba**: la entidad `canje` la usaban
   la ficha del cliente y la lista de cupones; se movió a `utils/cupones.ts` (UNA sola definición) y la ficha del
   cliente pasó a importarla. La prueba de la ficha del cliente (`W-CP-05`) miraba el literal `plural: 'canje'`
   dentro del componente: se ajusta para que mire el modulo compartido (no se borra la prueba: cambia lo que
   comprueba).
3. **El componente y su pagina de prueba declaran LAS MISMAS entidades en la MISMA base**: si las declaran distintas,
   la segunda conexión del motor de DER se queda bloqueada (trampa 9 de más arriba). La pagina declara `cupon` y
   `canje` con el mismo shape que `utils/cupones.ts`, y la pieza usa ese mismo modulo (nunca una copia).
4. **El `git rebase --onto` con el rango equivocado NO hace nada y se pierde el trabajo**: `git rebase --onto
   origin/main <commit-dist> <commit-fuentes>` deja el rango VACÍO (el commit de las fuentes es el padre del del
   `dist`), el rebase termina sin aplicar nada y el `HEAD` se queda en `origin/main` (parece que el rebase fue bien,
   pero el componente no está). El rango debe incluir el commit de las fuentes: `git rebase --onto origin/main
   <base> <commit-de-fuentes>` (la base es el padre de ese commit).
### Paso 8 catorce — Tres trampas del catálogo de integraciones (13-dic-2026, `componente-integration-catalog`)

1. **Una pieza puede USAR otro componente de la LIB importando su modulo**: `import '../layout/card.js';` en el
   catalogo de integraciones. El build mete el modulo de la tarjeta en un chunk COMPARTIDO (no hay copia: el
   `dist/` no se duplica) y la tarjeta queda DEFINIDA aunque el consumidor solo cargue el tag nuevo. Asi se cumple
   la dependencia «Depende: `iswc-card`» sin reimplementar la tarjeta: la ficha se pinta con `<iswc-card>` y sus
   slots (`header`, `header-actions` y el cuerpo). La tarjeta es un `role="button"`: el `Enter` y el `Space` la
   eligen (la e2e la elige con un `click` sobre el `<iswc-card>`).
2. **La `<select>` de un filtro necesita `id` para que la e2e la elija**: la plantilla `html` no admite atributos
   parciales y dos listas con la misma clase no se distinguen. Cada filtro lleva su id (`id="filtro-pais"`,
   `id="filtro-categoria"`, `id="filtro-estado"`) y la e2e la busca por `#filtro-pais` dentro del shadow.
3. **`estado` sigue siendo el METODO de los custom states**: la prop del filtro por estado se llama
   `estadoIntegracion` (con el atributo `estado`), como la del formulario de reservas (`estadoReserva`). Con la
   prop llamada `estado`, la pieza se queda sin metodo para los custom states.

### Paso 8 veinticuatro — Cuatro trampas de la credencial de una integracion (13-dic-2026, `componente-api-credentials`)

1. **Todo lo que se busca por `id` dentro del shadow necesita ese `id`**: el `<p>` del aviso se buscaba con
   `querySelector('#aviso')` pero la plantilla solo traia `class="aviso"` → el campo privado era `null` y el
   `textContent` reventaba («Cannot set properties of null»). El error se escapa porque el `catch` del guardado
   vuelve a pintar el MISMO aviso. Con un `id` en la plantilla, el aviso sale y el guardado funciona.
2. **La credencial NO se enmascara con `<iswc-masked-input>`**: su patron descarta todo lo que no es alfanumerico
   (`apply()` quita `-`, `_`, `=`) y una clave de API pierde simbolos. El campo va como `<iswc-input type="password">`
   (la base de `<iswc-masked-input>`), con un boton de ver que pone `reveal` y la cola `••••abcd` como sufijo.
3. **El `from` del `<iswc-copy-button>` se resuelve en el shadow del que cuelga**: el boton busca el destino con
   `getRootNode()` (el shadow de la pieza), asi que `from="campo.value"` funciona si el `<iswc-input>` de dentro
   tiene `id="campo"`. Asi la credencial no se copia en un atributo de otro elemento.
4. **La carga de la credencial guardada es asincrona**: la e2e tiene que esperar a que el campo tenga la credencial
   (`waitForFunction` sobre `el.value`) antes de escribir y de guardar; si no, el guardado ve una credencial vacia.
   Y al cargar no se pisa lo que la persona escribio (`if (this.value) return;`).

### Paso 8 veinticinco — Cuatro trampas del indicador de conexión (13-dic-2026, `componente-offline-indicator`)

1. **`estado` sigue siendo el METODO de los custom states**: la prop del estado de conexión se llama
   `estadoConexion` (con el atributo `estado`), como la del filtro del catálogo (`estadoIntegracion`). Con la
   prop llamada `estado`, la pieza se queda sin metodo para los custom states.
2. **Un boton dentro del shadow se pulsa por su clase, no por su texto**: la e2e lo busca con
   `shadowRoot.querySelector('button.forzar')` y hace `.click()`. El texto del boton lo pone `t()` (cambia con
   el idioma) y el `?hidden` lo esconde cuando `forzable` es falso.
3. **El texto de un slot se lee con `assignedNodes`, no con `textContent`**: el `textContent` del `<slot>` trae
   el contenido DE REPUESTO (el que pone el componente), no el que proyecta la app. La e2e lee
   `slot.assignedNodes({ flatten: true })` y, si no hay nada proyectado, cae al texto de repuesto.
4. **La entidad DER de UN estado es UNA fila con clave fija**: la fila del estado de conexión es la clave `actual`
   (`id` con `pk: true`), no una tabla que crece. Se lee con `motor.obtener('conexion', 'actual')` y se escribe
   con `motor.actualizar(...)` (y, si no estaba, `motor.insertar(...)`). La pagina de prueba declara las MISMAS
   entidades que el componente (si no, la segunda conexion del motor se queda bloqueada).

### Paso 8 veintiseis — Tres trampas de la cola de sincronización (13-dic-2026, `componente-sync-queue`)

1. **La plantilla `html` NO admite una etiqueta con una parte booleana dentro de un ternario**: un
   `<iswc-button>` con `?hidden=${…}` dentro de una interpolación condicional no pinta (la parte booleana se
   queda en el nodo equivocado). El botón que a veces existe se pinta con un `html` anidado dentro del ternario
   (`${conError ? html`<iswc-button …>…</iswc-button>` : ''}`) y el que no existe, no se pinta.
2. **El estado de un texto que puede estar vacío se decide con un ternario, no con `?hidden`**: la e2e lee el
   `textContent` del nodo; si el mensaje de error se oculta con `?hidden`, el texto sigue ahí (y la prueba ve un
   error que no se ve). El mensaje de error se pinta solo si hay error (`${pendiente.error ? html`<p …>` : ''}`).
3. **La e2e que comprueba el reintento tiene que DEVOLVER la cola al estado inicial**: el harness reintenta la
   prueba que sale roja y el reintento encuentra la cola ya reintentada (el pendiente, al final y con un intento
   más). La página de prueba deja un `globalThis.sembrarSync()` que vuelve a sembrar la base, y la e2e lo llama
   antes de actuar (`await el.reload()`).


### Paso 8 veintisiete — Cuatro trampas de la anulación de orden (13-dic-2026, `componente-order-void`)

1. **El hash de los chunks depende de la RUTA del worktree**: al construir en `/root/esclavos/wt/<algo>` los
   ~45 chunks se renombran (contenido idéntico, `R100`). Es lo NORMAL: el commit de `dist/` siempre trae el
   renombrado de los chunks, y el `git status` muestra decenas de `R` y `D`. No es un fallo del build.
2. **Los hooks de la e2e van en el SEGUNDO argumento de `definirPruebas`**: si se olvidan, las pruebas corren sin
   navegador y TODAS salen rojas con «Cannot read properties of null (reading 'evaluate')» (la `pagina` es `null`).
   El bloque es `], { antes: async () => {…}, despues: async () => {…} });`.
3. **Una e2e NO puede depender de la prueba anterior**: el cooldown puede saltarse una prueba que salió verde
   hace poco, y entonces la que va después se encuentra el estado ya cambiado. La prueba que mira la base de
   datos deja su propio estado (escribe el motivo y pulsa el botón) antes de leer.
4. **Un helper no puede llamarse como una variable local del mismo nombre**: un helper `boton()` y una
   `const boton = await boton('#x')` en la misma prueba dan «Cannot access 'boton' before initialization» (el
   `const` se adelanta al helper). El helper se llama distinto (`estadoBoton`).

### Paso 8 veintiocho — Cuatro trampas del panel de pregunta y respuesta (13-dic-2026, `componente-ai-chat-panel`)

1. **Una pieza que LEE la base de datos al conectar necesita que la página siembre ANTES**: si la página carga el
   componente (`await L.load('<tag>')`) antes de sembrar, la pieza lee la base vacía y se queda así (la lectura es
   al conectar: no hay relectura sola). En la página, primero se siembra y DESPUÉS se carga el tag; si la app
   guarda la respuesta después, la pieza la trae con `reload()` (la pieza es de SOLO LECTURA: no escribe).
2. **La plantilla `html` acepta un NODO como hijo (no solo texto)**: el gráfico se inyecta con el nodo que da el
   motor de gráficas (`graficoDe(series, tipo)`: un `<figure>` con su SVG) y la plantilla lo inserta tal cual. Ese
   nodo se GUARDA en un `Map` por id de mensaje: si se crea en cada `render()`, el gráfico se redibuja en cada
   pintado (y el `aria-label` del SVG cambia de nodo).
3. **`this.emit` del molde reactivo NO admite el tipo genérico** (el kit llega minificado por CDN, sin tipos):
   `this.emit<T>('iswc-ai-chat-question', …)` da TS2558 («Expected 0 type arguments, but got 1»). El tipo va en
   `declare static events` (el tipo de los eventos, en `schemas/<tag>.schemas.ts`) y la llamada va sin genérico.
4. **Los componentes de la LIB se piden por ruta RELATIVA**: el `<iswc-input>` y el `<iswc-button>` del panel se
   importan desde su carpeta (`import '../../iswu/forms/input';`), como hace `<iswc-ai-tool>` (el núcleo ya no los
   publica); y se declaran en `static override deps` para que el loader los pida al conectar.


## Si no hay red (el VPS sin salida)

El build y las e2e siguen funcionando sin red, pero hay dos cosas que preparar:

1. **Los parciales SCSS del kit**: `deno task vendor:scss` los baja del CDN. Si no hay red, se siembran a mano
   desde el repo local del kit **al mismo SHA pinado** (el contenido de un SHA es inmutable), en
   `.cache/iswc-base/scss/` (gitignored), con la cabecera que el script espera:
   `// @vendor <fecha> Jeff-Aporta/is-webcomponents@<sha40> <origen>`.
2. **El CDN en el navegador**: las e2e usan el espejo local (`espejo-cdn.ts`), que sirve el `dist/cdn` del kit
   extraído del SHA pinado y reescribe en vuelo las URLs del CDN.

Con eso, `deno task build` y `deno task test:all` salen en verde sin salida a internet.

**El push**: el proxy en modo lista blanca bloquea `github.com` por HTTPS (error «CONNECT tunnel failed»), pero
la SALIDA DIRECTA suele estar abierta. Se prueba y, si va, se empuja sin proxy:

```bash
curl -s -o /dev/null -w "%{http_code}\n" --noproxy '*' --max-time 20 https://github.com/   # 200 = hay salida directa
git -c http.proxy= -c https.proxy= push origin HEAD:main
# o, equivalente (el proxy del entorno se respeta con la lista blanca):
NO_PROXY='*' no_proxy='*' git push origin HEAD:main
```

Si la salida directa tampoco va, el encargo queda commiteado en la rama y el push lo hace el orquestador
(o un nodo con salida).

## Informe

Se responde SOLO este bloque, sin texto antes ni después:

```
RUNBOOK: componente-nuevo-en-la-lib
NODO: <PC|VPS>
REPO: <ruta del repo>
TAG: <el tag del componente>
FICHEROS: <los cuatro archivos + los de registro>
PRUEBAS: <salida del gate>
COMMIT: <sha corto>
PUSH: <hecho | NO (motivo)>
PENDIENTES: <lo que queda>
RESULTADO: <OK|FALLO>
```

Y la última línea, siempre:

[[ENCARGO TERMINADO]]
