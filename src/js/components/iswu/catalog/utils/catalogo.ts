// @contexto INDICE.md · src/components/catalog/README.md
/**
 * catalogo.ts — las reglas del catálogo de productos (SIN DOM): normalizar el texto de búsqueda,
 * sacar las categorías y filtrar lo que se ve.
 *
 * Es la UNICA implementación de estas reglas: el componente las usa y las pruebas las comprueban
 * sin necesidad de un navegador.
 */
import type { ProductoCatalogo } from '../schemas/catalog-grid.schemas.js';

/** El texto en minúsculas y sin tildes (para que la búsqueda no dependa de cómo se escribió). */
export function normalizarTexto(texto: string): string {
  return String(texto ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/** Las categorías de los productos, en el orden en que aparecen y sin repetir. */
export function categoriasDe(productos: readonly ProductoCatalogo[]): string[] {
  const vistas: string[] = [];
  for (const producto of productos) {
    const categoria = String(producto?.categoria ?? '').trim();
    if (!categoria) continue;
    if (vistas.includes(categoria)) continue;
    vistas.push(categoria);
  }
  return vistas;
}

/**
 * Los productos que se ven: los de la categoría elegida (si la hay) y los que coinciden con el
 * texto buscado (en el nombre, en la descripción y en la categoría).
 */
export function filtrarProductos(
  productos: readonly ProductoCatalogo[],
  busqueda: string,
  categoria: string,
): ProductoCatalogo[] {
  const texto = normalizarTexto(busqueda);
  const cat = String(categoria ?? '').trim();
  return (productos ?? []).filter((producto) => {
    if (!producto) return false;
    if (cat && String(producto.categoria ?? '').trim() !== cat) return false;
    if (!texto) return true;
    const heno = normalizarTexto(`${producto.nombre ?? ''} ${producto.descripcion ?? ''} ${producto.categoria ?? ''}`);
    return heno.includes(texto);
  });
}
