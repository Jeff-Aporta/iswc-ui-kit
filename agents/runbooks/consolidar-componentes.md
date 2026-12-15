---
name: consolidar-componentes
description: Consolidar un grupo de componentes redundantes de una LIB ISWC en UNA entrada publica (una sola implementacion) y dejar los nombres viejos como alias (puente). Usar cuando el plan del ecosistema pida "una entrada" para una funcion (elegir fecha, elegir hora, una tabla, un boton), o cuando haya tags duplicados que comparten motor.
disparadores:
  - consolidar componentes
  - una entrada publica
  - una sola implementacion
  - alias legacy
  - pieza interna
  - grupo de redundancia
  - TAGS_ALIAS
  - plan-ecosistema-plugins
  - elegir fecha
  - elegir hora
---

# Runbook: consolidar un grupo de componentes en una entrada publica

> Ubicación: este runbook vive en el **repo de la LIB** (aquí, `iswc-ui-kit/agents/runbooks/`), como manda el
> estándar (`agents/ESTANDAR-AGENTES.md` §7: "los runbooks y scripts de un proyecto viven EN SU REPO").

Encargo: en una LIB del ecosistema ISWC, un grupo de componentes que hacen lo mismo (elegir fecha, elegir hora,
una tabla, un botón...) deja de ser N piezas y pasa a ser **UNA entrada pública** con **una sola implementación**.
Los tags viejos **no se borran**: quedan como *alias* (el puente de los nombres viejos), conservan su ficha
(`.json`), su demo y su `.md`, y siguen enrutando.

Lo hizo `consolidar-date-input` (11-dic-2026, grupo 10 del plan del ecosistema): `iswc-date-input` e
`iswc-date-range-input` son las entradas públicas de "elegir fecha"; `iswc-date-field`, `iswc-date-time-field`,
`iswc-date-time-input`, `iswc-date-picker`, `iswc-date-range-picker`, `iswc-month-calendar` e
`iswc-year-calendar` son alias (piezas internas) que resuelven a la pieza canónica.

Y lo hizo `consolidar-time-input` (12-dic-2026, grupo 11): `iswc-time-input` es la entrada pública de "elegir
hora"; `iswc-time-clock` (el reloj, una sola pieza con `mode`), `iswc-digital-clock` (su alias) e
`iswc-time-field` (el editor por secciones) son piezas internas.

Y lo hizo `consolidar-file-view` (12-dic-2026, grupo 15): `iswc-file-view` e `iswc-file-edit` son las entradas
públicas de "ver y editar ficheros"; las hojas por tipo (`iswc-txt-view`, `iswc-txt-edit`, `iswc-csv-view`,
`iswc-csv-edit`, `iswc-docx-view`, `iswc-pptx-view`) son hojas INTERNAS del despachador.

Y lo hizo `consolidar-login` (12-dic-2026, grupo 20): la sesión en la barra es UNA pieza con dos modos:
`iswc-session-menu` (modo `login` = el acceso, modo `session` = el menú de la sesión) e `iswc-login-dropdown`
es su alias (el puente mínimo, con fecha).
Y lo hizo `consolidar-pagination` (12-dic-2026, grupo 18): la paginación es UNA pieza (`iswc-pagination`, con
tres modos) e `iswc-pager` es su alias (el modo `prev-next` ya fijado).

Y lo hizo `consolidar-avatar` (12-dic-2026, grupo 28): la identidad de una persona es UNA pieza, `iswc-avatar`
(la imagen, las iniciales y el nombre: ahí vive LA regla de las iniciales) e `iswc-person` se construye ENCIMA de
ella (le da el `name` y le añade el texto). Aquí no había copia: lo que sobraba era la regla duplicada.

## Rutas por equipo

