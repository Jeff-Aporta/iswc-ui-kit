// @contexto INDICE.md · agents/skills/README.md
/**
 * kit-tags.ts — REGISTRO ÚNICO de tags de la LIB (plugin del kit iswc-base).
 *
 * Una LIB (plugin) no tiene shell propio: sus componentes se cargan desde otra app con
 * `iswcLoader.loadPlugin({ app, repo, sha, prefijo })` o importando su registrador
 * (`dist/cdn/<prefijo>Loader.min.mjs`). Todo lo demás se deriva de aquí:
 *
 *   KIT_TAGS   → tags `iswc-*` del kit que el plugin pide al loader (los padres de sus componentes).
 *   SHELL_CRITICO → los de KIT_TAGS del primer pintado: su cierre se precarga desde el HTML.
 *   APP_TAGS   → componentes transversales del plugin (los que no son de una vista concreta).
 *   VIEW_TAGS  → componentes de cada vista del plugin (vista → lista de tags).
 *   RUTAS      → tag → carpeta publicada (relativa a `dist/cdn/`, SIN extensión). El mapa es explícito
 *                porque un componente puede vivir en su propia carpeta de dominio
 *                (`js/components/<prefijo>/<dominio>/`): la ruta la decide quien mueve el dominio
 *                (`migrar-a-plugin`), no una fórmula.
 *
 * El registro se escribe UNA vez: un componente nuevo entra en `APP_TAGS` (o en su vista) y en `RUTAS`.
 */
export const KIT_TAGS = [
  'iswc-icon',
  'iswc-md-render',
] as const;

/**
 * Shell crítico: tags del kit que se ven en el primer pintado. El build lee su cierre de módulos en
 * `src/vendor/iswc-base/deps.json` (`tags[tag]`) y emite un `<link rel="modulepreload">` por ruta en cada HTML.
 */
export const SHELL_CRITICO = ['iswc-icon'] as const satisfies readonly (typeof KIT_TAGS)[number][];

export const PREFIJO = 'iswu';

/** Componentes transversales del plugin (los que no son de una vista concreta). */

