# Componentes · feedback

Respuesta: avisos, estados vacios, progreso y confirmaciones.

## Componentes

<!-- generado:componentes -->
| Tag | Título | Documento |
|---|---|---|
| `iswc-spinner` | Spinner | [spinner.md](spinner.md) |
| `iswc-badge` | Badge | [badge.md](badge.md) |
| `iswc-tag` | Tag | [tag.md](tag.md) |
| `iswc-skeleton` | Skeleton | [skeleton.md](skeleton.md) |
| `iswc-progress-ring` | Progress Ring | [progress-ring.md](progress-ring.md) |
| `iswc-theme-toggle` | Theme Toggle | [theme-toggle.md](theme-toggle.md) |
| `iswc-prefs-clear` | Prefs Clear | [prefs-clear.md](prefs-clear.md) |
| `iswc-toast` | Toast | [toast.md](toast.md) |
| `iswc-toast-item` | Toast Item | [toast-item.md](toast-item.md) |
| `iswc-tooltip` | Tooltip | [tooltip.md](tooltip.md) |
| `iswc-cdn-snippet` | CDN Snippet | [cdn-snippet.md](cdn-snippet.md) |
| `iswc-popconfirm` | Popconfirm | [popconfirm.md](popconfirm.md) |
| `iswc-confirm-modal` | Confirm Modal | [confirm-modal.md](confirm-modal.md) |
| `iswc-stream-bubble` | Stream Bubble | [stream-bubble.md](stream-bubble.md) |
| `iswc-price` | Price | [price.md](price.md) |
| `iswc-balance-bars` | Balance Bars | [balance-bars.md](balance-bars.md) |
| `iswc-motion-toggle` | Motion Toggle | [motion-toggle.md](motion-toggle.md) |
| `iswc-node-card` | Node Card | [node-card.md](node-card.md) |
| `iswc-status-pill` | Status Pill | [status-pill.md](status-pill.md) |
| `iswc-empty-state` | Empty State | [empty-state.md](empty-state.md) |
| `iswc-palette-adjust` | Palette Adjust | [palette-adjust.md](palette-adjust.md) |
| `iswc-palette-selector` | Palette Selector | [palette-selector.md](palette-selector.md) |
<!-- /generado:componentes -->

## Piezas internas (no son componentes)

Los estados de carga son UNA pieza: `iswc-spinner` (el anillo, con su etiqueta `label` y su modo
capa `overlay`). `iswc-loading` es su alias: el tag sigue enrutando y conserva su ficha y su demo
(el puente de los nombres viejos, 12-dic-2026), pero la implementacion es una sola.

| Tag | Pieza | Documento |
|---|---|---|
| `iswc-loading` | alias del spinner (el anillo con la etiqueta) | [loading.md](loading.md) |
## Piezas internas del progreso

El progreso es UNA pieza con dos formas: `iswc-progress-ring` (el anillo por defecto y la barra con
`shape="bar"`). El tag viejo sigue enrutando y conserva su ficha y su demo, pero no hay copia del codigo.

| Tag | Pieza | Documento |
|---|---|---|
| `iswc-progress-bar` | alias del progreso (`shape="bar"`) | [progress-bar.md](progress-bar.md) |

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
