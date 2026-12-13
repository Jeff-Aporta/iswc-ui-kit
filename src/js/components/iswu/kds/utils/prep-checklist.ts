// @contexto INDICE.md · src/components/kds/README.md
/**
 * prep-checklist.ts — las reglas del checklist de preparación (SIN DOM): cómo se normalizan los puntos de una
 * receta, cómo se ordenan, cuántos están hechos y cómo se marca uno.
 *
 * Es la UNICA implementación de estas reglas: el componente las usa y las pruebas las comprueban sin
 * necesidad de un navegador.
 */
import type { PrepPoint, PrepRecipe } from '../schemas/prep-checklist.schemas.js';

/** Un texto (lo que sea) como cadena limpia. */
function texto(valor: unknown): string {
  return String(valor ?? '').trim();
}

/** Un número (lo que no es número, cero). */
function numero(valor: unknown): number {
  const n = Number(valor);
  return Number.isFinite(n) ? n : 0;
}

/** Un sí o un no (los valores de la base de datos y los de la propiedad). */
function booleano(valor: unknown): boolean {
  if (typeof valor === 'boolean') return valor;
  if (typeof valor === 'number') return valor !== 0;
  const texto_ = texto(valor).toLowerCase();
  return texto_ === 'si' || texto_ === 'sí' || texto_ === 'true' || texto_ === '1' || texto_ === 'hecho';
}

/**
 * Normaliza un punto que llega de la propiedad o de la base de datos: el texto (`text` o `texto`), el
 * orden (`order` u `orden`), lo hecho (`done` o `hecho`) y la nota.
 */
export function normalizarPunto(valor: unknown, indice = 0): PrepPoint | null {
  if (!valor || typeof valor !== 'object') return null;
  const fila = valor as Record<string, unknown>;
  const contenido = texto(fila['text'] ?? fila['texto'] ?? fila['punto'] ?? fila['nombre']);
  if (!contenido) return null;
  const id = texto(fila['id']) || `p${indice + 1}`;
  const orden = numero(fila['order'] ?? fila['orden']);
  const nota = texto(fila['note'] ?? fila['nota']);
  const punto: PrepPoint = {
    id,
    text: contenido,
    done: booleano(fila['done'] ?? fila['hecho']),
    order: Number.isFinite(orden) && orden > 0 ? orden : indice + 1,
  };
  if (nota) punto.note = nota;
  return punto;
}

/**
 * Normaliza la lista de puntos de una receta: quita lo que no es punto y deja cada uno con su id, su
 * texto, su orden y su nota.
 */
export function normalizarPuntos(valor: unknown): PrepPoint[] {
  if (!Array.isArray(valor)) return [];
  const puntos: PrepPoint[] = [];
  for (const [indice, item] of valor.entries()) {
    const punto = normalizarPunto(item, indice);
    if (punto) puntos.push(punto);
  }
  return puntos;
}

/**
 * Normaliza una receta que llega como objeto: su id, el nombre del plato y sus puntos (si los puntos
 * vienen aparte, se le pueden pasar).
 */
export function normalizarReceta(valor: unknown, puntos: unknown = undefined): PrepRecipe | null {
  if (!valor || typeof valor !== 'object') return null;
  const fila = valor as Record<string, unknown>;
  const lista = puntos === undefined ? normalizarPuntos(fila['points'] ?? fila['puntos']) : normalizarPuntos(puntos);
  const dish = texto(fila['dish'] ?? fila['plato'] ?? fila['nombre']);
  if (!dish && !lista.length) return null;
  return { id: texto(fila['id']), dish, points: lista };
}

/** Los puntos de una receta, en orden (el del `orden`, y a igualdad, el del texto). */
export function ordenarPuntos(puntos: readonly PrepPoint[]): PrepPoint[] {
  return [...puntos].sort((a, b) => (a.order - b.order) || a.text.localeCompare(b.text));
}

/** Cuántos puntos de la receta están hechos. */
export function contarHechos(puntos: readonly PrepPoint[]): number {
  let hechos = 0;
  for (const punto of puntos) if (punto.done) hechos += 1;
  return hechos;
}

/** Si la receta está completa (todos sus puntos hechos). */
export function estaCompleta(puntos: readonly PrepPoint[]): boolean {
  return puntos.length > 0 && contarHechos(puntos) === puntos.length;
}

/**
 * Marca un punto (o lo desmarca): devuelve la lista nueva. Si el punto no existe, la lista no cambia.
 */
export function marcarPunto(puntos: readonly PrepPoint[], id: string, hecho?: boolean): PrepPoint[] {
  let cambio = false;
  const nuevos = puntos.map((punto) => {
    if (punto.id !== id) return punto;
    const done = hecho === undefined ? !punto.done : hecho;
    if (done === punto.done) return punto;
    cambio = true;
    return { ...punto, done };
  });
  return cambio ? nuevos : [...puntos];
}

/** Los puntos de una receta que están en las filas de la base de datos (los de la receta pedida). */
export function puntosDeReceta(filas: readonly Record<string, unknown>[], recetaId: string): PrepPoint[] {
  const deLa = filas.filter((fila) => texto(fila['recetaId'] ?? fila['receta_id']) === recetaId);
  return ordenarPuntos(normalizarPuntos(deLa));
}
