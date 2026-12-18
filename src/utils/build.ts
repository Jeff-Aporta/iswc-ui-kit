// @contexto INDICE.md · agents/skills/README.md
/**
 * build.ts — `deno task build` (después de `build:scss`): el conversor del kit `construirApp`, al MISMO SHA que el pin
 * (`deno task pin` mueve esta URL con el resto). `src/js/**` → `dist/cdn/*.min.mjs` con splitting, `boot.ts`
 * en IIFE, `?v=`, `deps.json`, registrador `iswuLoader.min.mjs` y el manifiesto de plugin `plugin.json`
 * (contrato `iswc-plugin/v1` de `iswcLoader.loadPlugin`). Las páginas (`view/`, el playground incluido) solo se reescriben.
 * Guía: skills/iswc-foundation/references/02-deno-y-build.md del kit.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { stop } from 'esbuild';
import { construirApp, vigilarApp } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/build/construir-app.ts';
import { lookupHash, withAssetHash } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/build/asset-url.ts';
import { hashPorRuta } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/build/hash.ts';
import { APP_TAGS, mapRoutes, PREFIJO, ROUTES, SHELL_CRITICO, TAGS_ALIAS, tagsStartup, VIEW_TAGS } from '../js/kit-tags.ts';
import { SOURCES } from './sources.ts';

// La ruta publicada de un tag (en `ROUTES`) no lleva extensión: aquí se pasa a su fuente `.ts`.
const fuente = (rel: string) => `${rel.startsWith('js/') ? `src/${rel}` : rel}.ts`;
// La fuente de un tag: la agrupada por dominio (`SOURCES`) o la de siempre (la ruta publicada).
const fuenteDe = (tag: string, rel: string) => fuente(SOURCES[tag] ?? rel);
// El módulo que el HTML importa al arrancar (`import('./dist/cdn/js/kit-tags.min.mjs')`).
const MODULE_STARTUP = 'src/js/kit-tags.ts';
// La vista «estudio» (absorbida de iswc-medios): los tags del kit que usa y los del plugin que pinta.
const VIEW_KIT = ['iswc-icon'];
const VIEW_APP = ['iswm-estudio-medios', 'iswc-card', 'iswc-tag', 'iswc-figure', 'iswc-person', 'iswc-qrcode'];
// Registradores de los plugins absorbidos (iswc-medios → iswm, iswc-views → iswv): alias del loader único.
const ALIAS_LOADERS = ['iswmLoader', 'iswvLoader'];
// El motor de DER para el navegador (IndexedDB con `localStorage` como respaldo), por CDN con el SHA pinado.
const URL_DER_BROWSER = 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/DER@7f340386ca8403af57b48c5a9724cfc3f61a5b4f/src/02-controllers/navegador/navegador.js';
const raiz = join(import.meta.dirname!, '..', '..');
const version = (JSON.parse(Deno.readTextFileSync(join(raiz, 'deno.json'))) as { version?: string }).version ?? '0.1.0';

// El pie de las páginas: la paleta y el modo. Son los componentes del kit (nada propio) y el build
// lo inyecta IGUAL en todas las páginas (`view/**`, el playground `view/demo/**` incluido): una sola implementación.
const FOOTER_TAGS = ['iswc-palette-selector', 'iswc-theme-toggle'];
// Las marcas del bloque inyectado (con el comentario entero: el build las sustituye exactas).
const BRAND_FOOTER_STYLE = '<!-- iswc:pie:estilo:inicio -->';
const BRAND_FOOTER_STYLE_END = '<!-- iswc:pie:estilo:fin -->';
const BRAND_FOOTER = '<!-- iswc:pie:inicio -->';
const BRAND_FOOTER_END = '<!-- iswc:pie:fin -->';

const opts = {
  raiz,
  prefijo: PREFIJO,
  planos: ['src/js/boot.ts'],
  tags: Object.fromEntries(Object.entries(mapRoutes()).map(([t, r]) => [t, fuenteDe(t, r)])),
  html: [
    // La demo del plugin es `view/demo/` (el playground): el shell compartido del kit (iswc-doc-demo + montarGaleria).
    { archivo: 'view/demo/index.html', kit: [...SHELL_CRITICO], app: [...tagsStartup(), MODULE_STARTUP] },
    // La vista «estudio» (su página aislada) y su página de demo (la vista en el playground).
    { archivo: 'view/estudio/index.html', kit: VIEW_KIT, app: [...VIEW_APP, MODULE_STARTUP] },
    { archivo: 'view/demo/estudio/index.html', kit: VIEW_KIT, app: [...VIEW_APP, MODULE_STARTUP] },
    // La página de prueba del árbol (el orden con arrastre y su guardado en la base de datos del navegador).
    { archivo: 'view/tree/index.html', kit: VIEW_KIT, app: [MODULE_STARTUP] },
    // La página de prueba del QR (el QR de cada mesa o caja, con su enlace y su caducidad).
    { archivo: 'view/qrcode/index.html', kit: VIEW_KIT, app: [MODULE_STARTUP] },
    // La página de prueba del calendario (la ficha de la reserva y la «R» de mesa reservada).
    { archivo: 'view/full-calendar/index.html', kit: VIEW_KIT, app: ['iswc-button', MODULE_STARTUP] },
    // La página de prueba de `iswc-tree-view` (la mesa se mueve de sector y conserva su estado).
    { archivo: 'view/tree-view/index.html', kit: VIEW_KIT, app: ['iswc-tree-view', MODULE_STARTUP] },
    // La página de prueba del selector de cliente (la jerarquía de locales y el alcance de datos).
    { archivo: 'view/tenant-selector/index.html', kit: VIEW_KIT, app: [MODULE_STARTUP] },
    // La página de prueba de la IA (el botón de IA abre el panel de conversación con el gráfico de la respuesta).
    { archivo: 'view/ai-tool/index.html', kit: VIEW_KIT, app: ['iswc-button', 'iswc-input', MODULE_STARTUP] },
    // La página de prueba del panel de IA (la pregunta en lenguaje natural, la respuesta con su dato y su gráfico).
    { archivo: 'view/ai-chat-panel/index.html', kit: VIEW_KIT, app: ['iswc-ai-chat-panel', 'iswc-button', 'iswc-input', MODULE_STARTUP] },
    // La página de prueba de la asignación de imágenes (la galería, la vista previa y la jerarquía).
    { archivo: 'view/media-assign/index.html', kit: VIEW_KIT, app: [MODULE_STARTUP] },
    // La página de prueba del campo de importe (moneda, decimales y el valor normalizado).
    { archivo: 'view/money-input/index.html', kit: VIEW_KIT, app: ['iswc-money-input', MODULE_STARTUP] },
    // La página de prueba del select (la opción marcada con el realce, el panel y el icono en medio del texto).
    { archivo: 'view/select/index.html', kit: VIEW_KIT, app: ['iswc-select', MODULE_STARTUP] },
    // La página de prueba de los paneles flotantes (un panel pegado a cada borde de la ventana).
    { archivo: 'view/panels-viewport/index.html', kit: VIEW_KIT, app: ['iswc-select', MODULE_STARTUP] },
    // La página de prueba de la credencial (enmascarada, copiada y guardada en la base de datos del navegador).
    { archivo: 'view/api-credentials/index.html', kit: VIEW_KIT, app: ['iswc-api-credentials', MODULE_STARTUP] },
    // La página de prueba del plano del salón (las mesas arrastrables, su estado y el filtro por sector).
    { archivo: 'view/floor-plan/index.html', kit: VIEW_KIT, app: ['iswc-floor-plan', MODULE_STARTUP] },
    // La página de prueba de la pastilla de mesa (el número, la capacidad, el sector, el estado y la «R»).
    { archivo: 'view/table-chip/index.html', kit: VIEW_KIT, app: ['iswc-table-chip', MODULE_STARTUP] },
    // La página de prueba del panel de mesa (abrir, cerrar, garzón y la cuenta de cada comensal).
    { archivo: 'view/seat-panel/index.html', kit: VIEW_KIT, app: ['iswc-seat-panel', 'iswc-table-chip', MODULE_STARTUP] },
    // La página de prueba de la grilla del catálogo (productos, precio, disponibilidad y el filtro por texto).
    { archivo: 'view/catalog-grid/index.html', kit: VIEW_KIT, app: ['iswc-catalog-grid', MODULE_STARTUP] },
    // La página de prueba del control de descuentos (la lista, el descuento aplicado y el total).
    { archivo: 'view/discount-control/index.html', kit: VIEW_KIT, app: ['iswc-discount-control', MODULE_STARTUP] },
    // La página de prueba del carrito (las líneas, la cantidad, la nota por ítem y los totales).
    { archivo: 'view/cart/index.html', kit: VIEW_KIT, app: ['iswc-cart', MODULE_STARTUP] },
    // La página de prueba de la propina (porcentaje o monto, con la sugerencia y el cálculo sobre el consumo).
    { archivo: 'view/tips-input/index.html', kit: VIEW_KIT, app: ['iswc-tips-input', MODULE_STARTUP] },
    // La página de prueba de la hoja de cribro (la forma de pago, el descuento, la propina y el resumen).
    { archivo: 'view/checkout-sheet/index.html', kit: VIEW_KIT, app: ['iswc-checkout-sheet', 'iswc-money-input', 'iswc-tips-input', MODULE_STARTUP] },
    // La página de prueba de los extras (el mínimo y el máximo, la nota por ítem y el precio que suma al producto).
    { archivo: 'view/modifier-picker/index.html', kit: VIEW_KIT, app: ['iswc-modifier-picker', MODULE_STARTUP] },
    // La página de prueba del ticket (la comanda o la precuenta: los ítems, las notas y los totales).
    { archivo: 'view/ticket-preview/index.html', kit: VIEW_KIT, app: ['iswc-ticket-preview', MODULE_STARTUP] },
    // La página de prueba del tablero de la cocina (las columnas por estación, el cronómetro y el «listo»).
    { archivo: 'view/kds-board/index.html', kit: VIEW_KIT, app: ['iswc-kds-board', MODULE_STARTUP] },
    // La página de prueba de la línea de comanda (el plato, la cantidad, la nota en rojo y el estado).
    { archivo: 'view/ticket-item-row/index.html', kit: VIEW_KIT, app: ['iswc-ticket-item-row', MODULE_STARTUP] },
    // La página de prueba de la bandeja de delivery (las columnas por estado, el canal y la aceptación automática).
    { archivo: 'view/delivery-board/index.html', kit: VIEW_KIT, app: ['iswc-delivery-board', MODULE_STARTUP] },
    // La página de prueba de la lista de repartidores (el estado, la carga asignada y el último punto).
    { archivo: 'view/courier-list/index.html', kit: VIEW_KIT, app: ['iswc-courier-list', MODULE_STARTUP] },
    // La página de prueba de la prueba de entrega (el código de cuatro dígitos, la foto y el cierre).
    { archivo: 'view/proof-of-delivery/index.html', kit: VIEW_KIT, app: ['iswc-proof-of-delivery', 'iswc-pin-input', 'iswc-file-input', MODULE_STARTUP] },
    // La página de prueba del mapa de zonas (los polígonos de despacho, su tarifa y la zona elegida).
    { archivo: 'view/delivery-zone-map/index.html', kit: VIEW_KIT, app: ['iswc-delivery-zone-map', MODULE_STARTUP] },
    // La página de prueba de las reglas de precio por turno o franja (la lista, el solape y la regla aplicada).
    { archivo: 'view/shift-prices/index.html', kit: VIEW_KIT, app: ['iswc-shift-prices', MODULE_STARTUP] },
    // La página de prueba del conteo de caja (las denominaciones, la diferencia y el cierre justificado).
    { archivo: 'view/cash-count/index.html', kit: VIEW_KIT, app: ['iswc-cash-count', 'iswc-input', MODULE_STARTUP] },
    // La página de prueba del turno y la caja (la apertura, los movimientos y el cierre X y Z).
    { archivo: 'view/cash-session/index.html', kit: VIEW_KIT, app: ['iswc-cash-session', 'iswc-money-input', MODULE_STARTUP] },
    // La página de prueba de la ficha del cliente (los datos, el historial, los canjes y el valor acumulado).
    { archivo: 'view/customer-profile/index.html', kit: VIEW_KIT, app: ['iswc-customer-profile', MODULE_STARTUP] },
    // La página de prueba de la agenda de reservas (las reservas del día, el filtro y la ficha).
    { archivo: 'view/reservation-board/index.html', kit: VIEW_KIT, app: ['iswc-reservation-board', MODULE_STARTUP] },
    // La página de prueba del selector de local (la jerarquía de la cadena, la búsqueda y el aviso del alcance).
    { archivo: 'view/branch-selector/index.html', kit: VIEW_KIT, app: ['iswc-branch-selector', MODULE_STARTUP] },
    // La página de prueba del documento fiscal (el QR, el folio, el CUFE, los datos del emisor y el botón de imprimir).
    { archivo: 'view/fiscal-document-view/index.html', kit: VIEW_KIT, app: ['iswc-fiscal-document-view', 'iswc-qrcode', MODULE_STARTUP] },
    // La página de prueba del selector de audiencia (el grupo, el segmento con su criterio y la audiencia que no incluye a nadie).
    { archivo: 'view/segment-picker/index.html', kit: VIEW_KIT, app: ['iswc-segment-picker', MODULE_STARTUP] },
    // La página de prueba del historial de documentos (la lista, los filtros por fecha, por tipo y por estado).
    { archivo: 'view/fiscal-document-list/index.html', kit: VIEW_KIT, app: ['iswc-fiscal-document-list', MODULE_STARTUP] },
    // La página de prueba del asistente de promoción (los tres pasos, el resumen lateral y el guardado).
    { archivo: 'view/promotion-builder/index.html', kit: VIEW_KIT, app: ['iswc-promotion-builder', 'iswc-segment-picker', 'iswc-money-input', 'iswc-stepper', MODULE_STARTUP] },
    { archivo: 'view/coupon-list/index.html', kit: VIEW_KIT, app: ['iswc-coupon-list', MODULE_STARTUP] },
    // La página de prueba de la división de la cuenta (partes iguales o por monto y el reparto del total).
    { archivo: 'view/split-bill/index.html', kit: VIEW_KIT, app: ['iswc-split-bill', 'iswc-money-input', MODULE_STARTUP] },
    // La página de prueba del checklist de preparación (los puntos de la receta y el marcado de los hechos).
    { archivo: 'view/prep-checklist/index.html', kit: VIEW_KIT, app: ['iswc-prep-checklist', MODULE_STARTUP] },
    // La página de prueba del formulario de reservas (el alta, la edición y el guardado).
    { archivo: 'view/reservation-form/index.html', kit: VIEW_KIT, app: ['iswc-reservation-form', MODULE_STARTUP] },
    // La página de prueba del catálogo de integraciones (los filtros por país, categoría y estado, y la ficha).
    { archivo: 'view/integration-catalog/index.html', kit: VIEW_KIT, app: ['iswc-integration-catalog', MODULE_STARTUP] },
    // La página de prueba del indicador de conexión (los tres estados y el aviso del riesgo de perder información).
    { archivo: 'view/offline-indicator/index.html', kit: VIEW_KIT, app: ['iswc-offline-indicator', MODULE_STARTUP] },
    // La página de prueba de la cola de sincronización (el orden de salida y el reintento).
    { archivo: 'view/sync-queue/index.html', kit: VIEW_KIT, app: ['iswc-sync-queue', MODULE_STARTUP] },
    // La pagina de prueba de la anulacion de orden (el motivo obligatorio, el aviso y el reinicio de los pagos).
    { archivo: 'view/order-void/index.html', kit: VIEW_KIT, app: ['iswc-order-void', MODULE_STARTUP] },
    // El índice de prueba del kit (la lista de páginas de prueba).
    // La pagina de testing de `iswc-btn-ref` (el picker): su HTML propio, con los datos sembrados por DER.
    { archivo: 'view/btn-ref/index.html', kit: [...SHELL_CRITICO], app: ['iswc-btn-ref', MODULE_STARTUP] },
    // La pagina de testing del calendario de rango (los meses del rango en un scroll continuo).
    { archivo: 'view/date-range-picker/index.html', kit: [...SHELL_CRITICO], app: ['iswc-date-range-picker', 'iswc-palette-selector', 'iswc-theme-toggle', MODULE_STARTUP] },
    // La pagina de prueba de las piezas consolidadas (la paginacion, el progreso y la identidad con sus alias).
    { archivo: 'view/consolidations/index.html', kit: [...SHELL_CRITICO], app: ['iswc-pagination', 'iswc-pager', 'iswc-progress-ring', 'iswc-progress-bar', 'iswc-avatar', 'iswc-person', MODULE_STARTUP] },
    { archivo: 'view/index.html', kit: [], app: [MODULE_STARTUP] },
  ],
  // El motor de DER (la base de datos del navegador) se pide por CDN con el SHA pinado: el módulo
  // queda EXTERNO (lo resuelve el import map de la página) y la página lo declara en su import map.
  externos: ['@der/navegador'],
  importMap: { '@der/navegador': URL_DER_BROWSER },
  // `registra`: los tags que publica la LIB y NO llevan su prefijo (los del kit: `iswc-*`). El loader del kit
  // los enruta con esta lista (protocolo 17, seccion 2.2). Se rellena sola: `APP_TAGS` es el registro de la LIB.
  // `TAGS_ALIAS` son los tags que ya no son componentes (el puente de los nombres viejos): se siguen enrutando.
  plugin: { app: 'iswc-ui-kit', repo: 'Jeff-Aporta/iswc-ui-kit', titulo: 'Kit de interfaz ISWC', version, registra: [...APP_TAGS, ...Object.values(VIEW_TAGS).flat(), ...TAGS_ALIAS] },
};

// Cada página precarga también los dos controles del pie (la paleta y el modo).
const opciones = { ...opts, html: opts.html.map((p) => ({ ...p, app: [...p.app, ...FOOTER_TAGS] })) };

/** Los sellos (`?v=`) que el build puso a los ficheros publicados (`dist/cdn/asset-hashes.json`). */
function sellos(): Record<string, string> {
  const ruta = join(raiz, 'dist/cdn/asset-hashes.json');
  if (!existsSync(ruta)) return {};
  try {
    const datos = JSON.parse(readFileSync(ruta, 'utf8')) as { files?: Record<string, string> };
    return datos.files ?? {};
  } catch {
    return {};
  }
}