| Recurso | PC (Windows) | VPS (Linux) |
| --- | --- | --- |
| LIB de interfaz | `<raiz>\transversales\iswc-full\base\iswc-ui-kit` | `/root/work/transversales/iswc-full/base/iswc-ui-kit` |
| Núcleo del kit (iswc-base) | `<raiz>\transversales\iswc-full\base\is-webcomponents` | `/root/work/transversales/iswc-full/base/is-webcomponents` |
| Plan del ecosistema | `<repo-nucleo>\agents\specs\plan-ecosistema-plugins.md` | `/root/work/transversales/iswc-full/base/is-webcomponents/agents/specs/plan-ecosistema-plugins.md` |
| Registro de plugins (núcleo) | `<repo-nucleo>\agents\scripts\plugins.json` | `/root/work/transversales/iswc-full/base/is-webcomponents/agents/scripts/plugins.json` |
| Worktrees de los agentes | `D:\VPS\transversales\dsh-agentes-trabajo\worktrees\` | `/root/dsh-agentes-trabajo/worktrees/` |

## Reglas que no se rompen

1. **Una sola implementación**: el alias se registra en el módulo canónico; el módulo del alias se borra.
2. **El tag viejo no muere**: sigue en `registra` (se enruta) y conserva su ficha y su demo.
3. **El CSS manda**: dos elementos en un módulo comparten la misma hoja (`iswc:css` es la hoja hermana). Si sus
   estilos se pisan (`.base`, `.nav`...), **no se fusionan**: siguen en módulos distintos.
4. **El alias es la pieza canónica con un atributo fijado**: `type="datetime"`, no una copia del código.
5. **Nada en rojo**: el gate completo (`build`, `check`, `pin`, `test:health`, `test:e2e`) antes del push.
6. **Commits selectivos** (nunca `git add -A`) y **sin `Co-Authored-By`**.

## To-do (los 8 pasos)

### Paso 1 — Worktree limpio desde `origin/main`

```bash
cd <repo de la LIB> && git fetch origin main && git worktree add <ruta-hermana> -b wt-<encargo> origin/main
```
**Verifica**: `git status -s` sale vacío y la rama es `wt-<encargo>`.
**Si falla**: si hay otro encargo en la misma carpeta, se usa el worktree (nunca se toca su checkout).

### Paso 2 — Leer el grupo de redundancia del plan

```bash
sed -n '/^### 4.1/,/^### 4.2/p' <repo-nucleo>/agents/specs/plan-ecosistema-plugins.md
```
**Verifica**: la tabla del grupo dice qué queda (la pieza canónica) y qué actiona (lo que queda interno).
**Si falla**: el encargo manda; se anota la desviación en el informe.

### Paso 3 — Auditar qué se repite de verdad

```bash
grep -rn "<tag-a>\|<tag-b>" src/js/components/ | head -40
grep -rn "define.*Factory\|export function define" src/js/components/<dominio>/utils/
```
**Verifica**: se sabe qué módulos son *copias* (mismo motor, otro tag) y qué piezas son *distintas* (el calendario,
el reloj: tienen hoja propia y NO se fusionan).
**Si falla**: si dos piezas comparten motor, la consolidation va en la fábrica (un atributo), no en el módulo.

### Paso 4 — La fábrica: que el tipo sea dinámico

La pieza que se reparte (el campo por secciones, el campo+panel) recibe un atributo que fija el modo.

```ts
// en la fábrica: el atributo manda; sin él, el tipo por defecto del tag
get tipo(): 'date' | 'datetime' | 'time' {
  const attr = this.getAttribute('type');
  if (attr === 'date' || attr === 'datetime' || attr === 'time') return attr;
  return kindPorDefecto;
}
```
**Verifica**: `type` está en `OBSERVED` y el cambio de atributo reconfigura el motor (`configure({ kind })`).
**Si falla**: si el motor no admite el modo, se le añade (`configure({ kind })` en `date-field-core.ts` ya lo hace).

### Paso 5 — El alias en el módulo canónico (y el módulo del alias, borrado)

```ts
const IswcDateInput = definePickerInput({ tag: 'iswc-date-input', kind: 'date', css, ... });

