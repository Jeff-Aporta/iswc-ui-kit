// @contexto INDICE.md · src/js/components/iswu/crm/README.md
/**
 * coupon-list.ts — las reglas de la lista de cupones (NO DOM): limpiar los cupones y los canjes, calcular el
 * estado de un cupon (vigencia y usos), su numero de usos, los canjes que le tocan y el filtrado de la lista.
 *
 * Estas reglas viven aqui (y no en el componente) para que las pruebas las comprueben sin navegador.
 */
import type { CanjeFila, CouponFila, CouponFiltros } from '../schemas/coupon-list.schemas.js';

/** Los estados que puede tener un cupon. */
export const ESTADOS_CUPON = ['activo', 'programado', 'vencido', 'agotado', 'pausado', 'cancelado'] as const;

/** Un estado de cupon. */
export type EstadoCoupon = (typeof ESTADOS_CUPON)[number];

/** Los estados de un canje que NO cuentan (el canje se anulo). */
export const CANJES_ANULADOS = ['anulado', 'anulada', 'cancelado', 'cancelada', 'reembolsado', 'reembolsada'] as const;

/** Un texto limpio (sin los espacios de mas). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/** Un numero (cero cuando no es un numero). */
function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** El dia de una fecha (los diez primeros caracteres: `2026-12-13` de `2026-12-13 18:40`). */
export function diaDe(value: unknown): string {
  const texto = str(value);
  return texto.length > 10 ? texto.slice(0, 10) : texto;
}