export const APP_TAGS: readonly string[] = ['iswc-palette-adjust', 'iswc-angle-dial', 'iswc-color-range', 'iswc-button-group', 'iswc-batch-bar', 'iswc-split-button', 'iswc-button', 'iswc-check-icon-button', 'iswc-context-menu', 'iswc-copy-button', 'iswc-dropdown-item', 'iswc-dropdown', 'iswc-fab', 'iswc-opciones', 'iswc-share-button', 'iswc-speed-dial', 'iswc-code', 'iswc-badge', 'iswc-cdn-snippet', 'iswc-confirm-modal', 'iswc-empty-state', 'iswc-motion-toggle', 'iswc-node-card', 'iswc-palette-selector', 'iswc-popconfirm', 'iswc-prefs-clear', 'iswc-progress-ring', 'iswc-skeleton', 'iswc-spinner', 'iswc-status-pill', 'iswc-price', 'iswc-balance-bars', 'iswc-stream-bubble', 'iswc-tag', 'iswc-theme-toggle', 'iswc-toast-item', 'iswc-toast', 'iswc-tooltip', 'iswc-btn-ref', 'iswc-checkbox', 'iswc-color-picker', 'iswc-combobox', 'iswc-doc-editor', 'iswc-dropzone', 'iswc-duration-picker', 'iswc-file-input', 'iswc-full-calendar', 'iswc-inline-edit', 'iswc-input', 'iswc-masked-input', 'iswc-mention', 'iswc-money-input', 'iswc-tips-input', 'iswc-option', 'iswc-pin-input', 'iswc-radio-group', 'iswc-radio', 'iswc-rating', 'iswc-rte', 'iswc-select', 'iswc-signature', 'iswc-slider', 'iswc-switch', 'iswc-tenant-selector', 'iswc-textarea', 'iswc-time-range-dial', 'iswc-catalog-grid', 'iswc-cart', 'iswc-checkout-sheet', 'iswc-heading', 'iswc-app-shell', 'iswc-callout', 'iswc-card', 'iswc-flex-layout', 'iswc-floor-plan', 'iswc-table-chip', 'iswc-seat-panel', 'iswc-sticky-note', 'iswc-sticky-board', 'iswc-grid-layout', 'iswc-details', 'iswc-dialog', 'iswc-divider', 'iswc-doc-demo', 'iswc-dock', 'iswc-drawer', 'iswc-login-gate', 'iswc-login', 'iswc-main', 'iswc-page-header', 'iswc-preview-component', 'iswc-preview-controls', 'iswc-scrollspy', 'iswc-session-menu', 'iswc-split-panel', 'iswc-app-nav', 'iswc-breadcrumb-item', 'iswc-breadcrumb', 'iswc-carousel', 'iswc-mega-menu', 'iswc-list-query', 'iswc-pagination', 'iswc-scroller', 'iswc-adaptive-menu', 'iswc-stepper', 'iswc-tab-group', 'iswc-tree', 'iswc-tree-view', 'iswc-command-palette', 'iswc-json-dialog', 'iswc-semantic-search', 'iswc-window', 'iswc-opcion', 'iswc-speed-dial-action', 'iswc-date-input', 'iswc-date-range-input', 'iswc-time-input', 'iswc-dock-item', 'iswc-carousel-item', 'iswc-stepper-step', 'iswc-tab-panel', 'iswc-tab', 'iswc-tree-item', 'iswc-ai-tool', 'iswc-ai-chat-panel', 'iswc-avatar', 'iswc-barcode-scanner', 'iswc-barcode', 'iswc-figure', 'iswc-image-editor', 'iswc-media-assign', 'iswc-media-recorder', 'iswc-parallax-collage', 'iswc-person', 'iswc-qrcode', 'iswc-speech', 'iswc-theme-img', 'iswc-video-playlist', 'iswc-csv-edit', 'iswc-file-edit', 'iswc-file-explorer', 'iswc-file-view', 'iswc-txt-edit', 'iswc-pdf-viewer', 'iswc-discount-control', 'iswc-modifier-picker', 'iswc-ticket-preview', 'iswc-kds-board', 'iswc-split-bill', 'iswc-prep-checklist', 'iswc-delivery-board', 'iswc-ticket-item-row', 'iswc-courier-list', 'iswc-proof-of-delivery', 'iswc-delivery-zone-map', 'iswc-shift-prices', 'iswc-cash-count', 'iswc-cash-session', 'iswc-customer-profile', 'iswc-fiscal-document-view', 'iswc-segment-picker', 'iswc-fiscal-document-list', 'iswc-reservation-board', 'iswc-promotion-builder', 'iswc-reservation-form', 'iswc-branch-selector', 'iswc-coupon-list', 'iswc-integration-catalog', 'iswc-api-credentials', 'iswc-offline-indicator', 'iswc-sync-queue', 'iswc-order-void', 'iswc-shortcut-bar', 'iswc-shortcut-editor']/**
 * Tags que YA NO son componentes publicos: son el puente de los nombres viejos (el picker, el
 * editor por secciones y los calendarios). Cada uno sigue enrutando y conserva su ficha y su demo,
 * pero su implementacion vive en la pieza canonica (una sola): el alias no es un componente.
 *
 * La familia de ficheros (grupo 15 del plan del ecosistema) entra aqui el 12-dic-2026: ver y editar
 * ficheros tiene UNA puerta publica (`iswc-file-view` e `iswc-file-edit`) y las hojas por tipo de VISTA
 * (`iswc-txt-view`, `iswc-csv-view`, `iswc-docx-view`, `iswc-pptx-view`) son hojas INTERNAS del
 * despachador. Su tag sigue enrutando y conserva su ficha y su demo como puente minimo, con fecha: se
 * retiran del registro el 12-dic-2027. Las hojas de EDICION (`iswc-txt-edit`, `iswc-csv-edit`) no son de
 * este grupo: el plan deja `iswc-txt-edit` en el grupo 16 (el editor de texto es una sola pieza) y
 * `iswc-csv-edit` no lo reclama ningun grupo, asi que siguen siendo componentes publicos.
 *
 * La familia de la demo (grupo 21 del plan del ecosistema) entra aqui el 12-dic-2026: la demo de una
 * app tiene UNA pieza, el shell de documentacion (`iswc-doc-demo`), que es la unica entrada publica
 * de la familia. La caja de ejemplo (`iswc-demo`) deja de ser un componente: es el alias de la pieza
 * canonica (vive en su modulo), sigue enrutando y conserva su ficha y su demo como puente minimo,
 * con fecha: se retira del registro el 12-dic-2027.
 *
 * La familia del acceso (grupo 20 del plan del ecosistema) entra aqui el 12-dic-2026: la sesion en la
 * barra es UNA pieza (`iswc-session-menu`) con dos modos (`login` = el acceso, `session` = el menu de la
 * sesion activa). El tag viejo del acceso (`iswc-login-dropdown`) es su alias (el puente minimo, con
 * fecha: se retira del registro el 12-dic-2027).
 *
 * La familia del video (grupo 27 del plan del ecosistema) entra aqui el 12-dic-2026: el video es UNA
 * pieza, `iswc-video-playlist` (el reproductor con lista), que es la unica entrada publica de la
 * familia. El reproductor simple (`iswc-video`) deja de ser un componente publico: es el NUCLEO del
 * reproductor (el que pinta el chrome: play, progreso con buffer, volumen, velocidad, pantalla completa
 * y picture-in-picture) y lo usa la lista como clip. Su tag sigue enrutando y conserva su ficha y su
 * demo como puente minimo, con fecha: se retira del registro el 12-dic-2027.
 *
 * La paginacion (grupo 18 del plan del ecosistema) entra aqui el 12-dic-2026: la paginacion es UNA
 * pieza (`iswc-pagination`) con tres modos (`numbers`, `range` y `prev-next`), asi que `iswc-pager`
 * es su alias (la misma pieza con el modo `prev-next` ya fijado). Su tag sigue enrutando y conserva
 * su ficha y su demo como puente minimo, con fecha: se retira del registro el 12-dic-2027.
 */
