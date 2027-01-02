# AGENTS.md — iswc-ui-kit (Kit de interfaz ISWC)

> Consolida iswc-ui + iswc-medios + iswc-views (los AGENTS/README originales: `docs/absorbidos/`).

Punto de entrada para cualquier agente. LIB (plugin) de web components sobre el kit **iswc-base**, creada con
`create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc.

> Una LIB no tiene shell propio: se consume desde otra app (`iswcLoader.loadPlugin` o importando su registrador
> `dist/cdn/<prefijo>Loader.min.mjs`). Sus componentes se declaran en `src/js/kit-tags.ts` (`APP_TAGS` + `RUTAS`).

> **Diseño:** todo cambio visual cumple los lineamientos canónicos del kit: [agents/specs/diseno.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/main/agents/specs/diseno.md) (color solo derivado de la paleta, texto por superficie con `bg2font`, Panda, `prefers-reduced-motion`, `ratio` en imágenes, paletas como plugin, 375 px y OG).
> **Letra y fondos:** quien pinta un fondo del tema lleva `@include superficie(<fondo>)` o `papel`, también si lo pinta con un nombre propio (`--x: var(--iswc-bg)`); un color propio se escribe con `tinta($color)` y se usa de fondo con `@include relleno($color)`. Lo vigilan `W-SUP-01` (hojas) y `W-CTX-14` (las vistas de `view/`, medidas en el navegador).

- **HTML sin comentarios y con JS/CSS inline mínimo** (regla del autor, 22-dic-2026): ningún HTML fuente lleva `<!-- -->`, ni `/* */` en su `<style>`, ni comentarios en su `<script>`; la documentación va en .md o en comentarios del .ts/.scss. Las anclas del build son elementos (`<template data-iswc="…">`), no comentarios; única excepción: `<!-- iswc:precarga:inicio|fin -->`, que lee el construirApp del pin del kit hasta repinear a un kit con `<template data-iswc>`. La lógica o el estilo de peso (más de ~15 líneas) vive en un componente del kit o en su hoja y el HTML queda declarativo. Lo vigila `html-sin-comentarios.test.ts`.

<!-- INICIO ÍNDICE GENERADO POR migrar-agents.mjs -->
<!-- catalogo-ecosistema:inicio -->
## Catálogo del ecosistema: reutilizar por plugin, nunca redefinir

Antes de crear **cualquier** componente, búscalo en el catálogo de TODO el ecosistema:
[references/ecosistema.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/references/ecosistema.md). Trae el núcleo `iswc-*`, los plugins del kit (ui-kit, data-kit con los
diagramas `iswd-*`, docs-kit) y los componentes de cada app que publica `dist/cdn/plugin.json` (`av-*`, `crm-*`,
`m2-*`, `coco-*`, `cola-*`…). De cada tag da el repo, el prefijo, el SHA fijado, un resumen, la ficha `.md` y el bloque de carga.

1. **Si ya existe, se reutiliza por el sistema de plugins, con su SHA fijado**: el bloque
   `<script type="application/json" data-iswc-plugin>{usuario, repo, sha, tipo}</script>` o `iswcLoader.cargarPlugin(...)`.
   Nunca se copia su código ni se crea un equivalente con otro prefijo (no se crea un `ame-link`, porque ya existe `av-link`).
2. **Si no cubre el caso nuevo, se adapta en SU repo**: se vuelve genérico y transversal, se publica y las demás apps lo
   consumen por plugin.
3. **Crear, cambiar o borrar un componente obliga a actualizar el catálogo.** Lo hace solo el push: `avisar-vps.yml` →
   `dsh-gh-pull` en el VPS → `agents/scripts/vigilante-plugins.ts` del kit sube el pin al HEAD, actualiza el registro
   (`agents/scripts/plugins.json`) y regenera el catálogo. Una app nueva con `plugin.json` entra sola en su primer push.
   A mano, en el kit: `deno task pin-update` y luego `deno task catalogo:ecosistema` (`deno task sync:pins` también lo regenera).
4. El guardián `agents/tests/gobernanza/catalogo-ecosistema.test.ts` del kit falla si un tag publicado falta en el catálogo
   o si este trae un SHA viejo. Esta app publica su `plugin.json`: sus tags tienen que estar en el catálogo.
<!-- catalogo-ecosistema:fin -->

## Runbooks

- [README](agents/runbooks/README.md) — Los runbooks (el CÓMO)
- [componente-nuevo-en-la-lib](agents/runbooks/componente-nuevo-en-la-lib.md) — Crear un componente NUEVO en una LIB del kit ISWC (iswc-ui-kit): los cuatro archivos, el registro en la LIB, la pagina de prueba con el motor de DER, la e2e y el dist. Usar cuando el plan de crafting pida un componente que aun no existe (Ola 1 del plan de crafting, inventario de administerlo-eats) o cuando haya que añadir un componente a la LIB sin duplicar lo que ya hay.
- [consolidar-componentes](agents/runbooks/consolidar-componentes.md) — Consolidar un grupo de componentes redundantes de una LIB ISWC en UNA entrada publica (una sola implementacion) y dejar los nombres viejos como alias (puente). Usar cuando el plan del ecosistema pida "una entrada" para una funcion (elegir fecha, elegir hora, una tabla, un boton), o cuando haya tags duplicados que comparten motor.
- [paletas-del-plugin-en-el-consumidor](agents/runbooks/paletas-del-plugin-en-el-consumidor.md) — Cuándo: un plugin publica sus paletas y el consumidor por CDN tiene que verlas en su selector.
- [red-directa-en-los-gates](agents/runbooks/red-directa-en-los-gates.md) — Cuándo: un gate se cae con «unsuccessful tunnel» porque el proxy del nodo no llega al CDN ni a GitHub.

## Especificaciones

- [FOUNDATION](agents/specs/FOUNDATION.md) — Prompt guía para lanzar agentes HOW «ciegos» que reconstruyan `src/` y `view/` SOLO a partir de
- [README](agents/specs/README.md) — Normativo**: `FOUNDATION.md`, `W2H.md` y `foundation/`.
- [W2H](agents/specs/W2H.md) — Pasos que sigue el agente que cambia Interfaz ISWC para dejar `agents/specs/foundation/` al día, con foco en
- [especificar-what](agents/specs/especificar-what.md) — Cómo se escriben specs y pruebas en una app ISWC (estándar común). Úsala antes de escribir o cambiar una spec, una prueba o un comportamiento observable.
- [10-plataforma](agents/specs/foundation/10-plataforma.md) — Alcance: qué es Interfaz ISWC, cómo arranca la página, las tareas de Deno, el build a `dist/cdn/` y los
- [20-componentes-y-vistas](agents/specs/foundation/20-componentes-y-vistas.md) — Alcance: cómo se define un componente `iswu-*`, cómo se registra, cómo se define una vista
- [30-galeria-y-estilos](agents/specs/foundation/30-galeria-y-estilos.md) — Alcance: la galería (la SPA de la demo) y los estilos propios de la LIB. Fuera: el comportamiento de cada
- [70-pruebas-gate-y-sync](agents/specs/foundation/70-pruebas-gate-y-sync.md) — Alcance: el sistema común de pruebas del kit, la batería `test:all` y el sync al entregable.
- [80-vista-estudio](agents/specs/foundation/80-vista-estudio.md) — Alcance: la vista propia de la LIB `iswc-medios`: qué se ve en ella, qué datos usa y qué no hace.
- [README](agents/specs/foundation/README.md) — Desde estas specs se reconstruye la app (`../FOUNDATION.md`); se mantienen con
- [_BRIEF](agents/specs/foundation/_BRIEF.md) — Objetivo: specs AUTOSUFICIENTES. Si `src/` y `view/` se borran, agentes HOW «ciegos» deben poder
- [README](agents/specs/iswc/README.md) — Copias sembradas por `create-iswc-app` desde el kit (`iswc-base/agents/skills/iswc-foundation`). Son el
- [actualizar-pin](agents/specs/iswc/actualizar-pin.md) — Subir el kit iswc-base a otro SHA en una app ISWC (pin congelado + vendor + gate). Úsala para alinear la app con la última versión del kit, periódicamente.
- [demo-componente](agents/specs/iswc/demo-componente.md) — Escribir el playground .json (iswc-preview/v1) y registrar un componente en la galería de la app. Úsala al crear un componente o al cambiar su API pública.
- [PROMPT](agents/specs/iswc/kit/PROMPT.md) — ISWC (Instrucciones para LLM)
- [SKILL](agents/specs/iswc/kit/SKILL.md) — Obliga a reusar el kit iswc-* (Jeff-Aporta/is-webcomponents) al fundar o extender apps de web components sin framework. Usar cuando hay CDN loader.min.mjs / is-base / palettes, tags iswc-button iswc-dialog iswc-data-grid iswc-chart iswc-icon, APIs IswcUi / md-hydrate / response-cache, apps tipo frontend-webcomponents / tk-*, migraciones desde React/MUI/Svelte, o cuando se pueda reinventar UI del catálogo.
- [catalog](agents/specs/iswc/kit/catalog.md) — Fuente viva: regenerar con `node agents/scripts/sondas/sync-skill-catalog.mjs`.
- [reference](agents/specs/iswc/kit/reference.md) — Intención → componente is-
- [build](agents/specs/iswc/kit/tools/build.md) — /iswc-base:build
- [local](agents/specs/iswc/kit/tools/local.md) — /iswc-base:local
- [migrate](agents/specs/iswc/kit/tools/migrate.md) — /iswc-base:migrate
- [runtime](agents/specs/iswc/kit/tools/runtime.md) — /iswc-base:runtime — APIs sin custom element
- [nueva-vista](agents/specs/iswc/nueva-vista.md) — Crear una vista view/<v>/ en una app ISWC (página aislada en view/, componentes en src/js/components/, playground en view/demo/). Úsala cuando nace un dominio nuevo de la app.
- [nuevo-componente](agents/specs/iswc/nuevo-componente.md) — Crear un componente iswu-* en una app iswc. Úsala cada vez que nace una pieza visible nueva o se migra una existente al estándar.
- [auditoria-optimizacion](agents/specs/optimizacion/auditoria-optimizacion.md) — Inventario de los mecanismos de carga y de render que define el kit iswc-base, auditoría plugin por plugin (iswc-ui-kit, iswc-data-kit, iswc-docs-kit), lo aplicado en el ui-kit, las propuestas al kit y las mediciones.

## Herramientas y scripts

- [informe](agents/evidencias/contraste-contexto/informe.md) — Auditoría de contraste por componente, antes y después.
- [README](agents/evidencias/paletas/README.md) — Hoja de contacto del catálogo de paletas en claro y en oscuro.
- [README](agents/scripts/README.md) — Los scripts (las herramientas)
- [thumbs](agents/scripts/rendimiento/thumbs.md) — Script de build transversal.

## Subproyectos

- [010-Que-es](docs/010-Que-es.md) — Qué es iswc-ui-kit
- [README](docs/README.md) — iswc-ui-kit · Documentación
- [AGENTS](docs/absorbidos/iswc-medios/AGENTS.md) — Punto de entrada para cualquier agente. LIB (plugin) de web components sobre el kit **iswc-base**, creada con
- [README](docs/absorbidos/iswc-medios/README.md) — Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib`
- [010-Que-es](docs/absorbidos/iswc-medios/docs/010-General/010-Que-es.md) — Qué es iswc-medios
- [README](docs/absorbidos/iswc-medios/docs/README.md) — iswc-medios · Documentación
- [AGENTS](docs/absorbidos/iswc-views/AGENTS.md) — Punto de entrada para cualquier agente. LIB (plugin) de web components sobre el kit **iswc-base**, creada con
- [README](docs/absorbidos/iswc-views/README.md) — Repo de **vistas** (paneles front) construidas SOLO con componentes ISWC y servidas por CDN con SHA pineado.
- [iswm-estudio-medios](src/js/components/iswm/estudio/iswm-estudio-medios.md) — El shell de la vista «estudio»: los componentes de medios del plugin, juntos en una página.
- [README](src/js/components/iswm/files/README.md) — Archivos: ver y editar ficheros de texto, CSV, DOCX, PPTX y PDF.
- [csv-edit](src/js/components/iswm/files/csv-edit.md) — tag: iswc-csv-edit
- [csv-view](src/js/components/iswm/files/csv-view.md) — tag: iswc-csv-view
- [docx-view](src/js/components/iswm/files/docx-view.md) — tag: iswc-docx-view
- [file-edit](src/js/components/iswm/files/file-edit.md) — tag: iswc-file-edit
- [file-explorer](src/js/components/iswm/files/file-explorer.md) — tag: iswc-file-explorer
- [file-view](src/js/components/iswm/files/file-view.md) — tag: iswc-file-view
- [pptx-view](src/js/components/iswm/files/pptx-view.md) — tag: iswc-pptx-view
- [txt-edit](src/js/components/iswm/files/txt-edit.md) — tag: iswc-txt-edit
- [txt-view](src/js/components/iswm/files/txt-view.md) — tag: iswc-txt-view
- [README](src/js/components/iswm/media/README.md) — Multimedia: iconos, imagenes, video, audio y codigos.
- [ai-chat-panel](src/js/components/iswm/media/ai-chat-panel.md) — tag: iswc-ai-chat-panel
- [ai-tool](src/js/components/iswm/media/ai-tool.md) — tag: iswc-ai-tool
- [avatar](src/js/components/iswm/media/avatar.md) — tag: iswc-avatar
- [barcode-scanner](src/js/components/iswm/media/barcode-scanner.md) — tag: iswc-barcode-scanner
- [barcode](src/js/components/iswm/media/barcode.md) — tag: iswc-barcode
- [figure](src/js/components/iswm/media/figure.md) — tag: iswc-figure
- [image-editor](src/js/components/iswm/media/image-editor.md) — tag: iswc-image-editor
- [media-assign](src/js/components/iswm/media/media-assign.md) — tag: iswc-media-assign
- [media-recorder](src/js/components/iswm/media/media-recorder.md) — tag: iswc-media-recorder
- [parallax-collage](src/js/components/iswm/media/parallax-collage.md) — tag: iswc-parallax-collage
- [person](src/js/components/iswm/media/person.md) — tag: iswc-person
- [qrcode](src/js/components/iswm/media/qrcode.md) — tag: iswc-qrcode
- [speech](src/js/components/iswm/media/speech.md) — tag: iswc-speech
- [theme-img](src/js/components/iswm/media/theme-img.md) — tag: iswc-theme-img
- [video-playlist](src/js/components/iswm/media/video-playlist.md) — tag: iswc-video-playlist
- [video](src/js/components/iswm/media/video.md) — tag: iswc-video
- [README](src/js/components/iswm/overlays/README.md) — Superposiciones: ventanas, paleta de comandos, visor JSON y busqueda.
- [pdf-viewer](src/js/components/iswm/overlays/pdf-viewer.md) — tag: iswc-pdf-viewer
- [README](src/js/components/iswu/actions/README.md) — Botones y acciones: lo que el usuario pulsa para que pase algo.
- [button-group](src/js/components/iswu/actions/button-group.md) — tag: iswc-button-group
- [button](src/js/components/iswu/actions/button.md) — tag: iswc-button
- [check-icon-button](src/js/components/iswu/actions/check-icon-button.md) — tag: iswc-check-icon-button
- [context-menu](src/js/components/iswu/actions/context-menu.md) — tag: iswc-context-menu
- [copy-button](src/js/components/iswu/actions/copy-button.md) — tag: iswc-copy-button
- [dropdown-item](src/js/components/iswu/actions/dropdown-item.md) — tag: iswc-dropdown-item
- [dropdown](src/js/components/iswu/actions/dropdown.md) — tag: iswc-dropdown
- [fab](src/js/components/iswu/actions/fab.md) — tag: iswc-fab
- [opcion](src/js/components/iswu/actions/opcion.md) — tag: iswc-opcion
- [opciones](src/js/components/iswu/actions/opciones.md) — tag: iswc-opciones
- [split-button](src/js/components/iswu/actions/split-button.md) — tag: iswc-split-button
- [share-button](src/js/components/iswu/actions/share-button.md) — tag: iswc-share-button
- [speed-dial-action](src/js/components/iswu/actions/speed-dial-action.md) — tag: iswc-speed-dial-action
- [speed-dial](src/js/components/iswu/actions/speed-dial.md) — tag: iswc-speed-dial
- [README](src/js/components/iswu/cart/README.md) — Carrito: las lineas del pedido, sus cantidades, la nota por item y los totales (subtotal, descuento y total).
- [cart](src/js/components/iswu/cart/cart.md) — tag: iswc-cart
- [README](src/js/components/iswu/cash/README.md) — Caja y turnos: el turno y la caja (apertura, arqueo, cierre X y cierre Z), el conteo de efectivo por denominación (la diferencia con lo esperado y el cierre con
- [cash-count](src/js/components/iswu/cash/cash-count.md) — tag: iswc-cash-count
- [cash-session](src/js/components/iswu/cash/cash-session.md) — tag: iswc-cash-session
- [shift-prices](src/js/components/iswu/cash/shift-prices.md) — tag: iswc-shift-prices
- [README](src/js/components/iswu/catalog/README.md) — Catalogo: la grilla de productos (precio, disponibilidad, filtro por texto y la marca del agotado).
- [catalog-grid](src/js/components/iswu/catalog/catalog-grid.md) — tag: iswc-catalog-grid
- [README](src/js/components/iswu/checkout/README.md) — Cobro: la hoja de cobro (la forma de pago, el descuento, la propina y el resumen) y la división de la cuenta.
- [checkout-sheet](src/js/components/iswu/checkout/checkout-sheet.md) — tag: iswc-checkout-sheet
- [split-bill](src/js/components/iswu/checkout/split-bill.md) — tag: iswc-split-bill
- [README](src/js/components/iswu/code/README.md) — Codigo: resaltado de sintaxis y vista de un archivo de codigo.
- [code](src/js/components/iswu/code/code.md) — tag: iswc-code
- [README](src/js/components/iswu/crm/README.md) — Clientes y fidelización: la ficha del cliente (sus datos, el historial de compra, los canjes y el valor acumulado), el selector de audiencia (grupo, segmento o
- [coupon-list](src/js/components/iswu/crm/coupon-list.md) — tag: iswc-coupon-list
- [customer-profile](src/js/components/iswu/crm/customer-profile.md) — tag: iswc-customer-profile
- [promotion-builder](src/js/components/iswu/crm/promotion-builder.md) — tag: iswc-promotion-builder
- [segment-picker](src/js/components/iswu/crm/segment-picker.md) — tag: iswc-segment-picker
- [README](src/js/components/iswu/delivery/README.md) — Delivery: la bandeja de pedidos por estado (recibido, en preparación, en camino y entregado), con el canal de cada pedido y la aceptación automática.
- [courier-list](src/js/components/iswu/delivery/courier-list.md) — tag: iswc-courier-list
- [delivery-board](src/js/components/iswu/delivery/delivery-board.md) — tag: iswc-delivery-board
- [delivery-zone-map](src/js/components/iswu/delivery/delivery-zone-map.md) — tag: iswc-delivery-zone-map
- [proof-of-delivery](src/js/components/iswu/delivery/proof-of-delivery.md) — tag: iswc-proof-of-delivery
- [README](src/js/components/iswu/feedback/README.md) — Respuesta: avisos, estados vacios, progreso y confirmaciones.
- [badge](src/js/components/iswu/feedback/badge.md) — tag: iswc-badge
- [cdn-snippet](src/js/components/iswu/feedback/cdn-snippet.md) — tag: iswc-cdn-snippet
- [confirm-modal](src/js/components/iswu/feedback/confirm-modal.md) — tag: iswc-confirm-modal
- [empty-state](src/js/components/iswu/feedback/empty-state.md) — tag: iswc-empty-state
- [loading](src/js/components/iswu/feedback/loading.md) — tag: iswc-loading
- [palette-adjust](src/js/components/iswu/feedback/palette-adjust.md) — tag: iswc-palette-adjust
- [palette-selector](src/js/components/iswu/feedback/palette-selector.md) — tag: iswc-palette-selector
- [popconfirm](src/js/components/iswu/feedback/popconfirm.md) — tag: iswc-popconfirm
- [prefs-clear](src/js/components/iswu/feedback/prefs-clear.md) — tag: iswc-prefs-clear
- [progress-bar](src/js/components/iswu/feedback/progress-bar.md) — tag: iswc-progress-bar
- [progress-ring](src/js/components/iswu/feedback/progress-ring.md) — tag: iswc-progress-ring
- [skeleton](src/js/components/iswu/feedback/skeleton.md) — tag: iswc-skeleton
- [spinner](src/js/components/iswu/feedback/spinner.md) — tag: iswc-spinner
- [status-pill](src/js/components/iswu/feedback/status-pill.md) — tag: iswc-status-pill
- [price](src/js/components/iswu/feedback/price.md) — tag: iswc-price
- [balance-bars](src/js/components/iswu/feedback/balance-bars.md) — tag: iswc-balance-bars
- [motion-toggle](src/js/components/iswu/feedback/motion-toggle.md) — tag: iswc-motion-toggle
- [node-card](src/js/components/iswu/feedback/node-card.md) — tag: iswc-node-card
- [stream-bubble](src/js/components/iswu/feedback/stream-bubble.md) — tag: iswc-stream-bubble
- [tag](src/js/components/iswu/feedback/tag.md) — tag: iswc-tag
- [theme-toggle](src/js/components/iswu/feedback/theme-toggle.md) — tag: iswc-theme-toggle
- [toast-item](src/js/components/iswu/feedback/toast-item.md) — tag: iswc-toast-item
- [toast](src/js/components/iswu/feedback/toast.md) — tag: iswc-toast
- [tooltip](src/js/components/iswu/feedback/tooltip.md) — tag: iswc-tooltip
- [README](src/js/components/iswu/fiscal/README.md) — Facturacion electronica: el documento fiscal (el QR, el folio, el CUFE y los datos del emisor) y su historial.
- [fiscal-document-list](src/js/components/iswu/fiscal/fiscal-document-list.md) — tag: iswc-fiscal-document-list
- [fiscal-document-view](src/js/components/iswu/fiscal/fiscal-document-view.md) — tag: iswc-fiscal-document-view
- [README](src/js/components/iswu/forms/README.md) — Formularios: campos, selectores, fechas, mascaras y subida de archivos.
- [angle-dial](src/js/components/iswu/forms/angle-dial.md) — tag: iswc-angle-dial
- [api-credentials](src/js/components/iswu/forms/api-credentials.md) — tag: iswc-api-credentials
- [btn-ref](src/js/components/iswu/forms/btn-ref.md) — tag: iswc-btn-ref
- [checkbox](src/js/components/iswu/forms/checkbox.md) — tag: iswc-checkbox
- [color-picker](src/js/components/iswu/forms/color-picker.md) — tag: iswc-color-picker
- [color-range](src/js/components/iswu/forms/color-range.md) — tag: iswc-color-range
- [combobox](src/js/components/iswu/forms/combobox.md) — tag: iswc-combobox
- [date-field](src/js/components/iswu/forms/date-field.md) — tag: iswc-date-field
- [date-input](src/js/components/iswu/forms/date-input.md) — tag: iswc-date-input
- [date-picker](src/js/components/iswu/forms/date-picker.md) — tag: iswc-date-picker
- [date-range-input](src/js/components/iswu/forms/date-range-input.md) — tag: iswc-date-range-input
- [date-range-picker](src/js/components/iswu/forms/date-range-picker.md) — tag: iswc-date-range-picker
- [date-time-field](src/js/components/iswu/forms/date-time-field.md) — tag: iswc-date-time-field
- [date-time-input](src/js/components/iswu/forms/date-time-input.md) — tag: iswc-date-time-input
- [digital-clock](src/js/components/iswu/forms/digital-clock.md) — tag: iswc-digital-clock
- [discount-control](src/js/components/iswu/forms/discount-control.md) — tag: iswc-discount-control
- [doc-editor](src/js/components/iswu/forms/doc-editor.md) — tag: iswc-doc-editor
- [dropzone](src/js/components/iswu/forms/dropzone.md) — tag: iswc-dropzone
- [duration-picker](src/js/components/iswu/forms/duration-picker.md) — tag: iswc-duration-picker
- [file-input](src/js/components/iswu/forms/file-input.md) — tag: iswc-file-input
- [full-calendar](src/js/components/iswu/forms/full-calendar.md) — tag: iswc-full-calendar
- [inline-edit](src/js/components/iswu/forms/inline-edit.md) — tag: iswc-inline-edit
- [input](src/js/components/iswu/forms/input.md) — tag: iswc-input
- [masked-input](src/js/components/iswu/forms/masked-input.md) — tag: iswc-masked-input
- [md-editor](src/js/components/iswu/forms/md-editor.md) — tag: iswc-md-editor
- [mention](src/js/components/iswu/forms/mention.md) — tag: iswc-mention
- [modifier-picker](src/js/components/iswu/forms/modifier-picker.md) — tag: iswc-modifier-picker
- [money-input](src/js/components/iswu/forms/money-input.md) — tag: iswc-money-input
- [month-calendar](src/js/components/iswu/forms/month-calendar.md) — tag: iswc-month-calendar
- [option](src/js/components/iswu/forms/option.md) — tag: iswc-option
- [pin-input](src/js/components/iswu/forms/pin-input.md) — tag: iswc-pin-input
- [radio-group](src/js/components/iswu/forms/radio-group.md) — tag: iswc-radio-group
- [radio](src/js/components/iswu/forms/radio.md) — tag: iswc-radio
- [rating](src/js/components/iswu/forms/rating.md) — tag: iswc-rating
- [rte](src/js/components/iswu/forms/rte.md) — tag: iswc-rte
- [select](src/js/components/iswu/forms/select.md) — tag: iswc-select
- [signature](src/js/components/iswu/forms/signature.md) — tag: iswc-signature
- [slider](src/js/components/iswu/forms/slider.md) — tag: iswc-slider
- [switch](src/js/components/iswu/forms/switch.md) — tag: iswc-switch
- [tenant-selector](src/js/components/iswu/forms/tenant-selector.md) — tag: iswc-tenant-selector
- [textarea](src/js/components/iswu/forms/textarea.md) — tag: iswc-textarea
- [time-clock](src/js/components/iswu/forms/time-clock.md) — tag: iswc-time-clock
- [time-field](src/js/components/iswu/forms/time-field.md) — tag: iswc-time-field
- [time-input](src/js/components/iswu/forms/time-input.md) — tag: iswc-time-input
- [time-range-dial](src/js/components/iswu/forms/time-range-dial.md) — Selector de una FRANJA (inicio → fin) sobre un disco de 0 a 24 h: 0 arriba, sentido horario, coordenadas polares.
- [tips-input](src/js/components/iswu/forms/tips-input.md) — tag: iswc-tips-input
- [year-calendar](src/js/components/iswu/forms/year-calendar.md) — tag: iswc-year-calendar
- [README](src/js/components/iswu/integraciones/README.md) — Integraciones: el catálogo de las plataformas con las que el negocio conversa (el filtro por país, por categoría y por estado, y la ficha de cada una).
- [integration-catalog](src/js/components/iswu/integraciones/integration-catalog.md) — tag: iswc-integration-catalog
- [README](src/js/components/iswu/kds/README.md) — Cocina: el tablero de las comandas por estación (el cronómetro, la alerta de retraso, el timbre y el «listo»).
- [kds-board](src/js/components/iswu/kds/kds-board.md) — tag: iswc-kds-board
- [prep-checklist](src/js/components/iswu/kds/prep-checklist.md) — tag: iswc-prep-checklist
- [ticket-item-row](src/js/components/iswu/kds/ticket-item-row.md) — tag: iswc-ticket-item-row
- [README](src/js/components/iswu/layout/README.md) — Diseno: dialogos, drawers, tarjetas, app-shell y.Documentacion.
- [app-shell](src/js/components/iswu/layout/app-shell.md) — tag: iswc-app-shell
- [block-layout](src/js/components/iswu/layout/block-layout.md) — tag: iswc-block-layout
- [callout](src/js/components/iswu/layout/callout.md) — tag: iswc-callout
- [card](src/js/components/iswu/layout/card.md) — tag: iswc-card
- [demo](src/js/components/iswu/layout/demo.md) — tag: iswc-demo
- [details](src/js/components/iswu/layout/details.md) — tag: iswc-details
- [dialog](src/js/components/iswu/layout/dialog.md) — tag: iswc-dialog
- [divider](src/js/components/iswu/layout/divider.md) — tag: iswc-divider
- [doc-demo](src/js/components/iswu/layout/doc-demo.md) — tag: iswc-doc-demo
- [dock-item](src/js/components/iswu/layout/dock-item.md) — tag: iswc-dock-item
- [dock](src/js/components/iswu/layout/dock.md) — tag: iswc-dock
- [drawer](src/js/components/iswu/layout/drawer.md) — tag: iswc-drawer
- [flex-layout](src/js/components/iswu/layout/flex-layout.md) — tag: iswc-flex-layout
- [floor-plan](src/js/components/iswu/layout/floor-plan.md) — tag: iswc-floor-plan
- [grid-layout](src/js/components/iswu/layout/grid-layout.md) — tag: iswc-grid-layout
- [heading](src/js/components/iswu/layout/heading.md) — tag: iswc-heading
- [login-dropdown](src/js/components/iswu/layout/login-dropdown.md) — tag: iswc-login-dropdown
- [login-gate](src/js/components/iswu/layout/login-gate.md) — tag: iswc-login-gate
- [login](src/js/components/iswu/layout/login.md) — tag: iswc-login
- [main](src/js/components/iswu/layout/main.md) — tag: iswc-main
- [page-header](src/js/components/iswu/layout/page-header.md) — tag: iswc-page-header
- [preview-component](src/js/components/iswu/layout/preview-component.md) — tag: iswc-preview-component
- [preview-controls](src/js/components/iswu/layout/preview-controls.md) — tag: iswc-preview-controls
- [scrollspy](src/js/components/iswu/layout/scrollspy.md) — tag: iswc-scrollspy
- [seat-panel](src/js/components/iswu/layout/seat-panel.md) — tag: iswc-seat-panel
- [session-menu](src/js/components/iswu/layout/session-menu.md) — tag: iswc-session-menu
- [split-panel](src/js/components/iswu/layout/split-panel.md) — tag: iswc-split-panel
- [sticky-board](src/js/components/iswu/layout/sticky-board.md) — tag: iswc-sticky-board
- [sticky-note](src/js/components/iswu/layout/sticky-note.md) — tag: iswc-sticky-note
- [table-chip](src/js/components/iswu/layout/table-chip.md) — tag: iswc-table-chip
- [README](src/js/components/iswu/locales/README.md) — Multi-local: la cadena, sus zonas y sus locales (el selector de local con su jerarquía y el aviso del alcance de los datos).
- [branch-selector](src/js/components/iswu/locales/branch-selector.md) — tag: iswc-branch-selector
- [README](src/js/components/iswu/navigation/README.md) — Navegacion: menus, migas, pestañas, paginacion y arboles.
- [adaptive-menu](src/js/components/iswu/navigation/adaptive-menu.md) — tag: iswc-adaptive-menu
- [app-nav](src/js/components/iswu/navigation/app-nav.md) — tag: iswc-app-nav
- [breadcrumb-item](src/js/components/iswu/navigation/breadcrumb-item.md) — tag: iswc-breadcrumb-item
- [breadcrumb](src/js/components/iswu/navigation/breadcrumb.md) — tag: iswc-breadcrumb
- [carousel-item](src/js/components/iswu/navigation/carousel-item.md) — tag: iswc-carousel-item
- [carousel](src/js/components/iswu/navigation/carousel.md) — tag: iswc-carousel
- [mega-menu](src/js/components/iswu/navigation/mega-menu.md) — tag: iswc-mega-menu
- [pager](src/js/components/iswu/navigation/pager.md) — tag: iswc-pager
- [list-query](src/js/components/iswu/navigation/list-query.md) — tag: iswc-list-query
- [pagination](src/js/components/iswu/navigation/pagination.md) — tag: iswc-pagination
- [scroller](src/js/components/iswu/navigation/scroller.md) — tag: iswc-scroller
- [stepper-step](src/js/components/iswu/navigation/stepper-step.md) — tag: iswc-stepper-step
- [stepper](src/js/components/iswu/navigation/stepper.md) — tag: iswc-stepper
- [shortcut-bar](src/js/components/iswu/navigation/shortcut-bar.md) — tag: iswc-shortcut-bar
- [shortcut-editor](src/js/components/iswu/navigation/shortcut-editor.md) — tag: iswc-shortcut-editor
- [tab-group](src/js/components/iswu/navigation/tab-group.md) — tag: iswc-tab-group
- [tab-panel](src/js/components/iswu/navigation/tab-panel.md) — tag: iswc-tab-panel
- [tab](src/js/components/iswu/navigation/tab.md) — tag: iswc-tab
- [tree-item](src/js/components/iswu/navigation/tree-item.md) — tag: iswc-tree-item
- [tree-view](src/js/components/iswu/navigation/tree-view.md) — tag: iswc-tree-view
- [tree](src/js/components/iswu/navigation/tree.md) — tag: iswc-tree
- [README](src/js/components/iswu/offline/README.md) — Conexión: el estado de la red de la app y el aviso del riesgo de perder información.
- [offline-indicator](src/js/components/iswu/offline/offline-indicator.md) — tag: iswc-offline-indicator
- [README](src/js/components/iswu/overlays/README.md) — Superposiciones: ventanas, paleta de comandos, visor JSON y busqueda.
- [command-palette](src/js/components/iswu/overlays/command-palette.md) — tag: iswc-command-palette
- [json-dialog](src/js/components/iswu/overlays/json-dialog.md) — tag: iswc-json-dialog
- [semantic-search](src/js/components/iswu/overlays/semantic-search.md) — tag: iswc-semantic-search
- [window](src/js/components/iswu/overlays/window.md) — tag: iswc-window
- [README](src/js/components/iswu/reservas/README.md) — Reservas: la agenda del día (las reservas, su estado, el filtro y la ficha de la elegida) y el formulario del alta y la edición.
- [reservation-board](src/js/components/iswu/reservas/reservation-board.md) — tag: iswc-reservation-board
- [reservation-form](src/js/components/iswu/reservas/reservation-form.md) — tag: iswc-reservation-form
- [README](src/js/components/iswu/sincronizacion/README.md) — Sincronizacion: la cola de lo pendiente de enviar (el orden de salida y el reintento de lo que fallo).
- [sync-queue](src/js/components/iswu/sincronizacion/sync-queue.md) — tag: iswc-sync-queue
- [README](src/js/components/iswu/ticket/README.md) — Ticket: la vista imprimible de la comanda o de la precuenta (los ítems, las notas y los totales).
- [ticket-preview](src/js/components/iswu/ticket/ticket-preview.md) — tag: iswc-ticket-preview
- [README](src/js/components/iswu/ventas/README.md) — La venta: las órdenes, sus pagos y lo que se puede hacer con una orden ya cobrada.
- [order-void](src/js/components/iswu/ventas/order-void.md) — tag: iswc-order-void
- [bundle](src/js/rendimiento/bundle.md) — Módulo transversal de rendimiento sin dependencias externas.
- [carga-diferida](src/js/rendimiento/carga-diferida.md) — Módulo transversal de rendimiento sin dependencias.
- [imagen-perezosa](src/js/rendimiento/imagen-perezosa.md) — Módulo transversal de rendimiento sin dependencias.
- [README](view/estudio/README.md) — Vista autocontenida de la LIB: la página que junta los componentes de medios del plugin para
- [README](view/desplegables-esquinas/README.md) — Vista autocontenida que comprueba que los desplegables no se salen de la pantalla en las cuatro esquinas.

## Documentación

- [README](README.md) — Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib`
<!-- FIN ÍNDICE GENERADO POR migrar-agents.mjs -->

<!-- INICIO-INDEX-DOCS -->

## Documentos (índice)

> Los `.md` de la espina documental del repo (raíz, `docs/`, `agents/`, `specs/`, `runbooks/`),
> con lo que sirve cada uno. Los huérfanos los comprueba el verificador de estructura.

### Raíz

| Documento | Para qué sirve |
|---|---|
| [README.md](README.md) | Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc. |

### `docs/` (documentación)

| Documento | Para qué sirve |
|---|---|
| [docs/README.md](docs/README.md) | Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc. |
| [docs/010-General/010-Que-es.md](docs/010-Que-es.md) | Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc. |

### `agents/` (material de los agentes)

| Documento | Para qué sirve |
|---|---|
| [agents/runbooks/README.md](agents/runbooks/README.md) | Los **runbooks** describen el CÓMO: los encargos repetibles ya resueltos, con pasos numerados, verificación por paso y qué hacer si falla. |
| [agents/runbooks/consolidar-componentes.md](agents/runbooks/consolidar-componentes.md) | Consolidar un grupo de componentes redundantes en UNA entrada pública (una sola implementación) y dejar los nombres viejos como alias (puente). |
| [agents/scripts/README.md](agents/scripts/README.md) | Los **scripts** son las herramientas: escaneos, verificadores y pins. Con `--ayuda`, salida JSON y códigos 0/1/2. |
| [agents/specs/FOUNDATION.md](agents/specs/FOUNDATION.md) | 1. **Fuente única**: `agents/specs/foundation/*.md`. El estándar de cómo se escriben: [`especificar-what.md`](agents/specs/especificar-what.md). 2. **Prioridad**: `[W-*]` primero; `[HW-*]` como guía con liberta… |
| [agents/specs/README.md](agents/specs/README.md) | **Normativo**: [`FOUNDATION.md`](agents/specs/FOUNDATION.md), [`W2H.md`](agents/specs/W2H.md) y [`foundation/`](agents/specs/foundation/README.md). Si algo en otra parte contradice a `foundation/`, gana `foundation/`. |
| [agents/specs/W2H.md](agents/specs/W2H.md) | Antes de cerrar cualquier cambio observable: lo que el usuario ve o puede hacer, un estado, un mensaje, un componente o vista nuevos (o su API pública: tag, atributos, props, eventos), una llamada… |
| [agents/specs/especificar-what.md](agents/specs/especificar-what.md) | Copia sembrada por `create-iswc-app` desde el kit (`iswc-base/agents/skills/iswc-foundation`). Todas las apps ISWC especifican y prueban igual, para que cualquier agente, en cualquier sesión, siga… |
| [agents/specs/foundation/10-plataforma.md](agents/specs/foundation/10-plataforma.md) | Interfaz ISWC es una aplicación estática (HTML + módulos ES servidos tal cual, sin framework) construida con el kit iswc-base (`iswc-*`) y componentes propios `iswu-*`. |
| [agents/specs/foundation/20-componentes-y-vistas.md](agents/specs/foundation/20-componentes-y-vistas.md) | La app es una única página hecha de piezas con nombre propio (`<iswu-…>`) sobre el kit iswc-base. Cada pieza muestra una parte concreta, recibe datos (atributos o `props`) y avisa hacia arriba con… |
| [agents/specs/foundation/30-galeria-y-estilos.md](agents/specs/foundation/30-galeria-y-estilos.md) | La galería de una LIB (plugin) es su demo: una ficha por componente (`iswc-preview/v1`), el catálogo en la barra lateral y el estado en la URL (`?s=`). La LIB no reimplementa la galería: usa la del… |
| [agents/specs/foundation/70-pruebas-gate-y-sync.md](agents/specs/foundation/70-pruebas-gate-y-sync.md) | Ningún cambio llega al entregable sin la batería COMPLETA en verde. Las pruebas son la especificación ejecutable: si `src/` y `view/` se reconstruyen, el catálogo de la sección 6 dice qué debe segu… |
| [agents/specs/foundation/README.md](agents/specs/foundation/README.md) | Desde estas specs se reconstruye la app ([`../FOUNDATION.md`](agents/specs/FOUNDATION.md)); se mantienen con [`../W2H.md`](agents/specs/W2H.md). Prioridad: WHAT > HOW WEAK > HOW STRONG. Reglas de redacción: [`_BRIEF.m… |
| [agents/specs/foundation/_BRIEF.md](agents/specs/foundation/_BRIEF.md) | Objetivo: specs AUTOSUFICIENTES. Si `src/` y `view/` se borran, agentes HOW «ciegos» deben poder reconstruir la app SOLO con estas specs (con patrones nuevos si quieren), cumpliendo todo lo exigido… |
| [agents/specs/iswc/README.md](agents/specs/iswc/README.md) | Copias sembradas por `create-iswc-app` desde el kit (`iswc-base/agents/skills/iswc-foundation`). Son el estándar común de TODAS las apps ISWC: si una regla cambia, cambia en el kit y se vuelve a se… |
| [agents/specs/iswc/actualizar-pin.md](agents/specs/iswc/actualizar-pin.md) | Los pines son **fijos**: un único SHA de 40 hex ya publicado, igual en todo HTML/TS. Nunca `@main`, `@latest`, SHA corto, GitHub Pages ni ramas en raw. El kit no escribe en la app: la app se actual… |
| [agents/specs/iswc/demo-componente.md](agents/specs/iswc/demo-componente.md) | La galería (`view/demo/index.html`) es la **compartida del kit** (el shell `<iswc-doc-demo>` + la galería del kit): la app no pinta nav, ni layout, ni playground. Solo aporta su catálogo (`view/demo/ma… |
| [agents/specs/iswc/nueva-vista.md](agents/specs/iswc/nueva-vista.md) | Referencia viva: `view/hola/`. Cada vista es un mini-proyecto autocontenido. |
| [agents/specs/iswc/nuevo-componente.md](agents/specs/iswc/nuevo-componente.md) | Referencia viva: `<iswu-hola>` (`view/hola/components/`). Copia su forma. |
| [agents/specs/iswc/kit/PROMPT.md](agents/specs/iswc/kit/PROMPT.md) | title: ISWC (Instrucciones para LLM) tags: [iswc-base, skills] aliases: [PROMPT, prompt] |
| [agents/specs/iswc/kit/SKILL.md](agents/specs/iswc/kit/SKILL.md) | name: iswc-base description: Obliga a reusar el kit iswc-* (Jeff-Aporta/is-webcomponents) al fundar o extender apps de web components sin framework. Usar cuando hay CDN loader.min.mjs / is-base / p… |
| [agents/specs/iswc/kit/catalog.md](agents/specs/iswc/kit/catalog.md) | Fuente viva: regenerar con `node scripts/sondas/sync-skill-catalog.mjs`. Skill general: [SKILL.md](agents/specs/iswc/kit/SKILL.md) · Runtime sin tag: [tools/runtime.md](agents/specs/iswc/kit/tools/runtime.md). |
| [agents/specs/iswc/kit/reference.md](agents/specs/iswc/kit/reference.md) | title: Intención → componente is- tags: [iswc-base, skills] aliases: [reference] |
| [agents/specs/iswc/kit/tools/build.md](agents/specs/iswc/kit/tools/build.md) | title: /iswc-base:build tags: [iswc-base, skills] aliases: [build] |
| [agents/specs/iswc/kit/tools/local.md](agents/specs/iswc/kit/tools/local.md) | title: /iswc-base:local tags: [iswc-base, skills] aliases: [local] |
| [agents/specs/iswc/kit/tools/migrate.md](agents/specs/iswc/kit/tools/migrate.md) | title: /iswc-base:migrate tags: [iswc-base, skills] aliases: [migrate] |
| [agents/specs/iswc/kit/tools/runtime.md](agents/specs/iswc/kit/tools/runtime.md) | title: /iswc-base:runtime — APIs sin custom element tags: [iswc-base, skills] aliases: [runtime] |

<!-- FIN-INDEX-DOCS -->
