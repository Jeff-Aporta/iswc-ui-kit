// @contexto INDICE.md · src/components/integraciones/README.md
/**
 * integration-catalog.ts — la lógica pura del catálogo de integraciones: la ficha normalizada, los
 * filtros (país, categoría y estado) y las etiquetas que se ven.
 *
 * Aquí no hay DOM ni base de datos: son funciones que se prueban sin navegador.
 */

/** La ficha de una integración (la fila de la tabla `integraciones`). */
export type Integracion = {
  id: string;
  proveedor: string;
  pais: string;
  categoria: string;
  estado: string;
  descripcion: string;
  version: string;
  documentacion: string;
  secretRef: string;
};

/** Los tres filtros del catálogo. */
export type FiltroIntegraciones = {
  pais: string;
  categoria: string;
  estado: string;
};

/** Los estados que puede tener una integración. */
export const ESTADOS_INTEGRACION = ['activa', 'pendiente', 'error'] as const;

/** La integración vacía (la que se usa cuando no hay dato). */
export const INTEGRACION_VACIA: Integracion = {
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
  ES: 'España',
};

/** Los nombres de las categorías de integración. */
export const CATEGORIAS: Record<string, string> = {
  delivery: 'Delivery',
  pagos: 'Pagos',
  facturacion: 'Facturación',
  contabilidad: 'Contabilidad',
  marketing: 'Marketing',
  inventario: 'Inventario',
};

/** Los nombres de los estados de la integración. */
export const ESTADOS: Record<string, string> = {
  activa: 'Activa',
  pendiente: 'Pendiente',
  error: 'Con error',
};

/** Limpia un texto (recorta los espacios de los dos lados). */
function limpio(valor: unknown): string {
  return valor == null ? '' : String(valor).trim();
}

/** Normaliza la ficha de una integración (lo que llega de la base de datos o de la propiedad). */
export function normalizarIntegracion(bruta: Partial<Integracion> | null | undefined): Integracion {
  if (!bruta) return { ...INTEGRACION_VACIA };
  return {
    id: limpio(bruta.id),
    proveedor: limpio(bruta.proveedor),
    pais: limpio(bruta.pais).toUpperCase(),
    categoria: limpio(bruta.categoria).toLowerCase(),
    estado: limpio(bruta.estado).toLowerCase() || INTEGRACION_VACIA.estado,
    descripcion: limpio(bruta.descripcion),
    version: limpio(bruta.version),
    documentacion: limpio(bruta.documentacion),
    secretRef: limpio(bruta.secretRef),
  };
}

/** Normaliza una lista de integraciones (descarta las que no tienen id). */
export function normalizarIntegraciones(lista: Partial<Integracion>[] | null | undefined): Integracion[] {
  if (!Array.isArray(lista)) return [];
  const salida: Integracion[] = [];
  for (const bruta of lista) {
    const integracion = normalizarIntegracion(bruta);
    if (!integracion.id) continue;
    salida.push(integracion);
  }
  return salida;
}

/** Los países que hay en la lista (sin repetir, en el orden en que aparecen). */
export function paisesPresentes(lista: Integracion[]): string[] {
  const salida: string[] = [];
  for (const integracion of lista) {
    if (!integracion.pais) continue;
    if (salida.includes(integracion.pais)) continue;
    salida.push(integracion.pais);
  }
  return salida;
}

/** Las categorías que hay en la lista (sin repetir, en el orden en que aparecen). */
export function categoriasPresentes(lista: Integracion[]): string[] {
  const salida: string[] = [];
  for (const integracion of lista) {
    if (!integracion.categoria) continue;
    if (salida.includes(integracion.categoria)) continue;
    salida.push(integracion.categoria);
  }
  return salida;
}

/** Los estados que hay en la lista (sin repetir, en el orden en que aparecen). */
export function estadosPresentes(lista: Integracion[]): string[] {
  const salida: string[] = [];
  for (const integracion of lista) {
    if (!integracion.estado) continue;
    if (salida.includes(integracion.estado)) continue;
    salida.push(integracion.estado);
  }
  return salida;
}

/** El filtro vacío (el que deja ver todo). */
export function filtroVacio(): FiltroIntegraciones {
  return { pais: '', categoria: '', estado: '' };
}

/** `true` cuando el filtro deja ver todo (no hay nada filtrado). */
export function sinFiltro(filtro: FiltroIntegraciones): boolean {
  return !filtro.pais && !filtro.categoria && !filtro.estado;
}

/** Las integraciones que pasan el filtro (país, categoría y estado). */
export function filtrarIntegraciones(lista: Integracion[], filtro: FiltroIntegraciones): Integracion[] {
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
export function integracionPorId(lista: Integracion[], id: string): Integracion | null {
  return lista.find((integracion) => integracion.id === id) ?? null;
}

/** El nombre del país (el código si no se conoce). */
export function etiquetaDePais(pais: string): string {
  const codigo = limpio(pais).toUpperCase();
  if (!codigo) return '';
  return PAISES[codigo] ?? codigo;
}

/** El nombre de la categoría (la categoría si no se conoce). */
export function etiquetaDeCategoria(categoria: string): string {
  const clave = limpio(categoria).toLowerCase();
  if (!clave) return '';
  return CATEGORIAS[clave] ?? clave.charAt(0).toUpperCase() + clave.slice(1);
}

/** El nombre del estado (el estado si no se conoce). */
export function etiquetaDeEstado(estado: string): string {
  const clave = limpio(estado).toLowerCase();
  if (!clave) return '';
  return ESTADOS[clave] ?? clave.charAt(0).toUpperCase() + clave.slice(1);
}
