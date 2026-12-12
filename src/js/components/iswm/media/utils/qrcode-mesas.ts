// @contexto INDICE.md · src/components/media/README.md
/**
 * qrcode-mesas.ts — las mesas y las cajas del QR: su enlace, su caducidad y su revocación.
 *
 * Los datos viven en la base de datos del navegador (el motor de DER: IndexedDB con `localStorage`
 * como respaldo), importado por CDN con el SHA pinado. Una fila por mesa o por caja:
 *
 *   id        el código de la mesa o de la caja (la clave primaria).
 *   etiqueta  el nombre visible («Mesa 7»).
 *   url       el enlace que codifica el QR.
 *   caduca    la caducidad (epoch en milisegundos; 0 = sin caducidad).
 *   revocado  1 = el QR está revocado (caduca), 0 = vivo.
 *
 * El motor se carga LAZILY (import dinámico): un QR de contenido libre no pide el DER.
 */

/** La tabla donde vive cada modo del QR. */
export type TablaQr = 'mesas' | 'cajas';

/** Una fila de la base de datos del navegador: la mesa o la caja del QR. */
export type RegistroQr = {
  id: string;
  etiqueta?: string;
  url?: string;
  caduca?: number;
  revocado?: number;
};

/** Las columnas de la fila (las mismas en las dos tablas). */
const COLUMNAS = {
  id: { type: 'string', pk: true, length: 40 },
  etiqueta: { type: 'string', length: 60 },
  url: { type: 'string', length: 200 },
  caduca: { type: 'int' },
  revocado: { type: 'int' },
};

/** Las entidades DER de las mesas y de las cajas. */
export const ENTIDADES = [
  { plural: 'mesas', singular: 'mesa', schema: { columns: { ...COLUMNAS } } },
  { plural: 'cajas', singular: 'caja', schema: { columns: { ...COLUMNAS } } },
];

/** El motor de DER del navegador (lo abre la primera vez, por base de datos). */
type Motor = {
  abrir(): Promise<void>;
  obtener(tabla: string, pk: string): Promise<RegistroQr | null>;
  actualizar(tabla: string, pk: string, cambios: Record<string, unknown>): Promise<unknown>;
  insertar(tabla: string, fila: Record<string, unknown>): Promise<unknown>;
};

type ModuloDer = {
  crearMotorNavegador(cfg: { base: string; entidades: unknown[] }): Motor;
};

/** Un motor por base de datos (se reutiliza entre componentes de la misma base). */
const motores = new Map<string, Promise<Motor>>();

/** El motor de DER de una base de datos (lo abre la primera vez). */
export function motor(base: string): Promise<Motor> {
  const nombre = base || 'iswc-qrcode';
  let p = motores.get(nombre);
  if (!p) {
    p = (async (): Promise<Motor> => {
      const mod = (await import('@der/navegador')) as ModuloDer;
      const m = mod.crearMotorNavegador({ base: nombre, entidades: ENTIDADES });
      await m.abrir();
      return m;
    })();
    motores.set(nombre, p);
  }
  return p;
}

/** Lee la mesa o la caja del QR (`null` si no hay fila con ese código). */
export async function leerRegistro(base: string, tabla: TablaQr, codigo: string): Promise<RegistroQr | null> {
  if (!codigo) return null;
  const m = await motor(base);
  const fila = await m.obtener(tabla, codigo);
  return fila ?? null;
}

/**
 * Revoca (o restaura) el QR de una mesa o de una caja: deja la fila en la base de datos del navegador
 * con `revocado` a 1 (o a 0). Si la fila no existe, se crea con los datos que se le pasan.
 */
export async function guardarRevocacion(
  base: string,
  tabla: TablaQr,
  codigo: string,
  revocado: boolean,
  datos: { etiqueta?: string; url?: string; caduca?: number } = {},
): Promise<void> {
  if (!codigo) return;
  const m = await motor(base);
  const fila = await m.obtener(tabla, codigo);
  const cambios = { revocado: revocado ? 1 : 0 };
  if (fila) {
    await m.actualizar(tabla, codigo, cambios);
    return;
  }
  await m.insertar(tabla, {
    id: codigo,
    etiqueta: datos.etiqueta ?? '',
    url: datos.url ?? '',
    caduca: datos.caduca ?? 0,
    ...cambios,
  });
}
