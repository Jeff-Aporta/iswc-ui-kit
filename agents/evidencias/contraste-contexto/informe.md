# Auditoría de contraste por componente

Encargo `ctx-08-auditoria-contraste` del plan de contraste por contexto. Medido el 26 de diciembre de 2026 en Chromium con
las demos reales de cada componente (`iswc-preview/v1`). Reglas: R1 (texto 4,5:1, icono 3:1 contra el fondo que tienen
debajo), R2 (lo `plain` hereda) y R7 (tema claro por defecto).

## Cómo se midió

- Seis casos por paleta: claro, oscuro y, con Panda, sobre la página y sobre el papel en cada tema.
- En reposo, con el puntero encima, con el foco y con todo lo que se abre abierto: select, combobox, dropdown, menú
  contextual, calendario, diálogo, tooltip, toast y paleta de comandos.
- El fondo es la composición de todas las capas translúcidas. En SVG, las formas dibujadas que quedan bajo la letra y, en
  un degradado, su tramo peor.
- Lo deshabilitado se cuenta aparte: WCAG lo exime.

### La herramienta detecta

En una copia de la página se quitó el papel del panel de `iswc-date-picker`: pasó de 0 a 24 fallos (de 1,02:1 a 1,03:1).
Con la letra de `iswc-input` pintada de gris, marcó 11 fallos (entre 1,18:1 y 1,38:1).

La primera versión no medía bien el SVG: usaba `color` en vez de `fill`, así que 15 diagramas y gráficos con fallos salían
limpios. Se corrigió en el auditor y en la prueba e2e de iswc-data-kit.

## Totales

| Kit | Momento | Paletas | Elementos medidos | De ellos, letra SVG | Deshabilitados | Paneles abiertos | Componentes con fallos |
|---|---|---|---|---|---|---|---|
| iswc-ui-kit | antes | delfin, olivino | 130.360 | 0 | 2.789 | 644 | 78 de 185 |
| iswc-ui-kit | después | cardenal, delfin, iswu-abismo, iswu-crema-dorada, iswu-lila-palido, olivino | 697.784 | 864 | 12.558 | 3.027 | 3 de 185 |
| iswc-data-kit | antes | iswu-lila-palido, olivino | 75.313 | 10.868 | 846 | 169 | 21 de 65 |
| iswc-data-kit | después | delfin, iswu-abismo, olivino | 118.115 | 16.854 | 2.106 | 313 | 0 de 65 |

En «componentes con fallos» no entran las cajas de las demos que pintan papel y se ponen a mano sobre la página de Panda:
es el montaje de la auditoría, no una combinación que use el kit.

## Elementos medidos por caso (después)

| Caso | iswc-ui-kit | iswc-data-kit |
|---|---|---|
| cardenal/claro | 18566 | — |
| cardenal/claro+panda-pagina | 18816 | — |
| cardenal/claro+panda-papel | 19125 | — |
| cardenal/oscuro | 19543 | — |
| cardenal/oscuro+panda-pagina | 19852 | — |
| cardenal/oscuro+panda-papel | 20215 | — |
| delfin/claro | 16647 | 6464 |
| delfin/claro+panda-pagina | 17130 | 6473 |
| delfin/claro+panda-papel | 17343 | 6464 |
| delfin/oscuro | 17673 | 6473 |
| delfin/oscuro+panda-pagina | 17835 | 6464 |
| delfin/oscuro+panda-papel | 18173 | 6473 |
| iswu-abismo/claro | 20488 | 6464 |
| iswu-abismo/claro+panda-pagina | 20854 | 6473 |
| iswu-abismo/claro+panda-papel | 21190 | 6464 |
| iswu-abismo/oscuro | 21551 | 6473 |
| iswu-abismo/oscuro+panda-pagina | 21884 | 6464 |
| iswu-abismo/oscuro+panda-papel | 22253 | 6473 |
| iswu-crema-dorada/claro | 20413 | — |
| iswu-crema-dorada/claro+panda-pagina | 20749 | — |
| iswu-crema-dorada/claro+panda-papel | 21058 | — |
| iswu-crema-dorada/oscuro | 21476 | — |
| iswu-crema-dorada/oscuro+panda-pagina | 21812 | — |
| iswu-crema-dorada/oscuro+panda-papel | 22121 | — |
| iswu-lila-palido/claro | 18457 | — |
| iswu-lila-palido/claro+panda-pagina | 18702 | — |
| iswu-lila-palido/claro+panda-papel | 19059 | — |
| iswu-lila-palido/oscuro | 19433 | — |
| iswu-lila-palido/oscuro+panda-pagina | 19769 | — |
| iswu-lila-palido/oscuro+panda-papel | 20132 | — |
| olivino/claro | 16751 | 6926 |
| olivino/claro+panda-pagina | 17242 | 6797 |
| olivino/claro+panda-papel | 17447 | 6617 |
| olivino/oscuro | 17780 | 6670 |
| olivino/oscuro+panda-pagina | 17968 | 6677 |
| olivino/oscuro+panda-papel | 18277 | 6806 |

