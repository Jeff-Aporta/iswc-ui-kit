# Componentes · forms

Formularios: campos, selectores, fechas, mascaras y subida de archivos.

## Componentes

<!-- generado:componentes -->
| Tag | Título | Documento |
|---|---|---|
| `iswc-combobox` | Combobox | [combobox.md](combobox.md) |
| `iswc-option` | Option | [option.md](option.md) |
| `iswc-checkbox` | Checkbox | [checkbox.md](checkbox.md) |
| `iswc-switch` | Switch | [switch.md](switch.md) |
| `iswc-radio-group` | Radio Group | [radio-group.md](radio-group.md) |
| `iswc-radio` | Radio | [radio.md](radio.md) |
| `iswc-input` | Input | [input.md](input.md) |
| `iswc-tips-input` | Tips Input | [tips-input.md](tips-input.md) |
| `iswc-textarea` | Textarea | [textarea.md](textarea.md) |
| `iswc-slider` | Slider | [slider.md](slider.md) |
| `iswc-angle-dial` | Angle Dial | [angle-dial.md](angle-dial.md) |
| `iswc-color-range` | Color Range | [color-range.md](color-range.md) |
| `iswc-rating` | Rating | [rating.md](rating.md) |
| `iswc-select` | Select | [select.md](select.md) |
| `iswc-color-picker` | Color Picker | [color-picker.md](color-picker.md) |
| `iswc-file-input` | File Input | [file-input.md](file-input.md) |
| `iswc-date-input` | Date Input | [date-input.md](date-input.md) |
| `iswc-time-input` | Time Input | [time-input.md](time-input.md) |
| `iswc-date-range-input` | Date Range Input | [date-range-input.md](date-range-input.md) |
| `iswc-pin-input` | Pin Input | [pin-input.md](pin-input.md) |
| `iswc-tenant-selector` | Tenant Selector | [tenant-selector.md](tenant-selector.md) |
| `iswc-masked-input` | Masked Input | [masked-input.md](masked-input.md) |
| `iswc-inline-edit` | Inline Edit | [inline-edit.md](inline-edit.md) |
| `iswc-mention` | Mention | [mention.md](mention.md) |
| `iswc-duration-picker` | Duration Picker | [duration-picker.md](duration-picker.md) |
| `iswc-dropzone` | Dropzone | [dropzone.md](dropzone.md) |
| `iswc-full-calendar` | Full Calendar | [full-calendar.md](full-calendar.md) |
| `iswc-signature` | Signature | [signature.md](signature.md) |
| `iswc-rte` | Rich Text Editor | [rte.md](rte.md) |
| `iswc-doc-editor` | Document Editor | [doc-editor.md](doc-editor.md) |
<!-- /generado:componentes -->

## Piezas internas (no son componentes)

Elige fecha tiene UNA entrada publica: `iswc-date-input` (con `type="datetime"` para fecha y hora) y
`iswc-date-range-input`. El resto son piezas internas: su tag sigue enrutando y conserva su ficha y su
demo (el puente de los nombres viejos), pero la implementacion es una sola, la de la pieza canonica.

| Tag | Pieza | Documento |
|---|---|---|
| `iswc-date-field` | editor por secciones (interno) | [date-field.md](date-field.md) |
| `iswc-date-time-field` | alias del editor (`type="datetime"`) | [date-time-field.md](date-time-field.md) |
| `iswc-date-time-input` | alias del campo (`type="datetime"`) | [date-time-input.md](date-time-input.md) |
| `iswc-date-picker` | calendario (interno) | [date-picker.md](date-picker.md) |
| `iswc-date-range-picker` | calendario de rango (interno) | [date-range-picker.md](date-range-picker.md) |
| `iswc-month-calendar` | sub-pieza del calendario | [month-calendar.md](month-calendar.md) |
| `iswc-year-calendar` | sub-pieza del calendario | [year-calendar.md](year-calendar.md) |

## Piezas internas de la hora

Elegir hora tiene UNA entrada publica: `iswc-time-input`. El reloj es una sola pieza con dos modos
(`mode="analog"` para el disco y `mode="digital"` para la lista o las columnas), asi que el tag viejo
sigue enrutando y conserva su ficha y su demo, pero no hay copia del codigo.

| Tag | Pieza | Documento |
|---|---|---|
| `iswc-time-clock` | el reloj (interno, con `mode`) | [time-clock.md](time-clock.md) |
| `iswc-digital-clock` | alias del reloj (`mode="digital"`) | [digital-clock.md](digital-clock.md) |
| `iswc-time-field` | editor por secciones (interno) | [time-field.md](time-field.md) |

## El editor de documentos (grupo 16)

Editar documentos tiene UNA pieza: `iswc-doc-editor`, con su modo (`markdown|bloques`). El editor de
markdown del nucleo (`iswc-md-editor`) deja de ser otro editor: su tag sigue enrutando y conserva su
ficha y su demo (el puente de los nombres viejos, 12-dic-2026), pero no hay copia del codigo.

| Tag | Pieza | Documento |
|---|---|---|
| `iswc-md-editor` | alias del editor (`mode="markdown"`) | [md-editor.md](md-editor.md) |

Editar texto tiene tambien una sola implementacion: el editor de texto
(`utils/text-editor-core.ts`), con su contexto como parametro. `iswc-inline-edit` es el contexto
en linea y `iswc-txt-edit` el de fichero (vive en el dominio de files).

## El dinero (UNA sola implementacion)

La aritmetica del dinero vive en `utils/money.ts` y la usan todos los que la necesitan (`iswc-money-input`,
`iswc-cart`, `iswc-tips-input`): normalizar lo escrito, decidir el separador decimal y formatear el importe
con su moneda.

- El importe se formatea con `Intl.NumberFormat` en modo moneda, con `useGrouping: 'always'`: los miles
  SIEMPRE van separados. Sin eso, en espanol los numeros de cuatro cifras no se agrupan (`8000 COP`) y al
  lado de uno de cinco (`32.000 COP`) el dinero se lee mal.

## Reglas del dominio
- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.

## Guardianes

- `tests/gobernanza/contrato-cuatro-archivos.test.ts` — los cuatro archivos de cada componente.
- `tests/gobernanza/componentes-contrato.test.ts` — props, eventos y slots contra el `.json`.
- `tests/gobernanza/sin-codigo-muerto.test.ts` — nada sin importador ni export sin consumidor.
- `tests/gobernanza/indice-md.test.ts` — cada tag tiene su md y el indice esta al dia.

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
