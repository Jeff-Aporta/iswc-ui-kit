// @contexto INDICE.md · agents/skills/README.md
/**
 * floating.ts — el CONTRATO de los paneles flotantes del kit (el desplegable, el selector y el resto
 * de paneles anclados): el panel se voltea, se desplaza y, si no cabe de alto, se recorta al hueco que
 * queda en el lado en el que se abre. NUNCA se sale de la pantalla.
 *
 * Es el helper COMPARTIDO: los componentes NO cuentan por su cuenta (llaman a `placeFloatingPanel`),
 * asi que el arreglo se hace UNA vez y no componente por componente. El motor (el del kit base) deja el
 * hueco disponible en `--iswc-floating-max-block-size` (y el ancho que cabe en
 * `--iswc-floating-max-inline-size`): el CSS del panel lo toma (el mixin `panel-flotante`).
 */
import { computePosition, placementHaciaCentro } from '@jeff-aporta/iswc-base/core/position.min.mjs';
import type { Placement } from '@jeff-aporta/iswc-base/core/schemas.ts';

/** Lo que pide el componente para colocar su panel. */
export type FloatingRequest = {
  /** El disparador al que se ancla el panel. */
  anchor: Element;
  /** El panel que se coloca (el motor escribe en el su hueco disponible). */
  panel: HTMLElement;
  /** Donde se abre (`auto`: hacia el centro de la pantalla). */
  placement: Placement | 'auto';
  /** Separacion con el disparador, en px. */
  distance?: number;
  /** Desplazamiento lateral, en px. */
  skidding?: number;
  /** Margen contra el borde de la ventana, en px (0 = el del motor). */
  margin?: number;
};

/**
 * Los lados donde el panel cabe de ANCHO. Los de arriba y de abajo siempre valen (el panel usa todo
 * el ancho de la ventana); a los lados solo se va si hay hueco junto al disparador.
 *
 * Sin esto, el motor puede elegir un lado estrecho (a la derecha de un disparador que esta en el
 * centro) y el panel se sale por el borde: el hueco de al lado es el que manda.
 */
function ladosViables(anchor: Element, ancho: number, margen: number, alinear: string): Placement[] {
  const lado = (nombre: string): Placement => (alinear ? `${nombre}-${alinear}` : nombre) as Placement;
  const lados: Placement[] = [lado('top'), lado('bottom')];
  const r = anchor.getBoundingClientRect();
  if (r.left - margen >= ancho) lados.push(lado('left'));
  if (window.innerWidth - margen - r.right >= ancho) lados.push(lado('right'));
  return lados;
}

/**
 * ¿Cabe ENTERO en el lado pedido? Entonces se abre ahi. El motor, a igualdad, prefiere el lado con mas hueco, y a los
 * lados siempre hay mas (la ventana de alto): un panel pedido «abajo» acababa tapando lo que tenia a la izquierda.
 */
function cabeDondeSePide(panel: HTMLElement, rect: DOMRect, lado: string, distancia: number, margen: number): boolean {
  // Un panel ya recortado mide menos de lo que ocupa: que decida el motor, que lo mide entero.
  if (panel.style.getPropertyValue('--iswc-floating-max-block-size')) return false;
  const { width, height } = panel.getBoundingClientRect();
  const aire = Math.max(margen, 8);
  if (lado === 'bottom') return window.innerHeight - rect.bottom - distancia - aire >= height;
  if (lado === 'top') return rect.top - distancia - aire >= height;
  if (lado === 'left') return rect.left - distancia - aire >= width;
  return window.innerWidth - rect.right - distancia - aire >= width;
}

/**
 * Coloca el panel y devuelve el lado en el que se abrio (`null` si no se pudo colocar).
 *
 * El panel se ancla con `position: fixed` (para que ni un `overflow: hidden` de un ancestro lo recorte)
 * y el motor deja el hueco que queda en `--iswc-floating-max-block-size`.
 */
export function placeFloatingPanel(request: FloatingRequest): string | null {
  const margen = request.margin ?? 0;
  const rect = request.anchor.getBoundingClientRect();
  // El lado pedido (con `auto`, el que el motor elige: hacia el centro de la pantalla) y su alineacion:
  // los lados de reserva la respetan, asi el panel no cambia de sitio al volcarse.
  const asked = request.placement === 'auto'
    ? placementHaciaCentro({ top: rect.top, left: rect.left, width: rect.width, height: rect.height })
    : request.placement;
  const alinear = asked.includes('-') ? asked.split('-')[1]! : '';
  // El ancho del panel (el que tiene ahora): si cabe a los lados del disparador, se puede abrir ahi.
  const ancho = Math.min(request.panel.getBoundingClientRect().width, window.innerWidth - margen * 2);
  const result = computePosition({
    anchor: request.anchor,
    popupEl: request.panel,
    placement: request.placement,
    distance: request.distance ?? 0,
    skidding: request.skidding ?? 0,
    flip: request.placement === 'auto' || !cabeDondeSePide(request.panel, rect, asked.split('-')[0]!, request.distance ?? 0, margen),
    shift: true,
    flipFallbackPlacements: ladosViables(request.anchor, ancho, margen, alinear).join(' '),
    flipPadding: margen,
    shiftPadding: margen,
    fit: true,
    strategy: 'fixed',
    boundary: 'viewport',
  });
  if (!result) return null;
  Object.assign(request.panel.style, {
    position: 'fixed',
    top: `${result.top}px`,
    left: `${result.left}px`,
    right: 'auto',
    bottom: 'auto',
  });
  request.panel.dataset.currentPlacement = result.placement;
  return result.placement;
}