## Fallos que quedan (el ratio es el peor de todos los casos; los colores, los del primero)

| Componente | Selector | Colores (letra / fondo) | Ratio | Motivo |
|---|---|---|---|---|
| `iswc-button` | `iswc-button` | rgb(168,0,16) / rgb(168,0,16) | 1 | letra oculta a propósito mientras el botón carga; el giro ocupa su sitio |
| `iswc-time-clock` | `span.lbl` | rgb(158,164,170) / rgb(225,234,243) | 1.27 | falso positivo: la hora elegida se lee sobre el disco de la manecilla, un hermano en el DOM que el auditor no apila |
| `iswc-heading` | `iswc-heading` | rgb(0,145,255) / rgb(245,249,253) | 1.04 | la demo fija un color propio con `mix="0%"`, que desactiva el ajuste al fondo |

## Qué no se pudo medir

- Sin texto ni iconos propios en sus demos (ui-kit): `iswc-parallax-collage`, `iswc-speech`, `iswc-color-range`, `iswc-scrollspy`.
- Sin datos en sus demos, así que no pintan letra (data-kit): `iswc-kpi-dashboard`, `iswc-stat-group`, `iswdt-panel`.
- Fotos y vídeos de fondo: el contraste depende de la imagen.
- Mapas de `iswc-maps`: los rótulos de las teselas son del proveedor.

## Docs de DER y vistas de paletas

Medidos en ctx-07 y ctx-02 con `auditar-contraste`: el docs de DER da 0 fallos con delfin, olivino, cardenal e
iswu-lila-palido (de 768 a 886 elementos por caso), y las vistas de ui-kit, `view/paletas/` incluida, 0 con delfin, olivino
e iswu-lila-palido. Lo mantienen `W-MC-01..03`, `W-CTX-01..14` y `W-E2E-CTX-01..04`.

## Los peores casos de antes (misma lectura)