/** El `?v=` de un fichero publicado (vacío si el build no lo selló). */
function stamp(rel: string): string {
  const hash = sellos()[rel];
  return hash ? `?v=${hash}` : '';
}

/**
 * Sustituye el bloque entre dos marcas (o lo inserta antes del ancla si no está). El bloque va con
 * la MISMA sangría que tenía (el build del kit reindenta el HTML: si no, la sangría crece sola).
 */
function blockBetween(html: string, inicio: string, fin: string, nuevo: string, ancla: string): string {
  const a = html.indexOf(inicio);
  const b = html.indexOf(fin);
  if (a !== -1 && b !== -1 && b > a) {
    const linea = html.lastIndexOf('\n', a) + 1;
    const endLine = html.indexOf('\n', b + fin.length);
    const sangria = /^[ \t]*/.exec(html.slice(linea, a))?.[0] ?? '  ';
    const bloque = nuevo.split('\n').map((l) => (l.trim() ? sangria + l.trim() : l)).join('\n');
    return html.slice(0, linea) + bloque + (endLine === -1 ? '' : html.slice(endLine));
  }
  const i = html.indexOf(ancla);
  if (i === -1) return `${html}\n${nuevo}\n`;
  return `${html.slice(0, i)}${nuevo}\n${html.slice(i)}`;
}

