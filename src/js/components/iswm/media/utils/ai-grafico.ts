// @contexto INDICE.md · src/components/media/README.md
/**
 * ai-grafico.ts — el gráfico de la respuesta: la serie de la respuesta del asistente, pintada en SVG.
 *
 * El dibujo usa el motor de gráficas del kit (`core/svg-chart-engine.min.mjs`: escalas y ticks), que es
 * UNA sola implementación para todas las gráficas del ecosistema. Aquí solo se dibuja el marco: las
 * barras o la línea, la rejilla y las etiquetas. Los colores salen de los tokens `--iswc-chart-*`.
 */
import { niceTicks, scaleBand, scaleLinear, svgEl } from '@jeff-aporta/iswc-base/core/svg-chart-engine.min.mjs';
import type { AiSerie } from '../schemas/ai-tool.schemas.js';

/** El tipo de gráfico que se pinta. */
export type TipoGrafico = 'barras' | 'linea';

/** El lienzo del gráfico (en unidades del viewBox). */
const ANCHO = 320;
const ALTO = 160;
const MARGEN = { arriba: 12, derecha: 10, abajo: 26, izquierda: 36 };

/** El texto que se le a la gráfica (lo lee el lector de pantalla). */
function descripcion(series: AiSerie[], tipo: TipoGrafico): string {
  const nombre = tipo === 'linea' ? 'Gráfico de líneas' : 'Gráfico de barras';
  const datos = series.map((s) => `${s.etiqueta}: ${s.valor}`).join(', ');
  return `${nombre}. ${datos}`;
}

/** El número corto del valor (1.2 mil, 340). */
function numero(v: number): string {
  return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 }).format(v);
}

/** Pinta el gráfico de la serie y devuelve el `<figure>` con el lienzo y su descripción. */
export function graficoDe(series: AiSerie[], tipo: TipoGrafico): HTMLElement {
  const figura = document.createElement('figure');
  figura.className = 'grafico';
  const svg = svgEl('svg', { viewBox: `0 0 ${ANCHO} ${ALTO}`, role: 'img', 'aria-label': descripcion(series, tipo), preserveAspectRatio: 'xMidYMid meet' });
  const valores = series.map((s) => Number(s.valor) || 0);
  const maximo = Math.max(0, ...valores);
  const y = scaleLinear([0, maximo || 1], [ALTO - MARGEN.abajo, MARGEN.arriba]);
  const x = scaleBand(series.length, [MARGEN.izquierda, ANCHO - MARGEN.derecha]);

  // La rejilla: una línea por tick, con su valor al lado.
  for (const tick of niceTicks(0, maximo, 4)) {
    const py = y(tick);
    svg.appendChild(svgEl('line', { class: 'rejilla', x1: MARGEN.izquierda, x2: ANCHO - MARGEN.derecha, y1: py, y2: py }));
    const etiqueta = svgEl('text', { class: 'eje', x: MARGEN.izquierda - 4, y: py + 3, 'text-anchor': 'end' });
    etiqueta.textContent = numero(tick);
    svg.appendChild(etiqueta);
  }

  if (tipo === 'linea') {
    const puntos = series.map((s, i) => `${x.start(i) + x.bandwidth / 2},${y(Number(s.valor) || 0)}`);
    svg.appendChild(svgEl('polyline', { class: 'linea', points: puntos.join(' ') }));
    series.forEach((s, i) => {
      const punto = svgEl('circle', { class: 'punto', cx: x.start(i) + x.bandwidth / 2, cy: y(Number(s.valor) || 0), r: 3 });
      const titulo = svgEl('title');
      titulo.textContent = `${s.etiqueta}: ${numero(Number(s.valor) || 0)}`;
      punto.appendChild(titulo);
      svg.appendChild(punto);
    });
  } else {
    series.forEach((s, i) => {
      const valor = Number(s.valor) || 0;
      const barra = svgEl('rect', { class: 'marca', x: x.start(i), y: y(valor), width: x.bandwidth, height: Math.max(0, y(0) - y(valor)), rx: 2 });
      const titulo = svgEl('title');
      titulo.textContent = `${s.etiqueta}: ${numero(valor)}`;
      barra.appendChild(titulo);
      svg.appendChild(barra);
      const etiqueta = svgEl('text', { class: 'valor', x: x.start(i) + x.bandwidth / 2, y: y(valor) - 4, 'text-anchor': 'middle' });
      etiqueta.textContent = numero(valor);
      svg.appendChild(etiqueta);
    });
  }

  // Las etiquetas de abajo: la de cada punto.
  series.forEach((s, i) => {
    const etiqueta = svgEl('text', { class: 'eje', x: x.start(i) + x.bandwidth / 2, y: ALTO - MARGEN.abajo + 14, 'text-anchor': 'middle' });
    etiqueta.textContent = s.etiqueta;
    svg.appendChild(etiqueta);
  });

  figura.appendChild(svg);
  return figura;
}
