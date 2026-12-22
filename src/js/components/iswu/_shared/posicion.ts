// @contexto INDICE.md · src/components/_shared/posicion.ts
import { computePosition, placementHaciaCentro } from '@jeff-aporta/iswc-base/core/position.min.mjs';
import type { ComputePositionResult, Placement } from '@jeff-aporta/iswc-base/core/schemas.ts';

/**
 * Colocación de los paneles flotantes del kit (menús, listas, calendarios, popovers).
 *
 * POR QUÉ ESTE MÓDULO (el motor del kit no basta):
 *
 * `computePosition` (core/position.ts del kit base) elige el LADO del panel entre los doce
 * placements: el que cabe entero gana; si caben varios, gana el que tiene MÁS HUECO. Como el
 * hueco de los lados horizontales (`left`/`right`) es el alto ENTERO de la ventana, un panel
 * ancho (un menú, un calendario) casi siempre se coloca AL LADO del disparador en vez de DEBAJO:
 * el panel se despega del borde del disparador (100–145 px en el selector de paletas) y en
 * móvil se sale de la pantalla.
 *
 * Aquí el LADO lo decide el componente (el que pide el placement), no el motor: el panel se
 * pega al borde del disparador del lado pedido, se voltea al lado contrario SOLO si no cabe
 * entero, y se desplaza lo justo para no salirse de la ventana. El motor sigue poniendo las
 * coordenadas (nada de matemáticas propias).
 *
 * El arreglo de motor (para el kit base) está en el informe del encargo: en `computePosition`,
 * cuando el placement pedido cabe entero, hay que QUEDARSE con él (y no preferir el lado con más
 * hueco), y el hueco de los lados horizontales no puede ser el alto entero de la ventana.
 */

/** Margen del panel contra el borde de la ventana (px). */
const MARGEN = 8;

/** Opciones de `ubicarPanel`. */
export type OpcionesColocar = {
  /** Elemento (o ancla virtual) al que se pega el panel. */
  anchor: Element | { getBoundingClientRect(): DOMRect };
  /** El panel que se coloca. */
  popupEl: HTMLElement;
  /** Lado pedido. `auto` = hacia el centro de la pantalla (arriba/abajo según dónde esté). */
  placement?: Placement | 'auto';
  /** Separación entre el disparador y el panel (px). */
  distance?: number;
  /** Desplazamiento lateral (px). */
  skidding?: number;
  /** Margen contra el borde de la ventana (px). */
  margin?: number;
  /** `fixed` (ventana) o `absolute` (documento). */
  strategy?: 'fixed' | 'absolute';
  /** Límite: la ventana o el contenedor con scroll. */
  boundary?: 'viewport' | 'scroll';
};

/** Lado de un placement: `top` | `bottom` | `left` | `right`. */
function ladoDe(placement: string): 'top' | 'bottom' | 'left' | 'right' {
  const lado = placement.split('-')[0] ?? 'bottom';
  return (['top', 'bottom', 'left', 'right'] as const).includes(lado as never) ? (lado as never) : 'bottom';
}

/** Alineación de un placement: `start` | `end` | `center`. */
function alineadoDe(placement: string): 'start' | 'end' | 'center' {
  const al = placement.split('-')[1];
  return al === 'start' || al === 'end' ? al : 'center';
}

/** El placement del lado contrario, con la misma alineación (`bottom-start` → `top-start`). */
export function placementOpuesto(placement: Placement): Placement {
  const lado = ladoDe(placement);
  const alineado = alineadoDe(placement);
  const contrario = lado === 'top' ? 'bottom' : lado === 'bottom' ? 'top' : lado === 'left' ? 'right' : 'left';
  return (alineado === 'center' ? contrario : `${contrario}-${alineado}`) as Placement;
}

/** Mide el panel SIN los recortes que el propio motor le aplicó (su tamaño natural). */
function medirNatural(popup: HTMLElement): { width: number; height: number } {
  const props = [
    '--iswc-floating-max-block-size',
    '--iswc-floating-max-inline-size',
    'max-block-size',
    'max-inline-size',
    'max-height',
    'max-width',
  ];
  const previos = props.map((p) => [p, popup.style.getPropertyValue(p)] as const);
  for (const p of props) popup.style.removeProperty(p);
  const size = { width: popup.offsetWidth, height: popup.offsetHeight };
  for (const [p, v] of previos) popup.style.setProperty(p, v);
  return size;
}