/**
 * El pie de las páginas: un `<footer>` con el selector de paleta y el interruptor de modo (los
 * componentes del kit) en TODAS las páginas de la LIB. El marcado es UNO: lo pone el build, no se
 * escribe a mano en cada página (si naciera una vista nueva, su pie viene puesto).
 */
function footerInPages(paginas: string[]): void {
  for (const pagina of paginas) {
    const ruta = join(raiz, pagina);
    if (!existsSync(ruta)) continue;
    const sub = '../'.repeat(pagina.split('/').length - 1) || './';
    const estilo = [
      `  ${BRAND_FOOTER_STYLE}`,
      `  <link rel="stylesheet" href="${sub}dist/cdn/styles/footer.css${stamp('styles/footer.css')}">`,
      `  ${BRAND_FOOTER_STYLE_END}`,
    ].join('\n');
    const pie = [
      `  ${BRAND_FOOTER}`,
      '  <footer class="iswc-pie" data-iswc-pie aria-label="Paleta y modo de la página">',
      '    <iswc-palette-selector scope="root" aria-label="Elegir paleta"></iswc-palette-selector>',
      '    <iswc-theme-toggle scope="root"></iswc-theme-toggle>',
      '  </footer>',
      `  <script type="module" src="${sub}dist/cdn/js/base/footer.min.mjs${stamp('js/base/footer.min.mjs')}"></script>`,
      `  ${BRAND_FOOTER_END}`,
    ].join('\n');
    const html = readFileSync(ruta, 'utf8');
    const withStyle = blockBetween(html, BRAND_FOOTER_STYLE, BRAND_FOOTER_STYLE_END, estilo, '</head>');
    const withFooter = blockBetween(withStyle, BRAND_FOOTER, BRAND_FOOTER_END, pie, '</body>');
    if (withFooter !== html) writeFileSync(ruta, withFooter);
  }
}

