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


Y lo hizo `consolidar-loading` (12-dic-2026, grupo 14): los estados de carga son UNA sola pieza,
`iswc-spinner` (el anillo), con su etiqueta (`label`) y su modo capa (`overlay`). `iswc-loading` es su
alias (el puente de los nombres viejos: `texto` es el nombre viejo de `label`). `iswc-skeleton` e
`iswc-empty-state` NO son estados de carga: se quedan.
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

## El caso de la UNA PIEZA con etiqueta y modo capa (grupo 14: los estados de carga)

Lo hizo `consolidar-loading` (12-dic-2026, grupo 14 del plan del ecosistema): `iswc-loading` (el anillo
con texto) e `iswc-loading-overlay` (el anillo con capa) dejaban de ser piezas. Ahora hay **una sola pieza**
(`iswc-spinner`) con la etiqueta (`label`, un texto) y el modo capa (`overlay`, un atributo booleano), y
`iswc-loading` es su alias (el mismo anillo con la etiqueta).

### Las reglas que salen de ese caso

1. **El alias vive en el modulo canonico**, no en un modulo propio: el `.ts` del alias se borra (y su `.scss`
   y su fichero de schemas), como en el caso del reloj.
2. **El nombre viejo de la prop se traduce en el alias**: el alias lee su atributo viejo (`texto`) y lo
   escribe en la prop de la pieza (`label`). La prop nueva tambien funciona en el alias (es la misma clase).
3. **El modo es un atributo booleano por presencia** (`overlay`), y la hoja lo separa con `:host([overlay])`:
   una sola hoja, un modo por regla.
4. **El alias conserva su ficha y su demo**: el `.md` pasa a `status: alias` (con `source`/`style` apuntando
   al modulo canonico) y el `.json` sigue en el catalogo de la demo.
5. **Lo que NO es del grupo se queda**: `iswc-skeleton` (el hueco de contenido) e `iswc-empty-state` (sin
   datos) no son estados de carga: siguen siendo componentes publicos.
6. **El tag que ya no existe, no se resucita**: `iswc-loading-overlay` se borro con el dominio `isp`
   (12-dic-2026); su modo vive ahora en `iswc-spinner` con `overlay`. El tag solo se mantiene si hay
   consumidores vivos.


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

1. **`deno task icons`** (baja los SVG de `assets/iconify/`) y **`deno task vendor:scss`** (baja los parciales
   SCSS del nucleo) no bajan: se sustituyen por sus equivalentes locales (el nucleo del pin en
   `.cache/iswc-base/scss/`). Los iconos ya estan commiteados: no cambian.
2. **El conversor pide `plugins.json` del CDN**: parcheando la copia local de `construir-app.ts` para que lo lea
   del nucleo local, el `dist/` sale igual (si no, el cierre de tags del HTML sale vacio).
3. **Los chunks se renombran aunque su contenido no cambie**: es normal (el hash del chunk depende del grafo,
   no solo de sus bytes). El `build(dist)` que se commitea los trae con su nombre nuevo; no es ruido.
4. **El typecheck**: con el nucleo local por `.ts` (fuentes con tipos) salen errores que el CDN no da (el CDN
   sirve `.min.mjs`, sin tipos). Para el gate, el check va con el `.min.mjs` local (mismo pin, mismos bytes).
5. **Una prueba que abre el CDN en el navegador sale en rojo por el entorno**: se comprueba en la base
   (`git worktree add --detach /tmp/base-check HEAD`) y se reporta; **no se salta ni se desactiva**.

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