/** El dia de hoy (YYYY-MM-DD). */
export function hoyDe(value: unknown, now = new Date()): string {
  const texto = diaDe(value);
  if (texto) return texto;
  const mes = String(now.getMonth() + 1).padStart(2, '0');
  const dia = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${mes}-${dia}`;
}

/** El cupon de una fila de la base de datos. */
export function cuponDeFila(fila: Record<string, unknown>): CouponFila {
  return {
    id: str(fila['id']),
    codigo: str(fila['codigo']),
    nombre: str(fila['nombre']),
    tipoDescuento: str(fila['tipoDescuento'] ?? fila['tipo_descuento']),
    valor: num(fila['valor']),
    vigenciaDesde: diaDe(fila['vigenciaDesde'] ?? fila['vigencia_desde']),
    vigenciaHasta: diaDe(fila['vigenciaHasta'] ?? fila['vigencia_hasta']),
    maxUsos: num(fila['maxUsos'] ?? fila['max_usos']),
    usos: num(fila['usos']),
    estado: str(fila['estado']),
    clienteId: str(fila['clienteId'] ?? fila['cliente_id']),
  };
}

/** El canje de una fila de la base de datos. */
export function canjeDeFila(fila: Record<string, unknown>): CanjeFila {
  return {
    id: str(fila['id']),
    cupon: str(fila['cupon']),
    clienteId: str(fila['clienteId'] ?? fila['cliente_id']),
    fecha: str(fila['fecha']),
    valor: num(fila['valor']),
    estado: str(fila['estado']),
  };
}

/**
 * Los cupones, limpios: vienen como un arreglo o como el texto JSON de un arreglo.
 * Un cupon sin codigo y sin id no existe y el que se repite conserva solo el primero.
 */
export function normalizarCupones(raw: unknown): CouponFila[] {
  let lista = raw;
  if (typeof lista === 'string') {
    const texto = lista.trim();
    if (!texto) return [];
    try {
      lista = JSON.parse(texto);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(lista)) return [];
  const out: CouponFila[] = [];
  const vistos = new Set<string>();
  for (const item of lista) {
    if (!item || typeof item !== 'object') continue;
    const fila = item as Record<string, unknown>;
    const cupon = cuponDeFila(fila);
    if (!cupon.id && !cupon.codigo) continue;
    const clave = cupon.id || cupon.codigo;
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    out.push(cupon);
  }
  return out;
}

/**
 * Los canjes, limpios: vienen como un arreglo o como el texto JSON de un arreglo.
 * Un canje sin id no existe y el que se repite conserva solo el primero.
 */
export function normalizarCanjes(raw: unknown): CanjeFila[] {
  let lista = raw;
  if (typeof lista === 'string') {
    const texto = lista.trim();
    if (!texto) return [];
    try {
      lista = JSON.parse(texto);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(lista)) return [];
  const out: CanjeFila[] = [];
  const vistos = new Set<string>();
  for (const item of lista) {
    if (!item || typeof item !== 'object') continue;
    const fila = item as Record<string, unknown>;
    const canje = canjeDeFila(fila);
    if (!canje.id) continue;
    if (vistos.has(canje.id)) continue;
    vistos.add(canje.id);
    out.push(canje);
  }
  return out;
}

/** `true` cuando el canje NO cuenta (se anulo o se cancelo). */
export function canjeCuenta(estado: unknown): boolean {
  return !CANJES_ANULADOS.includes(str(estado).toLowerCase() as (typeof CANJES_ANULADOS)[number]);
}

/**
 * Los canjes de un cupon (los que lo nombran por su codigo o por su id).
 * Del mas reciente al mas viejo (los que no tienen fecha se quedan al final).
 */
export function canjesDe(cupon: CouponFila, canjes: readonly CanjeFila[]): CanjeFila[] {
  const codigo = cupon.codigo;
  const id = cupon.id;
  if (!codigo && !id) return [];
  const suyos = canjes.filter((canje) => (codigo && canje.cupon === codigo) || (id && canje.cupon === id));
  return [...suyos].sort((a, b) => {
    if (!a.fecha && !b.fecha) return 0;
    if (!a.fecha) return 1;
    if (!b.fecha) return -1;
    return b.fecha.localeCompare(a.fecha);
  });
}

/**
 * Los usos de un cupon: los que declara la fila; si no declara ninguno, se cuentan los canjes que cuentan
 * (los anulados no).
 */
export function usosDe(cupon: CouponFila, canjes: readonly CanjeFila[]): number {
  if (cupon.usos > 0) return cupon.usos;
  return canjesDe(cupon, canjes).filter((canje) => canjeCuenta(canje.estado)).length;
}

/**
 * El estado de un cupon: el que declara la fila (pausado o cancelado) manda; si no, se deduce de la vigencia y
 * de los usos (vencido, agotado, programado o activo).
 */
export function estadoDe(cupon: CouponFila, canjes: readonly CanjeFila[], hoy: string): EstadoCoupon {
  const declarado = cupon.estado.toLowerCase();
  if (declarado.startsWith('paus') || declarado.startsWith('susp') || declarado.startsWith('inactiv')) return 'pausado';
  if (declarado.startsWith('cancel') || declarado.startsWith('anulad')) return 'cancelado';
  const dia = hoyDe(hoy);
  if (cupon.vigenciaHasta && dia > cupon.vigenciaHasta) return 'vencido';
  if (cupon.maxUsos > 0 && usosDe(cupon, canjes) >= cupon.maxUsos) return 'agotado';
  if (cupon.vigenciaDesde && dia < cupon.vigenciaDesde) return 'programado';
  return 'activo';
}

/** La vigencia de un cupon (los dos dias; vacio cuando no tiene). */
export function vigenciaDe(cupon: CouponFila): { desde: string; hasta: string } {
  return { desde: cupon.vigenciaDesde, hasta: cupon.vigenciaHasta };
}

/** Los filtros, limpios (el estado y la busqueda). */
export function normalizarFiltros(raw: unknown): CouponFiltros {
  const fuente = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    estado: str(fuente['estado']),
    busqueda: str(fuente['busqueda']),
  };
}

/** `true` cuando hay algún filtro puesto (el estado o la búsqueda). */
export function filtrosActivos(filtros: CouponFiltros): boolean {
  return filtros.estado !== '' || filtros.busqueda !== '';
}

/**
 * Los cupones que pasan los filtros: el estado es el calculado (no distingue mayúsculas) y la búsqueda mira en el
 * código y en el nombre.
 */
export function filtrarCupones(
  cupones: readonly CouponFila[],
  canjes: readonly CanjeFila[],
  filtros: CouponFiltros,
  hoy: string,
): CouponFila[] {
  const estado = filtros.estado.toLowerCase();
  const busqueda = filtros.busqueda.toLowerCase();
  return cupones.filter((cupon) => {
    if (estado && estadoDe(cupon, canjes, hoy) !== estado) return false;
    if (busqueda) {
      const coincide = cupon.codigo.toLowerCase().includes(busqueda) || cupon.nombre.toLowerCase().includes(busqueda);
      if (!coincide) return false;
    }
    return true;
  });
}

/** La lista va por código (de la A a la Z); los que no tienen código se quedan al final. */
export function ordenarPorCodigo(cupones: readonly CouponFila[]): CouponFila[] {
  return [...cupones].sort((a, b) => {
    if (!a.codigo && !b.codigo) return 0;
    if (!a.codigo) return 1;
    if (!b.codigo) return -1;
    return a.codigo.localeCompare(b.codigo);
  });
}

/** Los estados que hay en la lista (los del filtro). */
export function estadosDe(cupones: readonly CouponFila[], canjes: readonly CanjeFila[], hoy: string): string[] {
  const vistos = new Set<string>();
  for (const cupon of cupones) vistos.add(estadoDe(cupon, canjes, hoy));
  return [...vistos].sort((a, b) => a.localeCompare(b));
}