/**
 * Recursos que `construirApp` no empaqueta: la ficha `iswc-preview/v1` de cada componente (junto a su módulo) y el
 * manifiesto de la galería (tag → ficha CON su `?v=`), que es de donde la demo saca la ruta y el sello de cada ficha.
 */
function resources(): void {
  for (const carpeta of ['src/js/components']) {
    const origen = join(raiz, carpeta);
    if (!existsSync(origen)) continue;
    const destino = join(raiz, 'dist/cdn', carpeta.replace(/^src\//, ''));
    for (const f of readdirSync(origen, { withFileTypes: true })) {
      if (!f.isDirectory()) continue;
      const de = join(origen, f.name);
      const a = join(destino, f.name);
      for (const g of readdirSync(de, { withFileTypes: true })) {
        if (!g.isFile() || !g.name.endsWith('.json')) continue;
        mkdirSync(a, { recursive: true });
        cpSync(join(de, g.name), join(a, g.name));
      }
    }
  }
  // El manifiesto va también a `dist/cdn/`: sus rutas, relativas a `dist/cdn/view/demo/`, pierden el prefijo
  // `src/` (el módulo se publica en `js/components/…`, no en `src/js/components/…`).
  const manifiesto = join(raiz, 'view/demo/manifest.json');
  if (existsSync(manifiesto)) {
    mkdirSync(join(raiz, 'dist/cdn/view/demo'), { recursive: true });
    const publicado = (JSON.parse(readFileSync(manifiesto, 'utf8')) as { tag: string; file: string }[]).map((e) => ({
      ...e,
      file: e.file.replace(/(\.\.\/)\.\.\/src\//, '$1$1'),
    }));
    writeFileSync(join(raiz, 'dist/cdn/view/demo/manifest.json'), `${JSON.stringify(publicado, null, 2)}\n`);
  }
}

/**
 * La ruta PUBLICADA de cada modulo no cambia: el fuente puede estar agrupado por dominio (`SOURCES`), pero el
 * modulo se publica donde lo consumian los consumidores (la carpeta plana de `ROUTES`). Este paso:
 *
 *   1. copia el artefacto del fuente agrupado a la ruta publicada (y ajusta sus imports a los chunks);
 *   2. deja el `asset-hashes.json` con la ruta de siempre (y su sello);
 *   3. reescribe TODAS las referencias (el registrador, los chunks, el manifiesto del plugin, las deps y las
 *      paginas) para que apunten a la ruta publicada, con el sello de esa ruta.
 *
 * Agrupar las carpetas no rompe a nadie: lo publicado sigue siendo lo de siempre.
 */
function publicarRutasPublicadas(): void {
  const cdn = join(raiz, 'dist', 'cdn');
  const niveles = (rel: string): number => rel.split('/').length - 1;
  // La ruta publicada de cada fuente agrupado (el inverso de `SOURCES`).
  const publicadoDe = new Map<string, string>();
  for (const [tag, nueva] of Object.entries(SOURCES)) {
    const viejo = ROUTES[tag];
    if (viejo && viejo !== nueva) publicadoDe.set(nueva, viejo);
  }
  // 1. Los artefactos: el modulo y su CSS, en la ruta publicada de siempre.
  const hashes = JSON.parse(readFileSync(join(cdn, 'asset-hashes.json'), 'utf8')) as { files?: Record<string, string> };
  const archivos = hashes.files ?? {};
  /** El sello (`?v=`) de cada ruta publicada. */
  const sellos = new Map<string, string>();
  for (const [nueva, viejo] of publicadoDe) {
    for (const sufijo of ['.min.mjs', '.css']) {
      const origen = join(cdn, `${nueva}${sufijo}`);
      const destino = join(cdn, `${viejo}${sufijo}`);
      if (!existsSync(origen)) continue;
      let texto = readFileSync(origen, 'utf8');
      if (sufijo === '.min.mjs') {
        // El modulo publicado esta un nivel mas arriba: sus imports a los chunks suben un nivel.
        const nivelesDestino = niveles(viejo);
        texto = texto.replace(/(\.\.\/)+_chunks\//g, `${'../'.repeat(nivelesDestino)}_chunks/`);
      }
      mkdirSync(dirname(destino), { recursive: true });
      writeFileSync(destino, texto);
      // Un modulo sin sello (lo importa otro por ruta relativa) se queda sin sello: una sola URL para todos.
      if (archivos[`${nueva}${sufijo}`]) {
        const sello = hashPorRuta(`${viejo}${sufijo}`, texto);
        sellos.set(`${viejo}${sufijo}`, sello);
        archivos[`${viejo}${sufijo}`] = sello;
      }
      // El modulo se publica SOLO en la ruta de siempre: la carpeta agrupada del fuente no se publica.
      rmSync(origen);
      delete archivos[`${nueva}${sufijo}`];
    }
  }
  hashes.files = archivos;
  writeFileSync(join(cdn, 'asset-hashes.json'), JSON.stringify(hashes));
  // 2. Las referencias: la ruta agrupada del fuente no se publica; la de siempre, con su sello.
  const escapar = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pares = [...publicadoDe.entries()].sort((a, b) => b[0].length - a[0].length);
  /** La ruta publicada de una ruta agrupada (la mas larga que encaja). */
  const publicadoDeRuta = (ruta: string): string | null => {
    for (const [nueva, viejo] of pares) if (ruta.startsWith(nueva)) return viejo + ruta.slice(nueva.length);
    return null;
  };
  const reescribir = (texto: string): string => {
    let salida = texto;
    for (const [nueva, viejo] of pares) {
      const patron = new RegExp(`${escapar(nueva)}(\\.min\\.mjs|\\.css|\\.json)(\\?v=[0-9a-z]+)?`, 'g');
      salida = salida.replace(patron, (todo, extension: string, sello: string | undefined) => {
        // Sin sello no se inventa uno: la referencia queda como estaba (solo cambia la ruta).
        if (!sello) return `${viejo}${extension}`;
        // La ficha (`.json`) se sella con el hash de su contenido: no cambia al cambiar de ruta.
        const nuevo = extension === '.json'
          ? sello
          : sellos.has(`${viejo}${extension}`)
          ? `?v=${sellos.get(`${viejo}${extension}`)}`
          : '';
        return `${viejo}${extension}${nuevo ?? ''}`;
      });
    }
    return salida;
  };
  /** Los ficheros de texto que pueden citar la ruta publicada. */
  const textos: string[] = [];
  const recorrer = (dir: string, excluir: string[] = []): void => {
    if (!existsSync(dir)) return;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) recorrer(p, excluir);
      else if (/\.(mjs|js|json|css|html)$/.test(e.name) && !excluir.includes(p.replace(/\\/g, '/'))) textos.push(p);
    }
  };
  recorrer(cdn);
  // El manifiesto de la demo cita las fichas EN EL FUENTE (no lo publicado): sus rutas no se tocan.
  recorrer(join(raiz, 'view'), [`${raiz}/view/demo/manifest.json`]);
  if (existsSync(join(raiz, 'index.html'))) textos.push(join(raiz, 'index.html'));
  let reescritos = 0;
  for (const archivo of textos) {
    const texto = readFileSync(archivo, 'utf8');
    const salida = reescribir(texto);
    if (salida === texto) continue;
    writeFileSync(archivo, salida);
    reescritos++;
  }
  // 3. El manifiesto del plugin: sus `hashes` (la ruta y su sello) son los de la ruta publicada.
  const manifiestoPlugin = join(cdn, 'plugin.json');
  if (existsSync(manifiestoPlugin)) {
    const datos = JSON.parse(readFileSync(manifiestoPlugin, 'utf8')) as { hashes?: Record<string, string> };
    if (datos.hashes) {
      const nuevos: Record<string, string> = {};
      for (const [ruta, sello] of Object.entries(datos.hashes)) {
        // La ruta publicada tiene su propio sello (el del fichero copiado a esa ruta).
        nuevos[ruta] = sellos.get(ruta) ?? sello;
      }
      datos.hashes = nuevos;
    }
    writeFileSync(manifiestoPlugin, `${JSON.stringify(datos, null, 2)}\n`);
  }
  if (reescritos) console.log(`[build] ${reescritos} ficheros con la ruta publicada de siempre`);
}

/**
 * Convención del kit «con `?v=` si el origen es mutable»: cada `file` de `view/demo/manifest.json` lleva el hash corto de su
 * contenido, así un JSON de vista cambiado nunca se sirve desde la caché del navegador.
 */
function sellarManifiesto(): void {
  const ruta = join(raiz, 'view/demo/manifest.json');
  if (!existsSync(ruta)) return;
  const lista = JSON.parse(readFileSync(ruta, 'utf8')) as { tag: string; file: string }[];
  for (const item of lista) {
    const limpio = item.file.replace(/\?v=.*$/, '');
    const destino = join(raiz, 'view/demo', limpio);
    if (!existsSync(destino)) continue;
    const hash = createHash('sha1').update(readFileSync(destino)).digest('hex').slice(0, 8);
    item.file = `${limpio}?v=${hash}`;
  }
  writeFileSync(ruta, JSON.stringify(lista, null, 2) + '\n');
}

/**
 * `zod` por URL absoluta en los modulos construidos: el navegador NO resuelve el specifier desnudo `zod` (lo resuelve
 * el import map de la pagina que carga el modulo). Se apunta al MISMO archivo del kit que usa el import map.
 */
function zodByUrlAbsolute(): void {
  const cfg = JSON.parse(readFileSync(join(raiz, 'deno.json'), 'utf8')) as { imports: Record<string, string> };
  const kit = cfg.imports['@jeff-aporta/iswc-base/'];
  if (!kit) throw new Error('build: deno.json no mapea @jeff-aporta/iswc-base/');
  const url = `${kit}lib/zod.min.mjs`;
  const modulesOf = (dir: string): string[] => {
    const out: string[] = [];
    const caminar = (d: string): void => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = join(d, e.name);
        if (e.isDirectory()) caminar(p);
        else if (e.name.endsWith('.mjs')) out.push(p);
      }
    };
    if (existsSync(dir)) caminar(dir);
    return out;
  };
  let n = 0;
  for (const modulo of modulesOf(join(raiz, 'dist/cdn'))) {
    const antes = readFileSync(modulo, 'utf8');
    const despues = antes.replace(/(\bfrom|\bimport)(["'])zod\2/g, `$1$2${url}$2`);
    if (despues === antes) continue;
    writeFileSync(modulo, despues);
    n++;
  }
  if (n) console.log(`[build] zod por URL absoluta en ${n} modulos (${url})`);
}

/**
 * Las hojas del plugin: el CSS de cada componente va INCRUSTADO en su modulo (el mecanismo del kit: `import css from
 * 'iswc:css'`), asi que la precarga del `.css` hermano que escribe el conversor del kit son peticiones que NADIE
 * usa (y en origen mutable se sirven sin sello `?v=`). Se quitan. Y toda referencia que quede a lo publicado se sella
 * con su hash de contenido (`?v=`), que es lo que exige el CONTRATO de rendimiento del kit: sin sello, el navegador
 * sirve la version vieja de la cache.
 *
 * Se reutilizan las funciones del kit (`lookupHash`, `withAssetHash`): el hash sale de `dist/cdn/asset-hashes.json`,
 * la misma fuente que usa el loader.
 */
function clearPreloadsAndSeal(): void {
  const MARCA_INICIO = '<!-- iswc:precarga:inicio -->';
  const MARCA_FIN = '<!-- iswc:precarga:fin -->';
  /** Los modulos que la pagina carga con `<script>` FUERA del bloque de precarga llegan tarde (un nivel de red de
   *  mas): se precargan desde el bloque. El bloque lo escribe el conversor del kit; aqui solo se le anaden las
   *  precargas que faltan (el pie de las paginas, por ejemplo). */
  function precargarTarde(html: string): string {
    const i = html.indexOf(MARCA_INICIO);
    const j = html.indexOf(MARCA_FIN);
    if (i < 0 || j <= i) return html;
    const bloque = html.slice(i, j);
    const fuera = html.slice(0, i) + html.slice(j);
    const scripts = [...fuera.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g)].map((m) => m[1] ?? '');
    const nuevos = scripts.filter((src) => src && !bloque.includes(src));
    if (!nuevos.length) return html;
    const lineas = nuevos.map((src) => `  <link rel="modulepreload" href="${src}">`).join('\n');
    return `${html.slice(0, i + MARCA_INICIO.length)}\n${lineas}${html.slice(i + MARCA_INICIO.length)}`;
  }
  const hashes = JSON.parse(readFileSync(join(raiz, 'dist', 'cdn', 'asset-hashes.json'), 'utf8')) as {
    files?: Record<string, string>;
  };
  const archivos = hashes.files ?? {};
  const paginas = [...opciones.html.map((h) => h.archivo), 'index.html'];
  let quitadas = 0;
  let selladas = 0;
  for (const pagina of paginas) {
    const ruta = join(raiz, pagina);
    if (!existsSync(ruta)) continue;
    const antes = readFileSync(ruta, 'utf8');
    // 1. fuera las precargas del CSS hermano (su CSS va dentro del modulo).
    const withoutPreloads = antes.replace(/[ \t]*<link[^>]*rel="preload"[^>]*as="fetch"[^>]*\.css[^>]*>\n?/g, () => {
      quitadas++;
      return '';
    });
    // 2. sella (`?v=`) lo que quede apuntando a lo publicado y sin sello.
    const withPreload = precargarTarde(withoutPreloads);
    const sellado = withPreload.replace(/(\s(?:href|src)\s*=\s*["'])([^"']+)(["'])/g, (todo, beforeUrl: string, url: string, cierre: string) => {
      if (!url.includes('dist/cdn/') || url.includes('?')) return todo;
      const hash = lookupHash(archivos, url);
      if (!hash) return todo;
      selladas++;
      return `${beforeUrl}${withAssetHash(url, hash)}${cierre}`;
    });
    if (sellado !== antes) writeFileSync(ruta, sellado);
  }
  if (quitadas || selladas) console.log(`[build] HTML: ${quitadas} precargas de CSS quitadas, ${selladas} referencias selladas`);
}

/**
 * La base de los íconos: el kit la escribe como `assets/iconify/` (la raíz del repo), pero los assets de esta LIB
 * viven en `src/assets/`. Se corrige la base en el registrador ya construido y se vuelve a sellar su hash (`?v=`),
 * para que ni las páginas ni `asset-hashes.json` se queden con la huella del registrador anterior.
 */
function IconsBase(): void {
  const nombre = `${PREFIJO}Loader.min.mjs`;
  const archivo = join(raiz, 'dist/cdn', nombre);
  if (!existsSync(archivo)) return;
  const texto = readFileSync(archivo, 'utf8');
  const salida = texto.replaceAll('assets/iconify/', 'src/assets/iconify/');
  if (salida === texto) return;
  writeFileSync(archivo, salida);
  const hash = hashPorRuta(nombre, salida);
  // El mapa de sellados: la huella del registrador cambia con la base de los íconos.
  const mapa = join(raiz, 'dist/cdn', 'asset-hashes.json');
  if (existsSync(mapa)) {
    const datos = JSON.parse(readFileSync(mapa, 'utf8')) as { files?: Record<string, string> };
    if (datos.files) datos.files[nombre] = hash;
    writeFileSync(mapa, JSON.stringify(datos));
  }
  // El manifiesto del plugin: su `hashes` nombra el registrador (el que carga el gateway).
  const plugin = join(raiz, 'dist/cdn', 'plugin.json');
  if (existsSync(plugin)) {
    const datos = JSON.parse(readFileSync(plugin, 'utf8')) as { hashes?: Record<string, string> };
    if (datos.hashes) datos.hashes[nombre] = hash;
    writeFileSync(plugin, `${JSON.stringify(datos)}\n`);
  }
  // El `?v=` del registrador en las páginas: la huella nueva, para que el navegador pida el registrador corregido.
  const stamp = new RegExp(`(${nombre.replace(/\./g, '\\.')}\\?v=)[0-9a-z]+`, 'g');
  const paginas: string[] = [];
  const recorrer = (dir: string): void => {
    if (!existsSync(dir)) return;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) recorrer(p);
      else if (e.name.endsWith('.html')) paginas.push(p);
    }
  };
  recorrer(join(raiz, 'view'));
  for (const pagina of paginas) {
    const textPage = readFileSync(pagina, 'utf8');
    const outputPage = textPage.replace(stamp, `$1${hash}`);
    if (outputPage === textPage) continue;
    writeFileSync(pagina, outputPage);
  }
  console.log('[build] la base de los iconos apunta a src/assets/iconify/');
}