export const TAGS_ALIAS: readonly string[] = ['iswc-demo', 'iswc-loading', 'iswc-md-editor', 'iswc-date-picker', 'iswc-date-range-picker', 'iswc-month-calendar', 'iswc-year-calendar', 'iswc-date-field', 'iswc-date-time-field', 'iswc-date-time-input', 'iswc-time-clock', 'iswc-digital-clock', 'iswc-time-field', 'iswc-csv-view', 'iswc-docx-view', 'iswc-pptx-view', 'iswc-txt-view', 'iswc-block-layout', 'iswc-login-dropdown', 'iswc-video', 'iswc-progress-bar', 'iswc-pager'];

/** Componentes por vista del plugin. */
export const VIEW_TAGS: Record<string, readonly string[]> = {
  estudio: ['iswm-estudio-medios'],
};

export type AppTag = string;
export type Vista = string;

/**
 * Rutas publicadas de los tags propios (relativas a `dist/cdn/`, sin extensión): `js/components/<prefijo>/…`
 * para todos, también los de vista (los componentes de una vista ya no viven en `view/`: la vista es
 * solo su página). Lo escribe `migrar-a-plugin`.
 */
export const RUTAS: Record<string, string> = {
  'iswc-button-group': 'js/components/iswu/actions/button-group',
  'iswc-button': 'js/components/iswu/actions/button',
  'iswc-check-icon-button': 'js/components/iswu/actions/check-icon-button',
  'iswc-context-menu': 'js/components/iswu/actions/context-menu',
  'iswc-copy-button': 'js/components/iswu/actions/copy-button',
  'iswc-dropdown-item': 'js/components/iswu/actions/dropdown-item',
  'iswc-dropdown': 'js/components/iswu/actions/dropdown',
  'iswc-fab': 'js/components/iswu/actions/fab',
  'iswc-opcion': 'js/components/iswu/actions/opciones',
  'iswc-opciones': 'js/components/iswu/actions/opciones',
  'iswc-split-button': 'js/components/iswu/actions/split-button',
  'iswc-share-button': 'js/components/iswu/actions/share-button',
  'iswc-speed-dial-action': 'js/components/iswu/actions/speed-dial',
  'iswc-speed-dial': 'js/components/iswu/actions/speed-dial',
  'iswc-code': 'js/components/iswu/code/code',
  'iswc-badge': 'js/components/iswu/feedback/badge',
  'iswc-cdn-snippet': 'js/components/iswu/feedback/cdn-snippet',
  'iswc-confirm-modal': 'js/components/iswu/feedback/confirm-modal',
  'iswc-empty-state': 'js/components/iswu/feedback/empty-state',
  'iswc-loading': 'js/components/iswu/feedback/spinner',
  'iswc-motion-toggle': 'js/components/iswu/feedback/motion-toggle',
  'iswc-node-card': 'js/components/iswu/feedback/node-card',
  'iswc-palette-adjust': 'js/components/iswu/feedback/palette-adjust',
  'iswc-palette-selector': 'js/components/iswu/feedback/palette-selector',
  'iswc-popconfirm': 'js/components/iswu/feedback/popconfirm',
  'iswc-prefs-clear': 'js/components/iswu/feedback/prefs-clear',
  'iswc-progress-bar': 'js/components/iswu/feedback/progress-ring',
  'iswc-progress-ring': 'js/components/iswu/feedback/progress-ring',
  'iswc-skeleton': 'js/components/iswu/feedback/skeleton',
  'iswc-spinner': 'js/components/iswu/feedback/spinner',
  'iswc-status-pill': 'js/components/iswu/feedback/status-pill',
  'iswc-price': 'js/components/iswu/feedback/price',
  'iswc-balance-bars': 'js/components/iswu/feedback/balance-bars',
  'iswc-stream-bubble': 'js/components/iswu/feedback/stream-bubble',
  'iswc-tag': 'js/components/iswu/feedback/tag',
  'iswc-theme-toggle': 'js/components/iswu/feedback/theme-toggle',
  'iswc-toast-item': 'js/components/iswu/feedback/toast-item',
  'iswc-toast': 'js/components/iswu/feedback/toast',
  'iswc-tooltip': 'js/components/iswu/feedback/tooltip',
  'iswc-btn-ref': 'js/components/iswu/forms/btn-ref',
  'iswc-checkbox': 'js/components/iswu/forms/checkbox',
  'iswc-color-picker': 'js/components/iswu/forms/color-picker',
  'iswc-combobox': 'js/components/iswu/forms/combobox',
  'iswc-date-field': 'js/components/iswu/forms/date-field',
  'iswc-date-time-field': 'js/components/iswu/forms/date-field',
  'iswc-date-input': 'js/components/iswu/forms/date-input',
  'iswc-date-time-input': 'js/components/iswu/forms/date-input',
  'iswc-date-picker': 'js/components/iswu/forms/date-picker',
  'iswc-date-range-input': 'js/components/iswu/forms/date-range-input',
  'iswc-date-range-picker': 'js/components/iswu/forms/date-range-picker',
  'iswc-digital-clock': 'js/components/iswu/forms/time-clock',
  'iswc-doc-editor': 'js/components/iswu/forms/doc-editor',
  'iswc-md-editor': 'js/components/iswu/forms/doc-editor',
  'iswc-dropzone': 'js/components/iswu/forms/dropzone',
  'iswc-angle-dial': 'js/components/iswu/forms/angle-dial',
  'iswc-color-range': 'js/components/iswu/forms/color-range',
  'iswc-duration-picker': 'js/components/iswu/forms/duration-picker',
  'iswc-file-input': 'js/components/iswu/forms/file-input',
  'iswc-full-calendar': 'js/components/iswu/forms/full-calendar',
  'iswc-inline-edit': 'js/components/iswu/forms/inline-edit',
  'iswc-input': 'js/components/iswu/forms/input',
  'iswc-masked-input': 'js/components/iswu/forms/masked-input',
  'iswc-mention': 'js/components/iswu/forms/mention',
  'iswc-money-input': 'js/components/iswu/forms/money-input',
  'iswc-api-credentials': 'js/components/iswu/forms/api-credentials',
  'iswc-discount-control': 'js/components/iswu/forms/discount-control',
  'iswc-tips-input': 'js/components/iswu/forms/tips-input',
  'iswc-modifier-picker': 'js/components/iswu/forms/modifier-picker',
  'iswc-ticket-preview': 'js/components/iswu/ticket/ticket-preview',
  'iswc-month-calendar': 'js/components/iswu/forms/month-calendar',
  'iswc-option': 'js/components/iswu/forms/option',
  'iswc-pin-input': 'js/components/iswu/forms/pin-input',
  'iswc-radio-group': 'js/components/iswu/forms/radio-group',
  'iswc-radio': 'js/components/iswu/forms/radio',
  'iswc-rating': 'js/components/iswu/forms/rating',
  'iswc-rte': 'js/components/iswu/forms/rte',
  'iswc-select': 'js/components/iswu/forms/select',
  'iswc-signature': 'js/components/iswu/forms/signature',
  'iswc-slider': 'js/components/iswu/forms/slider',
  'iswc-switch': 'js/components/iswu/forms/switch',
  'iswc-tenant-selector': 'js/components/iswu/forms/tenant-selector',
  'iswc-textarea': 'js/components/iswu/forms/textarea',
  'iswc-time-clock': 'js/components/iswu/forms/time-clock',
  'iswc-time-range-dial': 'js/components/iswu/forms/time-range-dial',
  'iswc-catalog-grid': 'js/components/iswu/catalog/catalog-grid',
  'iswc-cart': 'js/components/iswu/cart/cart',
  'iswc-checkout-sheet': 'js/components/iswu/checkout/checkout-sheet',
  'iswc-split-bill': 'js/components/iswu/checkout/split-bill',
  'iswc-time-field': 'js/components/iswu/forms/time-field',
  'iswc-time-input': 'js/components/iswu/forms/time-input',
  'iswc-year-calendar': 'js/components/iswu/forms/year-calendar',
  'iswc-app-shell': 'js/components/iswu/layout/app-shell',
  'iswc-block-layout': 'js/components/iswu/layout/flex-layout',
  'iswc-callout': 'js/components/iswu/layout/callout',
  'iswc-card': 'js/components/iswu/layout/card',
  'iswc-demo': 'js/components/iswu/layout/doc-demo',
  'iswc-details': 'js/components/iswu/layout/details',
  'iswc-dialog': 'js/components/iswu/layout/dialog',
  'iswc-divider': 'js/components/iswu/layout/divider',
  'iswc-doc-demo': 'js/components/iswu/layout/doc-demo',
  'iswc-dock-item': 'js/components/iswu/layout/dock',
  'iswc-dock': 'js/components/iswu/layout/dock',
  'iswc-drawer': 'js/components/iswu/layout/drawer',
  'iswc-flex-layout': 'js/components/iswu/layout/flex-layout',
  'iswc-floor-plan': 'js/components/iswu/layout/floor-plan',
  'iswc-table-chip': 'js/components/iswu/layout/table-chip',

  'iswc-kds-board': 'js/components/iswu/kds/kds-board',
  'iswc-ticket-item-row': 'js/components/iswu/kds/ticket-item-row',
  'iswc-delivery-board': 'js/components/iswu/delivery/delivery-board',
  'iswc-courier-list': 'js/components/iswu/delivery/courier-list',
  'iswc-proof-of-delivery': 'js/components/iswu/delivery/proof-of-delivery',
  'iswc-delivery-zone-map': 'js/components/iswu/delivery/delivery-zone-map',
  'iswc-shift-prices': 'js/components/iswu/cash/shift-prices',
  'iswc-cash-count': 'js/components/iswu/cash/cash-count',
  'iswc-cash-session': 'js/components/iswu/cash/cash-session',
  'iswc-customer-profile': 'js/components/iswu/crm/customer-profile',
  'iswc-reservation-board': 'js/components/iswu/reservas/reservation-board',
  'iswc-branch-selector': 'js/components/iswu/locales/branch-selector',
  'iswc-fiscal-document-view': 'js/components/iswu/fiscal/fiscal-document-view',
  'iswc-segment-picker': 'js/components/iswu/crm/segment-picker',
  'iswc-fiscal-document-list': 'js/components/iswu/fiscal/fiscal-document-list',
  'iswc-promotion-builder': 'js/components/iswu/crm/promotion-builder',
  'iswc-reservation-form': 'js/components/iswu/reservas/reservation-form',
  'iswc-coupon-list': 'js/components/iswu/crm/coupon-list',
  'iswc-integration-catalog': 'js/components/iswu/integraciones/integration-catalog',
  'iswc-offline-indicator': 'js/components/iswu/offline/offline-indicator',
  'iswc-order-void': 'js/components/iswu/ventas/order-void',

  'iswc-seat-panel': 'js/components/iswu/layout/seat-panel',
  'iswc-sticky-note': 'js/components/iswu/layout/sticky-note',
  'iswc-sticky-board': 'js/components/iswu/layout/sticky-board',
  'iswc-prep-checklist': 'js/components/iswu/kds/prep-checklist',
  'iswc-grid-layout': 'js/components/iswu/layout/grid-layout',
  'iswc-heading': 'js/components/iswu/layout/heading',
  'iswc-login-dropdown': 'js/components/iswu/layout/session-menu',
  'iswc-login-gate': 'js/components/iswu/layout/login-gate',
  'iswc-login': 'js/components/iswu/layout/login',
  'iswc-main': 'js/components/iswu/layout/main',
  'iswc-page-header': 'js/components/iswu/layout/page-header',
  'iswc-preview-component': 'js/components/iswu/layout/preview-component',
  'iswc-preview-controls': 'js/components/iswu/layout/preview-controls',
  'iswc-scrollspy': 'js/components/iswu/layout/scrollspy',
  'iswc-session-menu': 'js/components/iswu/layout/session-menu',
  'iswc-split-panel': 'js/components/iswu/layout/split-panel',
  'iswc-app-nav': 'js/components/iswu/navigation/app-nav',
  'iswc-breadcrumb-item': 'js/components/iswu/navigation/breadcrumb-item',
  'iswc-breadcrumb': 'js/components/iswu/navigation/breadcrumb',
  'iswc-carousel-item': 'js/components/iswu/navigation/carousel',
  'iswc-carousel': 'js/components/iswu/navigation/carousel',
  'iswc-mega-menu': 'js/components/iswu/navigation/mega-menu',
  // La paginacion es UNA pieza: el alias `iswc-pager` apunta al modulo canonico (su modo `prev-next`).
  'iswc-pager': 'js/components/iswu/navigation/pagination',
  'iswc-list-query': 'js/components/iswu/navigation/list-query',
  'iswc-pagination': 'js/components/iswu/navigation/pagination',
  'iswc-scroller': 'js/components/iswu/navigation/scroller',
  'iswc-adaptive-menu': 'js/components/iswu/navigation/adaptive-menu',
  'iswc-stepper-step': 'js/components/iswu/navigation/stepper',
  'iswc-stepper': 'js/components/iswu/navigation/stepper',
  'iswc-tab-group': 'js/components/iswu/navigation/tab-group',
  'iswc-shortcut-bar': 'js/components/iswu/navigation/shortcut-bar',
  'iswc-shortcut-editor': 'js/components/iswu/navigation/shortcut-editor',
  'iswc-tab-panel': 'js/components/iswu/navigation/tab-group',
  'iswc-tab': 'js/components/iswu/navigation/tab-group',
  'iswc-tree-item': 'js/components/iswu/navigation/tree',
  'iswc-tree-view': 'js/components/iswu/navigation/tree-view',
  'iswc-tree': 'js/components/iswu/navigation/tree',
  'iswc-command-palette': 'js/components/iswu/overlays/command-palette',
  'iswc-json-dialog': 'js/components/iswu/overlays/json-dialog',
  'iswc-semantic-search': 'js/components/iswu/overlays/semantic-search',
  'iswc-window': 'js/components/iswu/overlays/window',
  'iswc-ai-tool': 'js/components/iswm/media/ai-tool',
  'iswc-ai-chat-panel': 'js/components/iswm/media/ai-chat-panel',
  'iswc-avatar': 'js/components/iswm/media/avatar',
  'iswc-barcode-scanner': 'js/components/iswm/media/barcode-scanner',
  'iswc-barcode': 'js/components/iswm/media/barcode',
  'iswc-figure': 'js/components/iswm/media/figure',
  'iswc-image-editor': 'js/components/iswm/media/image-editor',
  'iswc-media-assign': 'js/components/iswm/media/media-assign',
  'iswc-media-recorder': 'js/components/iswm/media/media-recorder',
  'iswc-parallax-collage': 'js/components/iswm/media/parallax-collage',
  'iswc-person': 'js/components/iswm/media/person',
  'iswc-qrcode': 'js/components/iswm/media/qrcode',
  'iswc-speech': 'js/components/iswm/media/speech',
  'iswc-theme-img': 'js/components/iswm/media/theme-img',
  'iswc-video-playlist': 'js/components/iswm/media/video-playlist',
  'iswc-video': 'js/components/iswm/media/video',
  // La familia de ficheros: las dos puertas (publicas) y las hojas internas del despachador.
  // Las hojas siguen con ruta publicada porque el despachador las carga bajo demanda con `import()`
  // dinamico: su modulo tiene que existir en `dist/cdn/` para que la puerta lo pida por URL.
  'iswc-csv-edit': 'js/components/iswm/files/csv-edit',
  'iswc-csv-view': 'js/components/iswm/files/csv-view',
  'iswc-docx-view': 'js/components/iswm/files/docx-view',
  'iswc-file-edit': 'js/components/iswm/files/file-edit',
  'iswc-file-explorer': 'js/components/iswm/files/file-explorer',
  'iswc-file-view': 'js/components/iswm/files/file-view',
  'iswc-pptx-view': 'js/components/iswm/files/pptx-view',
  'iswc-txt-edit': 'js/components/iswm/files/txt-edit',
  'iswc-txt-view': 'js/components/iswm/files/txt-view',
  'iswc-pdf-viewer': 'js/components/iswm/overlays/pdf-viewer',
  // Componentes de las vistas: viven en su dominio, como los transversales (los módulos nuevos
  // de `src/js/components/<prefijo>/<dominio>/`; la vista ya no define componentes en `view/`).
  'iswm-estudio-medios': 'js/components/iswm/estudio/iswm-estudio-medios',
  'iswc-sync-queue': 'js/components/iswu/sincronizacion/sync-queue',
  'iswc-batch-bar': 'js/components/iswu/actions/batch-bar',
};

/** Carpeta publicada (relativa a `dist/cdn/`) de un componente propio; `null` si no es del plugin. */
export function rutaComponente(tag: string): string | null {
  if (RUTAS[tag]) return RUTAS[tag]!;
  return null;
}

/** tag → ruta del módulo relativa a `dist/cdn/` (sin extensión: el build la pone). */
export function mapaRutas(): Record<string, string> {
  const mapa: Record<string, string> = {};
  for (const [tag, ruta] of Object.entries(RUTAS)) mapa[tag] = ruta;
  return mapa;
}

/** Tags que el plugin pide al arrancar (transversales + todas las vistas). */
export const tagsArranque = (): string[] => [...APP_TAGS, ...Object.values(VIEW_TAGS).flat()];
