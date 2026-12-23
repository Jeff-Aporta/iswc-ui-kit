// @contexto INDICE.md · agents/skills/README.md
/**
 * foco-buscador.ts — la regla ÚNICA del kit para el foco del buscador de un panel al abrirse.
 *
 * En táctil, enfocar un `<input>` al abrir saca el teclado del celular y tapa la lista: la persona quería elegir, no
 * escribir. Por eso un panel con buscador solo se lo da al buscador si:
 *   - el puntero principal es fino (`matchMedia('(pointer: fine)')`: ratón, trackpad), o
 *   - el panel se abrió con el teclado (Enter, Espacio o flecha sobre el disparador).
 * En cualquier otro caso (táctil) el foco queda en la lista y el buscador solo lo toma quien lo toca.
 *
 * Todo panel del kit con buscador y foco al abrir usa `debeEnfocarBuscador()`; no se repite la condición en cada pieza.
 */

/** ¿El puntero principal es fino (ratón, trackpad)? En táctil (`pointer: coarse`) es falso. */
export function punteroFino(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches;
}

/** ¿Un `click` lo originó el teclado? Enter/Espacio sobre un botón disparan `click` con `detail === 0`. */
export function clickDeTeclado(e: Event): boolean {
  return e.type === 'click' && (e as UIEvent).detail === 0;
}

/** ¿Debe el buscador tomar el foco al abrirse el panel? `abiertoConTeclado`: se abrió con Enter/Espacio/flecha. */
export function debeEnfocarBuscador(abiertoConTeclado = false): boolean {
  return abiertoConTeclado || punteroFino();
}