| Componente | Selector | Colores (letra / fondo) | Ratio | Caso |
|---|---|---|---|---|
| `iswc-code` | `textarea.ic-input` | rgb(35,39,43) / rgb(35,39,43) | 1 | delfin/claro |
| `iswc-toast-item` | `icono iswc-icon` | rgb(190,233,198) / rgb(228,245,234) | 1 | delfin/claro+panda |
| `iswc-checkbox` | `icono iswc-icon.mark` | rgb(0,0,0) / rgb(0,0,0) | 1 | delfin/claro |
| `iswc-image-editor` | `pre.log` | rgb(255,255,255) / rgb(250,252,254) | 1.01 | delfin/claro+panda |
| `iswc-copy-button` | `input.from-input` | rgb(255,255,255) / rgb(250,252,254) | 1.01 | delfin/claro+panda |
| `iswc-btn-ref` | `label.label` | rgb(180,182,185) / rgb(250,252,254) | 1.01 | delfin/claro+panda |
| `iswc-date-range-picker` | `button.day` | rgb(0,0,0) / rgb(32,43,55) | 1.01 | delfin/oscuro |
| `iswc-mention` | `label` | rgb(180,182,185) / rgb(250,252,254) | 1.01 | delfin/claro+panda |
| `iswc-signature` | `h4` | rgb(255,255,255) / rgb(250,252,254) | 1.01 | delfin/claro+panda |
| `iswc-split-panel` | `h4` | rgb(180,182,185) / rgb(231,239,247) | 1.01 | delfin/claro+panda |
| `iswc-command-palette` | `kbd` | rgb(180,182,185) / rgb(250,252,254) | 1.01 | delfin/claro+panda |
| `iswc-dropdown-item` | `iswc-button` | rgb(0,0,0) / rgb(16,22,29) | 1.03 | delfin/claro+panda |
| `iswc-dropdown` | `iswc-button` | rgb(0,0,0) / rgb(16,22,29) | 1.03 | delfin/claro+panda |
| `iswc-progress-ring` | `span` | rgb(180,182,185) / rgb(241,245,250) | 1.03 | delfin/claro+panda |
| `iswc-session-menu` | `span.ses-name` | rgb(0,0,0) / rgb(16,22,29) | 1.03 | delfin/claro+panda |
| `iswc-switch` | `span.track-label` | rgb(169,172,175) / rgb(225,234,243) | 1.04 | delfin/claro+panda |
| `iswc-duration-picker` | `span.sep` | rgb(180,182,185) / rgb(225,234,243) | 1.05 | delfin/claro+panda |
| `iswc-file-input` | `icono iswc-icon` | rgb(182,204,226) / rgb(225,234,243) | 1.05 | delfin/claro+panda |
| `iswc-app-nav` | `span.label` | rgb(182,204,226) / rgb(237,244,250) | 1.05 | delfin/claro+panda |
| `iswc-date-field` | `span.sep` | rgb(246,249,251) / rgb(225,234,243) | 1.1 | delfin/claro+panda |
| `iswc-date-input` | `span.sep` | rgb(246,249,251) / rgb(225,234,243) | 1.1 | delfin/claro+panda |
| `iswc-date-range-input` | `span.sep` | rgb(246,249,251) / rgb(225,234,243) | 1.1 | delfin/claro+panda |
| `iswc-date-time-field` | `span.sep` | rgb(246,249,251) / rgb(225,234,243) | 1.1 | delfin/claro+panda |
| `iswc-date-time-input` | `span.sep` | rgb(246,249,251) / rgb(225,234,243) | 1.1 | delfin/claro+panda |
| `iswc-time-field` | `span.sep` | rgb(246,249,251) / rgb(225,234,243) | 1.1 | delfin/claro+panda |
| `iswc-time-input` | `span.sep` | rgb(246,249,251) / rgb(225,234,243) | 1.1 | delfin/claro+panda |
| `iswc-palette-selector` | `div.event-log` | rgb(255,255,255) / rgb(231,239,247) | 1.11 | delfin/claro+panda |
| `iswc-select` | `icono iswc-icon` | rgb(255,255,255) / rgb(229,237,244) | 1.13 | delfin/claro+panda |
| `iswc-button-group` | `button.native-demo` | rgb(255,255,255) / rgb(225,234,243) | 1.15 | delfin/claro+panda |
| `iswd-sequence-diagram` | `svg tspan.seq-label-text` | rgb(170,171,169) / rgb(229,231,226) | 1.15 | olivino/claro+panda-pagina |
| `iswc-ai-tool` | `span.option-label` | rgb(182,204,226) / rgb(231,238,246) | 1.16 | delfin/claro+panda |
| `iswc-callout` | `icono iswc-icon.default-icon` | rgb(182,204,226) / rgb(244,247,251) | 1.16 | delfin/claro+panda |
| `iswc-pagination` | `span.option-label` | rgb(182,204,226) / rgb(231,238,246) | 1.16 | delfin/claro+panda |
| `iswc-tree-item` | `icono iswc-icon` | rgb(249,251,252) / rgb(213,225,237) | 1.16 | delfin/claro+panda |
| `iswc-tree-view` | `icono iswc-icon` | rgb(249,251,252) / rgb(213,225,237) | 1.16 | delfin/claro+panda |
| `iswc-tree` | `icono iswc-icon` | rgb(249,251,252) / rgb(213,225,237) | 1.16 | delfin/claro+panda |
| `iswc-gauge` | `div.label` | rgb(8,9,11) / rgb(24,27,34) | 1.16 | olivino/claro |
| `iswd-er-diagram` | `svg text.er-entity__attr-type` | rgb(71,85,105) / rgb(244,182,123) | 1.16 | olivino/claro |
| `iswc-context-menu` | `small` | rgb(123,124,125) / rgb(248,251,253) | 1.17 | delfin/claro |
| `iswd-component-diagram` | `svg tspan.` | rgb(255,255,255) / rgb(226,240,232) | 1.18 | olivino/claro+panda-pagina |
| `iswc-tag` | `icono iswc-icon` | rgb(183,205,226) / rgb(221,232,243) | 1.19 | delfin/claro+panda |
| `iswc-cart` | `button.vaciar` | rgb(255,255,255) / rgb(213,225,237) | 1.22 | delfin/claro+panda |
| `iswc-cash-session` | `button.boton` | rgb(255,255,255) / rgb(213,225,237) | 1.22 | delfin/claro |
| `iswc-catalog-grid` | `button.categoria` | rgb(255,255,255) / rgb(213,225,237) | 1.22 | delfin/claro+panda |
| `iswc-date-picker` | `button.day` | rgb(0,0,0) / rgb(48,61,75) | 1.22 | delfin/oscuro |
| `iswc-month-calendar` | `button.month` | rgb(255,255,255) / rgb(213,225,237) | 1.22 | delfin/claro+panda |
| `iswc-year-calendar` | `button.year` | rgb(255,255,255) / rgb(213,225,237) | 1.22 | delfin/claro+panda |
| `iswc-stepper` | `h4` | rgb(0,0,0) / rgb(24,27,34) | 1.22 | delfin/claro |
| `iswc-palette-adjust` | `button.tab` | rgb(255,255,255) / rgb(217,230,241) | 1.27 | delfin/oscuro+panda |
| `iswc-badge` | `icono iswc-icon` | rgb(182,204,226) / rgb(244,247,251) | 1.54 | delfin/claro+panda |
| `iswc-login-gate` | `icono iswc-icon.default-icon` | rgb(182,204,226) / rgb(244,247,251) | 1.54 | delfin/claro+panda |
| `iswc-json-dialog` | `icono iswc-icon.default-icon` | rgb(182,204,226) / rgb(244,247,251) | 1.54 | delfin/claro+panda |
| `iswc-input` | `placeholder input.input` | rgb(25,27,28) / rgb(89,96,103) | 1.74 | delfin/claro+panda |
| `iswc-masked-input` | `placeholder input.input` | rgb(25,27,28) / rgb(89,96,103) | 1.74 | delfin/claro+panda |
| `iswd-block-diagram` | `tspan` | rgb(53,162,212) / rgb(245,247,234) | 1.75 | olivino/claro |
| `iswc-doc-demo` | `icono iswc-icon.shell-brand__icon` | rgb(96,143,190) / rgb(213,225,237) | 1.82 | delfin/claro |
| `iswc-carousel` | `div.slide` | rgb(255,255,255) / rgb(54,153,255) | 1.93 | delfin/claro |
| `iswc-adaptive-menu` | `a` | rgb(0,0,238) / rgb(16,22,29) | 1.94 | delfin/claro+panda |
| `iswc-spreadsheet` | `icono iswc-icon.ci` | rgb(249,168,37) / rgb(253,254,249) | 1.94 | olivino/claro |
| `iswc-time-range-dial` | `button.c-st` | rgb(176,179,182) / rgb(245,249,253) | 1.99 | delfin/claro |
| `iswc-semantic-search` | `kbd` | rgb(158,159,160) / rgb(225,229,232) | 2.09 | delfin/claro |
| `iswc-ag-grid` | `span.mim-dg-pill` | rgb(100,109,44) / rgb(225,228,212) | 2.28 | olivino/claro |
| `iswc-stepper-step` | `span.num` | rgb(255,255,255) / rgb(64,192,87) | 2.36 | olivino/claro |
| `iswc-combobox` | `placeholder input.input` | rgb(117,117,117) / rgb(225,234,243) | 2.41 | delfin/claro |
| `iswc-recipe-editor` | `icono iswc-icon` | rgb(136,136,136) / rgb(219,220,212) | 2.57 | olivino/claro |
| `iswc-transfer-item` | `icono iswc-icon` | rgb(136,136,136) / rgb(219,220,212) | 2.57 | olivino/claro |
| `iswc-transfer` | `icono iswc-icon` | rgb(136,136,136) / rgb(219,220,212) | 2.57 | olivino/claro |
| `iswc-unit-converter` | `icono iswc-icon` | rgb(136,136,136) / rgb(219,220,212) | 2.57 | olivino/claro |
| `iswc-mega-menu` | `a` | rgb(96,143,190) / rgb(250,252,254) | 2.67 | delfin/claro |
| `iswd-gantt` | `svg tspan.` | rgb(0,0,0) / rgb(53,56,212) | 2.67 | olivino/claro |
| `iswc-login` | `p` | rgb(102,112,133) / rgb(225,234,243) | 2.73 | delfin/claro |
| `iswc-export-bar` | `iswc-button.boton` | rgb(136,136,136) / rgb(232,233,229) | 2.91 | olivino/claro |
| `iswc-report-filters` | `iswc-button.limpiar` | rgb(136,136,136) / rgb(232,233,229) | 2.91 | olivino/claro |
| `iswc-pin-input` | `placeholder input.cell` | rgb(117,117,117) / rgb(225,234,243) | 2.94 | delfin/claro |
| `iswd-diagram-lightbox` | `span.pill` | rgb(100,109,44) / rgb(229,232,213) | 2.94 | olivino/claro |
| `iswc-check-icon-button` | `span.demo-label` | rgb(255,255,255) / rgb(142,146,152) | 3.07 | delfin/claro+panda |
| `iswc-video-playlist` | `button` | rgb(100,109,44) / rgb(27,27,27) | 3.09 | olivino/claro |
| `iswc-video` | `button` | rgb(100,109,44) / rgb(27,27,27) | 3.09 | olivino/claro |
| `iswc-barcode` | `b.bc-out` | rgb(96,143,190) / rgb(245,249,253) | 3.22 | delfin/claro |
| `iswc-heatmap` | `svg text.cell-val` | rgb(255,255,255) / rgb(150,115,118) | 3.33 | olivino/claro |
| `iswc-maps` | `div.leaflet-control-attribution` | rgb(139,140,137) / rgb(253,254,249) | 3.34 | olivino/claro |
| `iswc-avatar` | `span.initials` | rgb(255,255,255) / rgb(96,143,190) | 3.4 | delfin/claro |
| `iswc-checkout-sheet` | `button.boton` | rgb(255,255,255) / rgb(96,143,190) | 3.4 | delfin/claro |
| `iswc-confirm-modal` | `span.tab__badge` | rgb(255,255,255) / rgb(96,143,190) | 3.4 | delfin/claro |
| `iswc-dropzone` | `button.go` | rgb(255,255,255) / rgb(96,143,190) | 3.4 | delfin/claro |
| `iswc-card` | `span.tab__badge` | rgb(255,255,255) / rgb(96,143,190) | 3.4 | delfin/claro |
| `iswc-dialog` | `span.tab__badge` | rgb(255,255,255) / rgb(96,143,190) | 3.4 | delfin/claro |
| `iswc-breadcrumb-item` | `span.tab__badge` | rgb(255,255,255) / rgb(96,143,190) | 3.4 | delfin/claro |
| `iswc-tab` | `span.tab__badge` | rgb(255,255,255) / rgb(96,143,190) | 3.4 | delfin/claro |
| `iswc-chart` | `svg text.slice-value` | rgb(255,255,255) / rgb(174,109,86) | 3.4 | olivino/claro |
| `iswc-pie-chart` | `svg text.slice-value` | rgb(255,255,255) / rgb(174,109,86) | 3.4 | olivino/claro |
| `iswc-app-shell` | `p.hint` | rgb(102,112,133) / rgb(16,22,29) | 3.66 | delfin/oscuro |
| `iswc-login-dropdown` | `p.hint` | rgb(102,112,133) / rgb(16,22,29) | 3.66 | delfin/oscuro |
| `iswd-venn-diagram` | `svg text.vn-region__value` | rgb(170,171,169) / rgb(32,82,81) | 3.78 | olivino/claro+panda-pagina |
| `iswc-option` | `placeholder input.input` | rgb(117,117,117) / rgb(225,234,243) | 3.79 | delfin/claro |
| `iswd-mindmap` | `svg tspan.` | rgb(255,255,255) / rgb(53,133,212) | 3.85 | olivino/claro |

Capturas de tres de ellos: [Gantt](gantt-antes.jpg), [secuencia](secuencia-antes.jpg) y [mapa mental](mapa-antes.jpg).
