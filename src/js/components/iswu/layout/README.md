# Componentes · layout

Diseno: dialogos, drawers, tarjetas, app-shell y.Documentacion.

## Componentes

<!-- generado:componentes -->
| Tag | Título | Documento |
|---|---|---|
| `iswc-split-panel` | Panel dividido | [split-panel.md](split-panel.md) |
| `iswc-sticky-board` | Tablero de notas | [sticky-board.md](sticky-board.md) |
| `iswc-sticky-note` | Nota adhesiva | [sticky-note.md](sticky-note.md) |
| `iswc-main` | Main | [main.md](main.md) |
| `iswc-card` | Card | [card.md](card.md) |
| `iswc-flex-layout` | Flex Layout | [flex-layout.md](flex-layout.md) |
| `iswc-grid-layout` | Grid Layout | [grid-layout.md](grid-layout.md) |
| `iswc-callout` | Callout | [callout.md](callout.md) |
| `iswc-details` | Details | [details.md](details.md) |
| `iswc-dialog` | Dialog | [dialog.md](dialog.md) |
| `iswc-drawer` | Drawer | [drawer.md](drawer.md) |
| `iswc-login` | Login | [login.md](login.md) |
| `iswc-login-gate` | Login Gate | [login-gate.md](login-gate.md) |
| `iswc-session-menu` | Session Menu | [session-menu.md](session-menu.md) |
| `iswc-app-shell` | App Shell | [app-shell.md](app-shell.md) |
| `iswc-divider` | Divider | [divider.md](divider.md) |
| `iswc-scrollspy` | Scrollspy | [scrollspy.md](scrollspy.md) |
| `iswc-page-header` | Page Header | [page-header.md](page-header.md) |
| `iswc-dock` | Dock | [dock.md](dock.md) |
| `iswc-dock-item` | Dock Item | [dock-item.md](dock-item.md) |
<!-- /generado:componentes -->

## Piezas internas (no son componentes)

Los contenedores son DOS piezas (grupo 19 del plan del ecosistema): el flexible (`iswc-flex-layout`, con su
modo bloque `display="block"`) y la rejilla (`iswc-grid-layout`). El motor de breakpoints, la memoria de
scroll y la geometria viven UNA vez, en `utils/breakpoint-host.ts`.

La sesion en la barra es UNA pieza con dos modos (grupo 20 del plan del ecosistema): `iswc-session-menu` es
el modo `login` (el acceso) y el modo `session` (el menu de la sesion activa).

La demo de una app tiene UNA pieza (grupo 21 del plan del ecosistema): el shell de documentacion
(`iswc-doc-demo`). La caja de ejemplo (`iswc-demo`) es su parte interna: vive en el modulo del shell
(una sola implementacion de la familia) y su tag queda como alias (el puente minimo, con fecha: se
retira del registro el 12-dic-2027), conservando su ficha y su demo.

Los tags viejos siguen enrutando y conservan su ficha y su demo (el puente minimo, con fecha: se retiran
del registro el 12-dic-2027), pero no hay copia del codigo: son la misma pieza con su modo ya fijado.

| Tag | Pieza | Documento |
|---|---|---|
| `iswc-block-layout` | alias del flexible (`display="block"`) | [block-layout.md](block-layout.md) |
| `iswc-demo` | alias del shell de la demo (`iswc-doc-demo`) | [demo.md](demo.md) |
| `iswc-login-dropdown` | alias de la sesion en la barra (`mode="login"`) | [login-dropdown.md](login-dropdown.md) |

El motor de la demo (host, boot y galeria) es del nucleo (`is-webcomponents`, `previews/doc-demo/*`): el
plugin lo consume por CDN con pin SHA y no lo copia.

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
- `tests/gobernanza/demo-compartida.test.ts` — la demo de una app se arma con el armazon del kit (`W-DEMO-01..04`).

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
