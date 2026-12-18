// @contexto INDICE.md · src/components/integraciones/README.md
/**
 * integration-catalog.ts — la lógica pura del catálogo de integraciones: la ficha normalizada, los
 * filtros (país, categoría y estado) y las etiquetas que se ven.
 *
 * Aquí no hay DOM ni base de datos: son funciones que se prueban sin navegador.
 */

/** La ficha de una integración (la fila de la tabla `integraciones`). */
export type Integration = { id: string; proveedor: string; pais: string; categoria: string; estado: string; descripcion: string; version: string; documentacion: string; secretRef: string; };

/** Los tres filtros del catálogo. */
export type FilterIntegrations = { pais: string; categoria: string; estado: string; };

/** Los estados que puede tener una integración. */
export const STATES_INTEGRATION = ['activa', 'pendiente', 'error'] as const;

/** La integración vacía (la que se usa cuando no hay dato). */
export const INTEGRATION_EMPTY: Integration = {
  id: '',
  proveedor: '',
  pais: '',
  categoria: '',
  estado: 'pendiente',
  descripcion: '',
  version: '',
  documentacion: '',
  secretRef: '',
};

/** Los nombres de los países que salen en el catálogo (el código ISO de dos letras). */
export const PAISES: Record<string, string> = {
  CO: 'Colombia',
  MX: 'México',
  US: 'Estados Unidos',
  PE: 'Perú',
  AR: 'Argentina',
  CL: 'Chile',
  EC: 'Ecuador',
  UY: 'Uruguay',
  BR: 'Brasil',
  Is: 'España',
};

/** Los nombres de las categorías de integración. */
export const Categories: Record<string, string> = {
  delivery: 'Delivery',
  pagos: 'Pagos',
  facturacion: 'Facturación',
  contabilidad: 'Contabilidad',
  marketing: 'Marketing',
  inventario: 'Inventario',
};

/** Los nombres de los estados de la integración. */
export const States: Record<string, string> = {
  activa: 'Activa',
  pendiente: 'Pendiente',
  error: 'Con error',
};

/** Limpia un texto (recorta los espacios de los dos lados). */
function limpio(valor: unknown): string {
  return valor == null ? '' : String(valor).trim();
}

/** Normaliza la ficha de una integración (lo que llega de la base de datos o de la propiedad). */
export function normalizeIntegration(grossTotal: Partial<Integration> | null | undefined): Integration {
  if (!grossTotal) return { ...INTEGRATION_EMPTY };
  return {
    id: limpio(grossTotal.id),
    proveedor: limpio(grossTotal.proveedor),
    pais: limpio(grossTotal.pais).toUpperCase(),
    categoria: limpio(grossTotal.categoria).toLowerCase(),
    estado: limpio(grossTotal.estado).toLowerCase() || INTEGRATION_EMPTY.estado,
    descripcion: limpio(grossTotal.descripcion),
    version: limpio(grossTotal.version),
    documentacion: limpio(grossTotal.documentacion),
    secretRef: limpio(grossTotal.secretRef),
  };
}

/** Normaliza una lista de integraciones (descarta las que no tienen id). */
export function normalizeIntegrations(lista: Partial<Integration>[] | null | undefined): Integration[] {
  if (!Array.isArray(lista)) return [];
  const salida: Integration[] = [];
  for (const grossTotal of lista) {
    const integracion = normalizeIntegration(grossTotal);
    if (!integracion.id) continue;
    salida.push(integracion);
  }
  return salida;
}

/** Los países que hay en la lista (sin repetir, en el orden en que aparecen). */
export function presentCountries(lista: Integration[]): string[] {
  const salida: string[] = [];
  for (const integracion of lista) {
    if (!integracion.pais) continue;
    if (salida.includes(integracion.pais)) continue;
    salida.push(integracion.pais);
  }
  return salida;
}

/** Las categorías que hay en la lista (sin repetir, en el orden en que aparecen). */
export function categoriesPresent(lista: Integration[]): string[] {
  const salida: string[] = [];
  for (const integracion of lista) {
    if (!integracion.categoria) continue;
    if (salida.includes(integracion.categoria)) continue;
    salida.push(integracion.categoria);
  }
  return salida;
}

/** Los estados que hay en la lista (sin repetir, en el orden en que aparecen). */
export function statesPresent(lista: Integration[]): string[] {
  const salida: string[] = [];
  for (const integracion of lista) {
    if (!integracion.estado) continue;
    if (salida.includes(integracion.estado)) continue;
    salida.push(integracion.estado);
  }
  return salida;
}

/** El filtro vacío (el que deja ver todo). */
export function filterEmpty(): FilterIntegrations {
  return { pais: '', categoria: '', estado: '' };
}

/** `true` cuando el filtro deja ver todo (no hay nada filtrado). */
export function withoutFilter(filtro: FilterIntegrations): boolean {
  return !filtro.pais && !filtro.categoria && !filtro.estado;
}

/** Las integraciones que pasan el filtro (país, categoría y estado). */
export function filterIntegrations(lista: Integration[], filtro: FilterIntegrations): Integration[] {
  const pais = limpio(filtro?.pais);
  const categoria = limpio(filtro?.categoria);
  const estado = limpio(filtro?.estado);
  return lista.filter((integracion) => {
    if (pais && integracion.pais !== pais) return false;
    if (categoria && integracion.categoria !== categoria) return false;
    if (estado && integracion.estado !== estado) return false;
    return true;
  });
}

/** La integración que hay en la lista por su id (`null` si no está). */
export function integrationById(lista: Integration[], id: string): Integration | null {
  return lista.find((integracion) => integracion.id === id) ?? null;
}

/** El nombre del país (el código si no se conoce). */
export function CountryLabel(pais: string): string {
  const codigo = limpio(pais).toUpperCase();
  if (!codigo) return '';
  return PAISES[codigo] ?? codigo;
}

/** El nombre de la categoría (la categoría si no se conoce). */
export function CategoryLabel(categoria: string): string {
  const clave = limpio(categoria).toLowerCase();
  if (!clave) return '';
  return Categories[clave] ?? clave.charAt(0).toUpperCase() + clave.slice(1);
}

/** El nombre del estado (el estado si no se conoce). */
export function StateLabel(estado: string): string {
  const clave = limpio(estado).toLowerCase();
  if (!clave) return '';
  return States[clave] ?? clave.charAt(0).toUpperCase() + clave.slice(1);
}