class IswcDateTimeInput extends IswcDateInput {
  static tag = 'iswc-date-time-input';   // sin `override`: el tipo de la base no lo declara
  constructor() { super(); this.setAttribute('type', 'datetime'); }
}
define(IswcDateTimeInput, true);
```
**Verifica**: `grep -rn "iswc-date-time-input" src/js/components/` → solo el módulo canónico lo registra; el módulo
del alias (`date-time-input.ts`) ya no existe.
**Si falla**: si la clase base no expone `static tag`, se usa `defineElement(tag, clase)` del kit.

### Paso 6 — El registro: `APP_TAGS`, `TAGS_ALIAS` y `RUTAS`

- `APP_TAGS`: **solo** las entradas públicas (las canónicas).
- `TAGS_ALIAS` (nuevo en `kit-tags.ts`): los tags que ya no son componentes pero se siguen enrutando.
- `RUTAS`: el alias apunta a la ruta del módulo canónico (misma carpeta publicada).
- `src/utils/build.ts`: `plugin.registra` = `APP_TAGS` + vistas + `TAGS_ALIAS` (si no, el build falla: todo tag
  sin prefijo de la app debe estar declarado).

**Verifica**: `deno task build` sale verde y `dist/cdn/plugin.json` trae el alias con la URL del módulo canónico.
**Si falla**: si el build dice «el tag X no empieza por iswu-», es que falta el tag en `registra`.

### Paso 7 — Documentos y pruebas

- El `.md` de cada alias: `status: alias` (o `internal`) y una línea que diga de qué pieza es alias.
- El `.json` (ficha): su `description` lo dice (la ficha y la demo **se conservan**).
- El front matter del `.md` del alias: `source`/`style` apuntan al módulo canónico (el suyo ya no existe).
- El README del dominio (`src/js/components/<dominio>/README.md`): la tabla de componentes y una tabla de
  «piezas internas».
- Una prueba WHAT mínima en `agents/tests/<dominio>/<pieza>.test.ts`: la entrada pública, los alias resuelven a la
  misma pieza, el alias conserva ficha y demo, y no queda ningún módulo duplicado.

**Verifica**: `deno run -A agents/scripts/gate/test-health.mjs --solo=<PREFIJO>` sale en verde.

### Paso 8 — Gate, commit y push

```bash
deno task test:all
git add <rutas tocadas>          # NUNCA `git add -A`
git commit -m "consolidar(<dominio>): <que queda y por que>"
git fetch origin main && git rebase origin/main && git push origin HEAD:main
```
**Verifica**: el gate en verde (el `build` rehace `dist/`, que también se commitea) y el push sin conflictos.
**Si falla**: si el push choca, `git pull --rebase` y se repite (el worktree lo borra el orquestador).

## El caso de las DOS PIEZAS que se vuelven UNA con `mode` (grupo 11: el reloj)

Lo hizo `consolidar-time-input` (12-dic-2026, grupo 11 del plan del ecosistema): `iswc-time-clock` e
`iswc-digital-clock` dibujaban la misma rueda de horas en dos piezas (el disco y la lista o las columnas).
Ahora hay **una sola pieza** (`iswc-time-clock`) con el atributo `mode` (`analog` por defecto, `digital`), y
`iswc-digital-clock` es su alias (el mismo reloj con `mode="digital"` ya fijado). `iswc-time-input` queda como
la unica entrada publica de la familia.

### Las reglas que salen de ese caso

1. **El alias vive en el modulo canonico**, no en un modulo propio: `class IswcDigitalClock extends
   IswcTimeClock { static tag = 'iswc-digital-clock'; constructor() { super(); this.setAttribute('mode', 'digital'); } }`.
   El `.ts` del alias se borra (y su `.scss` y su fichero de schemas).
2. **El atributo que fija el modo va en `OBSERVED`** y el constructor lo pone por defecto: sin atributo, el
   `mode` por defecto del tag.
3. **Una sola hoja**: las dos hojas (la del disco y la de la lista) se fusionan en el `.scss` del modulo
   canonico, **separadas por el modo** (`:host(:not([mode='digital'])) { ... }` y `:host([mode='digital']) { ... }`).
   Lo que se comparte (la tarjeta: fondo, borde, radio, sombra) se queda en el `:host` de siempre.
4. **El `part` sigue siendo el mismo** (`base`): el panel que lo consume por fuera no se entera del cambio.
5. **Los dos modos se dibujan en el mismo shadow**: un contenedor para el disco y otro para la lista; el que no
   va se marca `hidden` (la hoja ya tiene `[hidden] { display: none }`).
6. **Quien consume la pieza crea el elemento con el modo**: `document.createElement('iswc-time-clock')` +
   `setAttribute('mode', 'digital')` (nunca el tag viejo).

## El caso de las HOJAS INTERNAS de un despachador (grupo 15: los ficheros)

Lo hizo `consolidar-file-view` (12-dic-2026, grupo 15 del plan del ecosistema): ver y editar ficheros tiene
UNA puerta. `iswc-file-view` (ver) e `iswc-file-edit` (editar) son **la misma pieza con distinto modo**, y las
hojas por tipo de VISTA (`iswc-txt-view`, `iswc-csv-view`, `iswc-docx-view`, `iswc-pptx-view`) son piezas
INTERNAS del despachador.

Las hojas de EDICION (`iswc-txt-edit`, `iswc-csv-edit`) NO son de este grupo: el plan deja `iswc-txt-edit` en el
grupo 16 (el editor de texto es una sola pieza, con su contexto como parametro) y `iswc-csv-edit` no lo
reclama ningun grupo. Se quedan publicas (con su tarjeta propia), aunque el despachador las monte tambien.

### Las reglas que salen de ese caso

1. **El motor del despacho vive una vez**: las dos puertas son una clase base comun
   (`utils/despachador.ts`) y cada puerta es una linea: su tag, su modo y su CSS. La copia (dos despachadores
   con el mismo codigo) se elimina.
2. **El modo lo fija el tag**: `static override modo: 'view' | 'edit' = 'view';` (con el tipo explicito: sin el,
   TypeScript lo ensancha a `string` y la clase no compila).
3. **La hoja interna conserva su modulo y su ruta publicada**: el despachador la carga con `import()` dinamico y
   el build reescribe ese import a la ruta publicada del modulo. Si la hoja saliera de `RUTAS`, el import
   dinamico apuntaria a un `.min.mjs` que no existe: la puerta se quedaria en blanco.
4. **La hoja interna no es un componente publico**: sale de `APP_TAGS` y pasa a `TAGS_ALIAS` (sigue enrutando y
   conserva su ficha y su demo: el puente de los nombres viejos, con fecha de retirada en la ficha y en el
   `.md`, que pasa a `status: internal`).
5. **La puerta es la duena de la tarjeta**: el `.scss` de la puerta tiene la tarjeta (fondo, borde, radio) y el
   escenario; la hoja interna solo pinta su contenido. Antes cada hoja repetia la tarjeta (una tarjeta dentro de
   otra) y la puerta tenia reglas muertas (las del contenido, que vive en el shadow de la hoja). Una hoja que
   sigue siendo publica (la de edicion) conserva su tarjeta: se usa sola tambien.
6. **El `import()` dinamico se queda en el modulo comun**: el build lo reescribe a la ruta publicada desde el
   chunk donde cae el modulo comun (`_chunks/`), asi que la ruta relativa sale correcta (se comprueba en el
   `dist/`: el `import("...")` tiene que existir).
7. **Una prueba WHAT minima** (`agents/tests/files/file-family.test.ts`): una sola puerta publica, las hojas
   internas en `TAGS_ALIAS` con su ficha y su demo, el motor comun sin copias, y el despacho de cada tipo.
8. **Los grupos del plan se tocan y mandan las pruebas del otro**: el grupo 16 (el editor de texto)
   tambien toca `iswc-txt-edit` y su prueba pide que siga siendo un componente publico. Si los dos grupos
   chocan, manda el PLAN (el grupo 15 solo interna las hojas `-view`) y se deja la hoja de edicion publica:
   una prueba que se pone roja por el cambio de otro grupo se revisa contra el plan, no al reves.

## El caso del EDITOR con modo (grupo 16: los editores de texto)

Lo hizo `consolidar-doc-editor` (12-dic-2026, grupo 16 del plan del ecosistema): editar documentos tiene
**una sola pieza**, `iswc-doc-editor`, con su modo (`markdown|bloques`). El editor de markdown del nucleo
(`iswc-md-editor`, en el repo del nucleo) deja de ser otro editor: en esta LIB su tag es el **alias** de la
pieza canonica (el puente de los nombres viejos).

### Las reglas que salen de ese caso

1. **El motor de markdown es el del nucleo**: el modo `markdown` pinta su vista previa con
   `<iswc-md-render>` (`static deps = ['iswc-md-render']`); la LIB **no** trae un segundo motor de markdown.
2. **El valor depende del modo**: en `bloques` es el JSON de los bloques; en `markdown`, el texto. El
   `detail` de `iswc-change` lleva siempre `mode`, `blocks` y `value` (en markdown, `blocks` va vacio).
3. **El alias traduce el nombre viejo**: el `can-edit` del editor viejo significaba «se puede escribir»;
   el alias lo traduce a `readonly` (sin `can-edit`, el editor queda en solo lectura, como antes).
4. **El alias en la LIB no basta**: el tag tambien lo publica el **nucleo** (`is-webcomponents`). Para que
   el tag tenga un solo dueno hay que quitarlo del nucleo (su `manifest.ts`, su `deps.json` y su modulo) y
   darlo al plugin en el registro (`agents/scripts/plugins.json` del nucleo). Mientras el nucleo lo
   publique, hay dos editores con el mismo tag: el trabajo **no** esta cerrado.
5. **Lo que NO es del grupo se queda**: `iswc-rte` (texto enriquecido) e `iswc-code` tienen comportamiento
   propio: siguen siendo componentes publicos.

## El caso de los CONTENEDORES: una pieza por funcion (grupo 19)

Lo hizo `consolidar-layout` (12-dic-2026, grupo 19): los contenedores son DOS piezas publicas, el
flexible (`iswc-flex-layout`) y la rejilla (`iswc-grid-layout`). El layout en bloque (`iswc-block-layout`)
NO es un contenedor aparte: es el MODO BLOQUE del flexible (`display="block"`), asi que su tag queda como
alias (el puente minimo, con fecha) y no hay modulo propio. La tarjeta flotante (`iswc-float-card`) no
era un contenedor: era un ancla con panel, asi que no entra (su funcion la cubre `iswc-dropdown`).

### Las reglas que salen de ese caso

1. **El motor vive una vez, en `utils/`**: los breakpoints, la memoria de scroll y la geometria los
   comparten los contenedores en `layout/utils/breakpoint-host.ts` (no en el modulo de una pieza): cada
   contenedor hereda el motor y adopta SU hoja hermana.
2. **El modo se declara en el modulo canonico**: el alias es una clase del modulo canonico
   (`class IswcBlockLayout extends IswcFlexLayout`) que fija el atributo en el constructor
   (`this.setAttribute('display', 'block')`), y el atributo va en `OBSERVED`.
3. **La hoja del modo se separa por atributo**: `:host([display="block"]) { display: block; }` en la misma
   hoja (no una hoja por modo): el `part` sigue siendo el mismo (`content`).
4. **El motor NO se reimplementa por alias**: si el motor vivia en el modulo del alias (el caso del
   `block-layout` viejo, que tenia el motor y el contenedor), se SACA a `utils/` antes de borrar el modulo.
5. **El nucleo tambien tiene que dejar de publicar el tag**: mientras el nucleo (`is-webcomponents`) lo
   publique en su `manifest.ts`, hay dos dueños: el trabajo no esta cerrado. El nucleo se deja apuntado
   en el informe (es otro repo).
6. **La ficha del alias**: conserva su `.json` (ficha y demo) y su `.md` con `status: alias`, la linea que
   dice de que pieza es alias y la fecha de retirada.

## El caso de la SESION EN LA BARRA: una pieza con dos modos (grupo 20)

Lo hizo `consolidar-login` (12-dic-2026, grupo 20): el acceso compacto (`iswc-login-dropdown`) y el menu de
la sesion (`iswc-session-menu`) son la MISMA pieza con dos modos. Ahora `iswc-session-menu` es la entrada
publica (modo `login` = el acceso, modo `session` = el menu de la sesion activa) y `iswc-login-dropdown` es
su alias (el puente minimo, con fecha). La cortina (`iswc-login-gate`, encima de `iswc-login`) y el selector
de tenant (`iswc-tenant-selector`, de dominio) NO entran: siguen siendo componentes publicos.

### Las reglas que salen de ese caso

1. **El alias se queda con el modo FIJADO**: `class IswcLoginDropdown extends IswcSessionMenu` que en el
   constructor pone `this.setAttribute('mode', 'login')` y sobrescribe `mode` y `logged` para que no se
   muevan de modo. El alias se registra en el modulo canonico (`define(IswcLoginDropdown, true)`).
2. **El atributo del modo manda sobre el estado**: `mode` (`login`|`session`) es el interruptor; el atributo
   viejo `logged` es el PUENTE (si esta presente y no hay `mode`, la pieza esta en modo `session`). El setter
   de `logged` quita el `mode` explicito para que el puente siga mandando.
3. **El DOM de los dos modos vive en el mismo shadow**: los dos desplegables (`iswc-dropdown`) conviven y el
   modo solo conmuta su visibilidad (`hidden`): no se recrea el arbol ni los iconos al cambiar de modo.
4. **Las hojas se fusionan con prefijo por modo**: al fusionar dos `.scss` en uno, las clases que se repiten
   (`.trigger`, `.login`, `.choice`...) se prefijan (`.acc-` para el acceso, `.ses-` para la sesion): sin
   prefijo, la regla de una pieza pisa a la otra. Las variables `--iswc-*` de cada modo se conservan con su
   nombre viejo (no se renombran: son el API publico).
5. **Los tipos van a un solo fichero de esquemas**: `schemas/session-menu.schemas.ts` lleva los tipos de los
   dos modos; el fichero del alias se borra (no hay codigo muerto).
6. **La ficha del alias conserva su demo**: su `.json` sigue en `view/demo/manifest.json` y su demo sigue
   funcionando (el alias es el mismo tag con el modo fijado). Su `.md` pasa a `status: alias`.

## El caso de los DOS tags que son la MISMA pieza con otro contexto (grupo 16: el editor de texto)

Lo hizo `consolidar-doc-editor` (12-dic-2026, grupo 16): `iswc-inline-edit` (el valor se muestra y se
edita dentro) e `iswc-txt-edit` (un `textarea` de alto completo que carga su `src`) hacen lo mismo en
contextos distintos. Ahora hay **una sola implementacion** (`iswu/forms/utils/text-editor-core.ts`) y el
**contexto es el parametro** de la fabrica:

```ts
// el modulo del tag es fino: llama a la fabrica con su hoja y su contexto
defineTextEditor({ tag: 'iswc-inline-edit', css, context: 'inline' });
defineTextEditor({ tag: 'iswc-txt-edit', css, context: 'file' });
```

### Las reglas que salen de ese caso

1. **La hoja sigue siendo de cada tag**: la fabrica recibe `css` como opcion (la de su `.scss`), porque
   `iswc:css` se resuelve por modulo: el nucleo de la pieza (en `utils/`) no tiene hoja propia.
2. **El contexto no es un atributo**: lo fija la fabrica. Si fuera un atributo, un tag podria pedir un
   contexto del que no tiene hoja.
3. **La API de cada tag se respeta**: el contexto `file` conserva `content` (el texto inicial), `src`,
   `height` y el `value` vivo del `textarea`; el contexto `inline` conserva `value`, `mode`, `save()`,
   `cancel()` y `edit()`.
4. **Un modulo fino**: el `.ts` de cada tag no lleva la logica (la tiene la fabrica). La prueba mira que
   los dos `.ts` no dupliquen los eventos del editor.
5. **El nucleo de la pieza vive en el dominio general** (`iswu/forms/utils/`): el dominio de ficheros lo
   importa (los ficheros dependen de la interfaz, no al reves).

## El caso de la DEMO: una sola pieza (grupo 21)

Lo hizo `consolidar-demo` (12-dic-2026, grupo 21 del plan del ecosistema): la demo de una app tiene
UNA pieza, el shell de documentacion (`iswc-doc-demo`). La caja de ejemplo (`iswc-demo`) deja de ser
un componente: es el alias de la pieza canonica (vive en su modulo), conserva su ficha y su demo y se
retira del registro el 12-dic-2027.

### Las reglas que salen de ese caso

1. **La pieza canonica es la shell**: `iswc-doc-demo` es la unica entrada publica de la familia; el
   alias sale de `APP_TAGS` y entra en `TAGS_ALIAS` (el puente minimo, con fecha).
2. **El alias vive en el modulo canonico**: la clase de la caja se registra en `doc-demo.ts` y el
   `.ts` del alias se borra (con su fichero de schemas: los tipos van a los schemas de la pieza
   canonica). `RUTAS` apunta el tag del alias al modulo canonico (una sola implementacion).
3. **El motor de la demo NO se copia**: el host, el boot y la galeria son del nucleo
   (`is-webcomponents`, `previews/doc-demo/*`) y se consumen por CDN con pin SHA. Si el plugin tiene
   una copia de esos modulos en `layout/utils/`, es codigo muerto: se borra (no lo importa nadie y
   el motor del nucleo ya lo publica).
4. **La pareja de galeria del plugin no se fusiona con la del nucleo**: `iswc-preview-component` e
   `iswc-preview-controls` siguen siendo componentes publicos del plugin (el nucleo conserva su
   pareja, `iswc-playground` e `iswc-slots-pg`).
5. **El nucleo puede seguir emitiendo el tag viejo**: mientras el nucleo (`is-webcomponents`) emita
   `<iswc-demo>` en sus previews, el alias tiene que seguir enrutando y funcionando (por eso el
   puente, no el borrado). Cuando el nucleo deje de emitirlo, el alias se retira (12-dic-2027).
6. **Una prueba WHAT minima** (`agents/tests/layout/demo-family.test.ts`): una sola pieza publica,
   el alias apunta al modulo canonico y no tiene modulo propio, conserva ficha, demo y md (con la
   fecha), y no queda ninguna copia del motor en el plugin.

## El caso del VIDEO: una pieza con su nucleo (grupo 27)

Lo hizo `consolidar-video` (12-dic-2026, grupo 27 del plan del ecosistema): el video es UNA pieza,
`iswc-video-playlist` (el reproductor con lista), que es la unica entrada publica de la familia. El
reproductor simple (`iswc-video`) es el NUCLEO: pinta el chrome (play, progreso con buffer, volumen,
velocidad, pantalla completa y picture-in-picture) y la lista lo monta como clip. Su tag sigue enrutando
y conserva su ficha y su demo (el puente minimo, con fecha: se retira del registro el 12-dic-2027).

### Las reglas que salen de ese caso

1. **Los controles de reproduccion viven UNA vez**: la lista NO se dibuja su propio play, su propia barra
   de progreso, su volumen ni su reloj (eso lo pintaba el nucleo): se borran de la plantilla, del codigo y
   de la hoja, y la lista usa el chrome del nucleo (el nucleo deja de llevar `without-controls`).
2. **El nucleo es una pieza interna, no un modulo alias**: `iswc-video` sale de `APP_TAGS` y entra en
   `TAGS_ALIAS` (sigue enrutando y conserva su ficha y su demo), pero conserva su modulo y su ruta
   publicada: la lista lo monta como clip (el nucleo es su pieza interna, no una copia).
3. **Los atajos no se repiten**: los de reproduccion (k, espacio, j/l, m, f) son del nucleo; la lista
   conserva solo los suyos (n/p: siguiente y anterior).
4. **Una prueba WHAT minima** (`agents/tests/media/video-family.test.ts`): una sola entrada publica, el
   nucleo interno con su puente y su fecha, y sin copia de los controles en la lista.
## El caso de las DOS FORMAS de la misma medida (grupo 13: el progreso)

Lo hizo `consolidar-progress` (12-dic-2026, grupo 13 del plan del ecosistema): `iswc-progress-bar` e
`iswc-progress-ring` mostraban la misma medida (un porcentaje que avanza) en dos piezas distintas (una
pista y un arco). Ahora hay **una sola pieza** (`iswc-progress-ring`) con el atributo `shape` (`ring` por
defecto, `bar`), y `iswc-progress-bar` es su alias (la misma pieza con la forma `bar` ya fijada). El
anillo ademas acepta `min` y `max`: asi el mismo anillo es un indicador con rango (lo que hacia falta
para un `gauge`).

### Las reglas que salen de ese caso

1. **El alias vive en el modulo canonico**, no en un modulo propio: `class IswcProgressBar extends
   IswcProgressRing { static override tag = 'iswc-progress-bar'; protected override defaultShape() { return 'bar'; } }`.
   El `.ts` del alias se borra (y su `.scss`).
2. **La forma se fija al conectar, no en el constructor**: el DOM prohibe anadir atributos en el constructor, asi que
   el modulo canonico tiene un `defaultShape()` que el alias sobrescribe (el `mode` del reloj funciona igual).
3. **Los dos shadow halves, una sola hoja**: el anillo (`.ring-wrap`, un SVG) y la barra (`.bar-wrap`, un `div`) viven
   en el mismo shadow; el que no va se marca `hidden` y la hoja lo esconde (`:is(.ring-wrap, .bar-wrap)[hidden] { display: none; }`).
   Cada mitad tiene sus propias clases (`.ring-label` / `.bar-label`, `.indicator` / `.bar-indicator`): si las dos
   formas comparten nombre de clase, la hoja de una pisa la de la otra.
4. **El `part` de cada forma se conserva**: `::part(progress-ring)`, `::part(progress-bar)`, `::part(track)`,
   `::part(indicator)` y `::part(label)`. Los tokens (`--iswc-progress-ring-*` y `--iswc-progress-bar-*`) tambien
   se conservan: el que las usaba no se entera del cambio.
5. **El alias conserva su ficha y su demo** (el `.json` y el comportamiento de la demo siguen siendo del tag viejo).
6. **Quien consume la pieza crea el elemento con la forma**: `document.createElement('iswc-progress-ring')` +
   `setAttribute('shape', 'bar')` (nunca el tag viejo). El que consumia la barra (`iswc-ai-tool`) se actualiza.

### El fallo que casi se cuela (la clase que se pierde)

Al fusionar las dos formas, el `part` y el `class` del mismo elemento se escriben juntos por error
(`part="indicator bar-indicator"` en vez de `part="indicator" class="bar-indicator"`): el navegador **no** da error,
pero el `querySelector('.bar-indicator')` del modulo devuelve `null` y la barra se queda sin pintar (el error sale
en consola: «Cannot read properties of null (reading 'style')»).

**Como se caza**: el build no avisa; hay que **mirar la pieza en el navegador**. Sin red, el kit se sirve local
(el nucleo del pin en `/tmp/kernel-pin`, los `.min.mjs` del kit reescritos a `http://127.0.0.1:<puerto>/kit/`) y
una pagina minima que importa el modulo construido. Con eso se ve el `shadowRoot.innerHTML` y se comprueba que la
forma que toca se pinta (el `aria-valuenow`, el ancho del indicador y el texto central).
## El caso de la PAGINACION con tres modos (grupo 18)

Lo hizo `consolidar-pagination` (12-dic-2026, grupo 18 del plan del ecosistema): la paginación es **una sola
pieza**, `iswc-pagination`, con tres modos (`numbers`, `range` y `prev-next`). El tag viejo `iswc-pager`
(anterior / siguiente con el título de cada una) es su **alias**: la misma pieza con el modo `prev-next`
ya fijado. `iswc-scroller` e `iswc-carousel` NO son lo mismo (el plan los deja publicos).

### Las reglas que salen de ese caso

1. **El alias vive en el modulo canonico**: `class IswcPager extends IswcPagination { static override tag =
   'iswc-pager'; protected override modoPorDefecto(): PaginationModo { return 'prev-next'; } }`. El `.ts` del
   alias se borra (y su `.scss` y su fichero de schemas: los tipos del alias se mudan al `schemas` canonico).
2. **El modo lo fija el atributo, con un puente**: la pieza tiene `mode` (`numbers` | `range` | `prev-next`) y
   el atributo viejo `layout` (`numbers` | `range`) queda como puente con fecha (se retira el 12-dic-2027).
   El modo por defecto lo fija `modoPorDefecto()`, que el alias sobreescribe.
3. **El atributo se fija al conectar, no en el constructor** (el DOM prohibe atributos ahi): `if
   (!this.hasAttribute('mode') && !this.hasAttribute('layout')) this.setAttribute('mode', this.modoPorDefecto())`.
   El puente (`layout`) no se pisa: si esta puesto, no se escribe `mode`.
4. **Una sola hoja**: las hojas de los dos modos se fusionan en el `.scss` canonico, separadas por el modo
   (`:host(:not([mode='prev-next'])) { ... }` para lo numerico y `:host([mode='prev-next']) { ... }` para el
   pie de la hoja). Sin ese corte, `.base` (flex de la pista) y `.base` (rejilla del pie) se pisan.
5. **El `part` sigue siendo el mismo** en el modo que ya lo tenia (`base`): quien consume la pieza no se
   entera del cambio.
6. **Los tokens propio de la pieza son los canonicos** (`--iswc-pagination-gap`, `--iswc-pagination-radius`),
   con el nombre viejo como puente encadenado: `var(--iswc-pagination-gap, var(--iswc-pager-gap, 0.875em))`.
7. **El evento del modo `prev-next` conserva su nombre** (`iswc-pager-navigate`): es la API pública de ese
   modo y el alias lo usa igual. El tipo del evento vive en el `schemas` canonico (el `declare static events`
   de la clase lo declara una sola vez para los dos tags).
8. **El `dist` se rehace**: el modulo del alias desaparece de `dist/cdn/` y su ficha (`pager.json`) se queda
   (la galeria la sigue leyendo).
## El caso de la PERSONA: una pieza con el texto encima (grupo 28)

Lo hizo `consolidar-avatar` (12-dic-2026, grupo 28 del plan del ecosistema): la identidad de una persona es
**una sola pieza**, `iswc-avatar`. `iswc-person` NO es un avatar paralelo: se construye **encima** de él (le da
el `name` y le añade el texto del nombre y el detalle).

### Las reglas que salen de ese caso

1. **La regla de las iniciales vive en la pieza canónica**: el avatar acepta `name` y de ahí saca las iniciales
   (dos palabras → la inicial de cada una; una palabra → sus dos primeras letras). Nadie más la reimplementa.
2. **Quien compone no la reimplementa**: `iswc-person` pasó el `name` al avatar y borró su propia función de
   iniciales. La prueba mira que la persona no vuelve a calcularlas.
3. **Composición ≠ duplicado**: los dos tags siguen siendo públicos, cada uno con sus cuatro ficheros y su demo;
   no hay alias ni puente porque no hay dos implementaciones.
4. **Una prueba WHAT mínima** (`agents/tests/medios/identidad-persona.test.ts`): una sola pieza publica de la
   identidad, la regla en la canónica, la persona encima, los cuatro ficheros y la demo de los dos, y ninguna
   segunda pieza que registre el tag del avatar.
5. **Lo que NO entra en el grupo**: el avatar de la sesión (`iswc-session-menu`) y el del login no son la
   identidad de una persona: siguen siendo piezas propias.

## Si no hay red (el VPS sin salida)

El build y el typecheck del kit se resuelven por CDN (jsDelivr): sin red no bajan. Se compila **contra el núcleo
local en el pin exacto**:

```bash
# 1. el núcleo en el SHA pineado (el dist/cdn del commit ya está versionado)
mkdir -p /tmp/kernel-pin && git -C <repo-nucleo> archive <sha40> | tar -x -C /tmp/kernel-pin
# 2. los parciales SCSS del kit (los que baja `deno task vendor:scss`), desde el núcleo local
#    OJO: `_kit.scss` hace `@forward 'kit/mixins'`: falta `src/styles/kit/_mixins.scss` en el vendor del repo
cp /tmp/kernel-pin/src/styles/kit/_mixins.scss .cache/iswc-base/scss/kit/_mixins.scss
# 3. un import map temporal que apunte el prefijo del CDN al núcleo local
#    (construirApp y los módulos del kit salen de ahí; los artefactos siguen citando el CDN)
# 4. build y check con ese mapa
deno run -A --import-map=/tmp/iswc-import-map-local.json src/utils/build.ts
deno check --import-map=/tmp/iswc-import-map-local.json src/js/kit-tags.ts src/js/base/ ...
```
**Verifica**: el `dist/` que sale tiene el MISMO tamaño que el commiteado (el CSS va embebido: si el build avisa
«[iswc:css] sin hoja», falta el staging `.tmp-scss/` → `deno task build:scss`).
**Si falla**: una prueba que necesita la red (la que abre el CDN en el navegador) sale en rojo **por el entorno**:
se comprueba en la base (sin los cambios) y se reporta; nunca se salta.

### Lo que falta para que el build sea identico al de la red (12-dic-2026, VPS sin salida)

1. **`deno task icons`** (baja los SVG de `src/assets/iconify/`) y **`deno task vendor:scss`** (baja los parciales
   SCSS del nucleo) no bajan: se sustituyen por sus equivalentes locales (el nucleo del pin en
   `.cache/iswc-base/scss/`). Los iconos ya estan commiteados: no cambian.
2. **El conversor pide `plugins.json` del CDN**: parcheando la copia local de `construir-app.ts` para que lo lea
   del nucleo local, el `dist/` sale igual (si no, el cierre de tags del HTML sale vacio).
3. **Los chunks se renombran aunque su contenido no cambie**: es normal (el hash del chunk depende del grafo,
   no solo de sus bytes). El `build(dist)` que se commitea los trae con su nombre nuevo; no es ruido.
   Ojo: **incluso un build de la MISMA fuente sin cambios renombra los chunks** (el hash no se reproduce byte
   a byte entre entornos), asi que el `dist/` commiteado no se regenera igual: se commitea el que sale.
4. **El typecheck**: con el nucleo local por `.ts` (fuentes con tipos) salen errores que el CDN no da (el CDN
   sirve `.min.mjs`, sin tipos). Para el gate, el check va con el `.min.mjs` local (mismo pin, mismos bytes).
   Para revisar EL FICHERO que se toca (el `check` del gate no mira los componentes), vale un segundo mapa
   de imports TIPADO (cada `core/*.min.mjs` → su `.ts`): ahi si se ven los errores de tipo de verdad; los
   errores que salen en otros ficheros del kit son preexistentes y no son de este encargo.
5. **Una prueba que abre el CDN en el navegador sale en rojo por el entorno**: se comprueba en la base
   (`git worktree add --detach /tmp/base-check HEAD`) y se reporta; **no se salta ni se desactiva**.
6. **`deno task build` se cae en `vendor:scss`** (sin red): el gate se corre por pasos, con el equivalente
   local: `deno task build:scss` y luego `deno run -A src/utils/build.ts` (el `build.ts` sale de la cache
   de Deno, sin red). `deno task icons` degrada solo (avisa y conserva lo que hay en disco).
7. **Los parciales SCSS se vendorizan del núcleo local** (los mismos ficheros que baja `vendor-scss.mjs`,
   del commit pineado): `_kit.scss`, `kit/_familias.scss`, `kit/_funciones.scss`, `kit/_mixins.scss`,
   `_mixins.scss`, `diagram-kit.scss`, `popover-panel.scss`, `modal-chrome.scss` y `focus-ring.scss` en
   `.cache/iswc-base/scss/`.
8. **El `dist/` que sale en el VPS NO es el mismo que el del PC**: los chunks tienen el MISMO contenido pero otro
   nombre (`chunk-<hash>` sale del camino, y el camino cambia entre Windows y Linux). Un build en el VPS renombra
   ~50 chunks sin cambiar ni un byte. Por eso el `dist/` que hay en el repo (el del PC) se deja como está: el
   commit de la consolidación va con el código, y el `dist/` se rehace donde se publique (el PC).
9. **El typecheck de las piezas que no cubre `deno task check`**: `deno task check` solo mira `kit-tags.ts`,
   `src/js/base/`, `boot.ts`, `consts/` y `iswm/estudio/`. Las piezas de `iswm/media/` se pueden comprobar aparte
   contra las FUENTES del núcleo (`/tmp/kernel-pin/src/core/*.ts`, con un import map propio): con el `.min.mjs`
   del CDN la clase base no tiene tipos y salen errores que no son del código (los mismos en el PC).

### El gate sin red, paso a paso (12-dic-2026, comprobado)

```bash
# 1. el nucleo en el SHA pineado (el dist/cdn del commit ya esta versionado)
rm -rf /tmp/kernel-pin && mkdir -p /tmp/kernel-pin
git -C <repo-nucleo> archive <sha40> | tar -x -C /tmp/kernel-pin
# 2. los parciales SCSS que baja `deno task vendor:scss`, desde el nucleo local (mismos bytes: la cabecera
#    `// @vendor` es un comentario silencioso de SCSS, no cambia el CSS compilado)
mkdir -p .cache/iswc-base/scss/kit
cp /tmp/kernel-pin/src/styles/_kit.scss .cache/iswc-base/scss/_kit.scss
cp /tmp/kernel-pin/src/styles/kit/_familias.scss .cache/iswc-base/scss/kit/_familias.scss
cp /tmp/kernel-pin/src/styles/kit/_funciones.scss .cache/iswc-base/scss/kit/_funciones.scss
cp /tmp/kernel-pin/src/styles/kit/_mixins.scss .cache/iswc-base/scss/kit/_mixins.scss
cp /tmp/kernel-pin/src/styles/_mixins.scss .cache/iswc-base/scss/mixins.scss
cp /tmp/kernel-pin/src/core/diagram-kit.scss .cache/iswc-base/scss/diagram-kit.scss
cp /tmp/kernel-pin/src/core/popover-panel.scss .cache/iswc-base/scss/popover-panel.scss
cp /tmp/kernel-pin/src/core/modal-chrome.scss .cache/iswc-base/scss/modal-chrome.scss
cp /tmp/kernel-pin/src/core/focus-ring.scss .cache/iswc-base/scss/focus-ring.scss
# 3. las hojas: el CSS se compila antes del build
deno task build:scss
# 4. el build: `src/utils/build.ts` importa `construir-app.ts` del CDN, asi que va con la cache de Deno
deno run -A --cached-only src/utils/build.ts
# 5. el typecheck de un componente (el CDN no baja): un import map que apunta al nucleo local
#    (los `.min.mjs` del nucleo en el pin: mismos bytes que el CDN, sin tipos)
cat > .tmp/iswc-import-map-local.json <<'JSON'
{
  "imports": {
    "@jeff-aporta/iswc-base/": "file:///tmp/kernel-pin/dist/cdn/",
    "iswc:css": "file:///<repo>/src/utils/iswc-css-vacio.ts",
    "esbuild": "npm:esbuild@0.28.1",
    "zod": "npm:zod@4.4.3",
    "sass": "npm:sass@1.105.1",
    "@std/http/file-server": "jsr:@std/http@1/file-server",
    "@iswc/ai-schemas": "file:///tmp/kernel-pin/src/ai/schemas/ai.schemas.ts",
    "@iswc/component-schemas": "file:///tmp/kernel-pin/src/previews/_kit/schemas/component.schemas.ts",
    "@iswc/loader-schemas": "file:///tmp/kernel-pin/src/cdn/schemas/loader.schemas.ts",
    "playwright": "npm:playwright@1.64.1"
  }
}
JSON
deno check --import-map=.tmp/iswc-import-map-local.json src/js/components/<dominio>/<pieza>.ts
# 6. las pruebas: `deno task test:health` (no necesitan red salvo el guardian del kit, que se salta)
deno run -A agents/scripts/gate/test-health.mjs
```
**Verifica**: el build dice «[construirApp] ... entradas · chunks · tags» y el `dist/` se regenera entero.
**Si falla**: si el build pide red, es que falta `--cached-only`; si el typecheck da «static override ... not
declared in the base class 'S'», es el `.min.mjs` local sin tipos (el CDN no da ese error): se compara con el
archivo de la base para saber si el error es mio.
6. **El `dist/` se commitea entero**: los ficheros borrados (el modulo del alias) y los nuevos (los chunks
   renombrados) van en el mismo commit; `git add -A` no, pero los borrados si (`git add -u`).

## Informe

Se responde SOLO este bloque, sin texto antes ni después:

```
RUNBOOK: consolidar-componentes
NODO: <PC|VPS>
REPO: <ruta del repo>
GRUPO: <grupo del plan>
CANONICA: <tags publicos>
ALIAS: <tags que quedan como puente>
FICHEROS: <rutas tocadas>
PRUEBAS: <salida del gate>
COMMIT: <sha corto>
PUSH: <hecho | NO (motivo)>
PENDIENTES: <lo que queda>
RESULTADO: <OK|FALLO>
```

Y la última línea, siempre:

[[ENCARGO TERMINADO]]