/** Hueco que hay en el LADO pedido (a lo largo del bloque) y a lo largo del eje contrario. */
function huecos(
  placement: string,
  anchor: { top: number; left: number; bottom: number; right: number; width: number; height: number },
  vw: number,
  vh: number,
  margen: number,
): { bloque: number; inline: number } {
  const lado = ladoDe(placement);
  if (lado === 'top') return { bloque: anchor.top - margen, inline: vw - margen * 2 };
  if (lado === 'bottom') return { bloque: vh - anchor.bottom - margen, inline: vw - margen * 2 };
  if (lado === 'left') return { bloque: anchor.left - margen, inline: vh - margen * 2 };
  return { bloque: vw - anchor.right - margen, inline: vh - margen * 2 };
}

/**
 * Coloca el panel pegado a su disparador y devuelve el resultado del motor.
 *
 * · El LADO es el pedido; solo se voltea si el panel no cabe entero en ese lado.
 * · La ALINEACIÓN se ajusta al borde del disparador que deja el panel dentro de la ventana.
 * · El panel nunca se sale de la ventana: el motor lo desplaza (shift) y lo recorta (fit).
 */
export function ubicarPanel(opts: OpcionesColocar): ComputePositionResult | null {
  const {
    anchor,
    popupEl,
    placement = 'bottom-start',
    distance = 0,
    skidding = 0,
    margin = MARGEN,
    strategy = 'fixed',
    boundary = 'viewport',
  } = opts;

  const ancla = anchor.getBoundingClientRect();
  const pedido = placement === 'auto' ? (placementHaciaCentro(ancla) as Placement) : placement;
  const contrario = placementOpuesto(pedido);
  const natural = medirNatural(popupEl);
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let elegido = pedido;
  let alineado = alineadoDe(pedido);

  if (natural.width > 0 && natural.height > 0) {
    // 1) LADO: el pedido, salvo que el panel no cabga entero y sí en el contrario.
    const huecoPedido = huecos(pedido, ancla, vw, vh, margin);
    const cabePedido = natural.height <= huecoPedido.bloque && natural.width <= huecoPedido.inline;
    if (!cabePedido) {
      const huecoContrario = huecos(contrario, ancla, vw, vh, margin);
      const cabeContrario = natural.height <= huecoContrario.bloque && natural.width <= huecoContrario.inline;
      if (cabeContrario) elegido = contrario;
    }
    // 2) ALINEACIÓN: el borde del disparador desde el que el panel cabe dentro de la ventana.
    if (alineado !== 'center') {
      const lado = ladoDe(elegido);
      const horizontal = lado === 'top' || lado === 'bottom';
      const ancho = horizontal ? natural.width : natural.height;
      const banda = horizontal ? vw : vh;
      const inicio = horizontal ? ancla.left : ancla.top;
      const fin = horizontal ? ancla.right : ancla.bottom;
      // Desde el borde de inicio el panel tiene sitio hasta el margen del otro lado; desde el
      // borde de fin, hasta el margen de este lado.
      const espacioInicio = banda - margin - inicio;
      const espacioFin = fin - margin;
      if (alineado === 'start' && ancho > espacioInicio && ancho <= espacioFin) {
        alineado = 'end';
      } else if (alineado === 'end' && ancho > espacioFin && ancho <= espacioInicio) {
        alineado = 'start';
      }
    }
    if (alineado !== alineadoDe(elegido)) {
      elegido = (alineado === 'center' ? ladoDe(elegido) : `${ladoDe(elegido)}-${alineado}`) as Placement;
    }
  }

  const resultado = computePosition({
    anchor,
    popupEl,
    placement: elegido,
    distance,
    skidding,
    // El LADO ya está decidido: el motor solo pone las coordenadas y desplaza (shift).
    flip: false,
    shift: true,
    flipPadding: margin,
    shiftPadding: margin,
    strategy,
    boundary,
  });
  if (!resultado) return null;
  // Si el panel no se pudo medir (estaba oculto), el motor decide con la lista restringida:
  // el lado pedido y el contrario. Nunca un lado horizontal.
  if (natural.width === 0 || natural.height === 0) {
    const conFlip = computePosition({
      anchor,
      popupEl,
      placement: elegido,
      distance,
      skidding,
      flip: true,
      flipFallbackPlacements: `${elegido} ${contrario}`,
      shift: true,
      flipPadding: margin,
      shiftPadding: margin,
      strategy,
      boundary,
    });
    if (conFlip) return conFlip;
  }
  return resultado;
}
