// @contexto INDICE.md · agents/skills/README.md
/**
 * seguir-panel.ts — un panel anclado sigue DENTRO de la ventana cuando cambia de tamaño él mismo.
 *
 * Los desplegables se colocan al abrir y cuando se mueve la página; pero si su contenido crece (se abre «Ajustar»,
 * llegan opciones, se filtra una lista) el sitio calculado ya no vale y el panel se sale. Cada componente lo llama
 * justo antes de `computePosition`: es idempotente y se va con el panel, no hay nada que soltar.
 */
type Seguido = { recolocar: () => void; ancho: number; alto: number };

/** Aire mínimo contra el borde de la ventana. */
const MARGEN = 4;

/** Si el panel quedó asomado fuera de la ventana y cabe en ella, lo mete: en ventanas mínimas ningún lado del ancla alcanza. */
export function encajar(panel: HTMLElement): void {
  const r = panel.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const mover = (desde: number, hasta: number, tope: number): number => {
    const sobra = Math.min(0, tope - MARGEN - hasta);
    return desde + sobra < MARGEN ? MARGEN - desde : sobra;
  };
  const x = mover(r.left, r.right, innerWidth);
  const y = mover(r.top, r.bottom, innerHeight);
  if (Math.abs(x) >= 1) panel.style.left = `${(parseFloat(panel.style.left) || 0) + x}px`;
  if (Math.abs(y) >= 1) panel.style.top = `${(parseFloat(panel.style.top) || 0) + y}px`;
}

const seguidos = new WeakMap<Element, Seguido>();
let vigia: ResizeObserver | null = null;

/** Recoloca el panel cada vez que cambie de tamaño a la vista. */
export function seguirPanel(panel: HTMLElement, recolocar: () => void): void {
  const ya = seguidos.get(panel);
  if (ya) {
    ya.recolocar = recolocar;
    return;
  }
  if (typeof ResizeObserver !== 'function') return;
  vigia ??= new ResizeObserver((entradas) => {
    for (const { target } of entradas) {
      const s = seguidos.get(target);
      const { width, height } = target.getBoundingClientRect();
      // Cerrado (sin caja) se olvida la medida: al volver a abrir se coloca otra vez.
      const igual = !!s && Math.abs(s.ancho - width) < 1 && Math.abs(s.alto - height) < 1;
      if (!s || igual) continue;
      s.ancho = width;
      s.alto = height;
      if (!width || !height) continue;
      // Unos componentes colocan en el acto y otros en el cuadro siguiente: se encaja después de los dos.
      requestAnimationFrame(() => {
        if (!target.isConnected) return;
        s.recolocar();
        requestAnimationFrame(() => encajar(target as HTMLElement));
      });
    }
  });
  seguidos.set(panel, { recolocar, ancho: 0, alto: 0 });
  vigia.observe(panel);
}