/**
 * Alias de los registradores de los plugins absorbidos: `<prefijoViejo>Loader.min.mjs` importa el loader único
 * (`iswuLoader.min.mjs`), que registra TODOS los tags (los de ui, medios y views), para que quien conserve el
 * nombre del loader viejo siga resolviendo sus tags.
 */
function aliasLoaders(): void {
  for (const alias of ALIAS_LOADERS) {
    writeFileSync(join(raiz, `dist/cdn/${alias}.min.mjs`), `import "./${PREFIJO}Loader.min.mjs";
`);
  }
}

/**
 * Alias de TAG (`status: alias` en su ficha): el tag sigue enrutando a su modulo de siempre
 * (`<carpeta>/<tag>.min.mjs`, que es lo que el catalogo del kit publica) pero la implementacion es la de su
 * `source`. El modulo del alias es un puente de una linea que importa el de la pieza real; asi un tag
 * consolidado (p. ej. `iswc-progress-bar` -> `iswc-progress-ring`) no da 404 en el CDN.
 */
function TagsAlias(): void {
  const base = join(raiz, 'src/js/components');
  const recorrer = (dir: string): string[] => Deno.readDirSync(dir).flatMap((e) => e.isDirectory ? recorrer(join(dir, e.name)) : e.name.endsWith('.md') ? [join(dir, e.name)] : []).toArray();
  for (const md of recorrer(base)) {
    const cabecera = Deno.readTextFileSync(md).match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    if (!/^status:\s*alias\s*$/m.test(cabecera)) continue;
    const fuente = cabecera.match(/^source:\s*\.\/([\w\-/]+)\.ts\s*$/m)?.[1];
    if (!fuente) continue;
    const propio = md.replace(/\.md$/, '').split(/[\\/]/).pop()!;
    if (propio === fuente.split('/').pop()) continue;
    // El modulo real se publica en la ruta PUBLICA (la carpeta plana del dominio): el `source` puede apuntar a
    // la subcarpeta del dominio agrupado, pero el puente importa el modulo de donde se publica.
    const modulo = fuente.split('/').pop()!;
    const dirDist = join(raiz, 'dist/cdn', md.slice(join(raiz, 'src').length + 1).replace(/\\/g, '/').replace(/\/[^/]+$/, ''));
    if (!existsSync(join(dirDist, `${modulo}.min.mjs`)) || existsSync(join(dirDist, `${propio}.min.mjs`))) continue;
    writeFileSync(join(dirDist, `${propio}.min.mjs`), `import "./${modulo}.min.mjs";${'\n'}`);
  }
}

sellarManifiesto();
await construirApp(opciones);
resources();
publicarRutasPublicadas();
aliasLoaders();
TagsAlias();
zodByUrlAbsolute();
IconsBase();
footerInPages(opciones.html.map((p) => p.archivo));
clearPreloadsAndSeal();
if (Deno.args.includes('--watch')) {
  await vigilarApp(opciones, async () => {
    const r = await new Deno.Command(Deno.execPath(), { args: ['task', 'build:scss'], cwd: raiz }).output();
    resources();
    publicarRutasPublicadas();
    aliasLoaders();
    TagsAlias();
    zodByUrlAbsolute();
    IconsBase();
    footerInPages(opciones.html.map((p) => p.archivo));
    clearPreloadsAndSeal();
    return r;
  });
} else await stop();
