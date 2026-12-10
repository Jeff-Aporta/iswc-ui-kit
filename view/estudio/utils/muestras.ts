// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * muestras.ts — los datos de muestra de la vista «estudio» (dominio sin DOM).
 *
 * Aquí vive lo que la vista enseña: una figura, una persona y un código QR. Sin DOM y sin
 * navegador: se puede importar y probar en Deno (los tests de `agents/tests/vistas/`).
 *
 * La imagen es un SVG en línea (data URI): la vista no depende de la red ni de un fichero
 * externo para verse.
 */

/** Una figura con su pie (lo que pinta `<iswc-figure>`). */
export interface MuestraFigura {
  src: string;
  alt: string;
  caption: string;
}

/** Una persona con su detalle (lo que pinta `<iswc-person>`). */
export interface MuestraPersona {
  nombre: string;
  detalle: string;
}

/** Un código QR con su etiqueta (lo que pinta `<iswc-qrcode>`). */
export interface MuestraQr {
  value: string;
  etiqueta: string;
}

/** SVG en línea de ejemplo (dos cajas y una flecha): no depende de la red. */
export const IMAGEN_MUESTRA =
  'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20360%20120%22%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22%231f2937%22%20stroke-width%3D%222%22%3E%3Crect%20x%3D%2210%22%20y%3D%2235%22%20width%3D%2290%22%20height%3D%2250%22%20rx%3D%228%22%2F%3E%3Crect%20x%3D%22260%22%20y%3D%2235%22%20width%3D%2290%22%20height%3D%2250%22%20rx%3D%228%22%2F%3E%3Cpath%20d%3D%22M100%2060h160%22%2F%3E%3Cpath%20d%3D%22M252%2054l8%206-8%206%22%2F%3E%3C%2Fg%3E%3Cg%20font-family%3D%22sans-serif%22%20font-size%3D%2213%22%20fill%3D%22%231f2937%22%20text-anchor%3D%22middle%22%3E%3Ctext%20x%3D%2255%22%20y%3D%2265%22%3EOrigen%3C%2Ftext%3E%3Ctext%20x%3D%22305%22%20y%3D%2265%22%3EDestino%3C%2Ftext%3E%3C%2Fg%3E%3C%2Fsvg%3E';

export const FIGURA: MuestraFigura = {
  src: IMAGEN_MUESTRA,
  alt: 'Diagrama de ejemplo: una caja de origen, una flecha y una caja de destino',
  caption: 'Figura 1 · origen → destino',
};

export const PERSONA: MuestraPersona = {
  nombre: 'Jeff Aporta',
  detalle: 'Autor del estudio',
};

export const QR: MuestraQr = {
  value: 'https://jeff-aporta.github.io/iswc-ui-kit/',
  etiqueta: 'QR de la LIB',
};

/** Las etiquetas del pie de la vista (los chips). */
export const ETIQUETAS: readonly string[] = ['Vanilla', 'Deno', 'Zod', 'SCSS'];
