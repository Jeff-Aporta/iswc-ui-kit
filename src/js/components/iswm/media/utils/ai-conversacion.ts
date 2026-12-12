// @contexto INDICE.md · src/components/media/README.md
/**
 * ai-conversacion.ts — la conversación del panel de IA: lo que pregunta la persona y lo que responde
 * el asistente (con su serie, para el gráfico).
 *
 * Los datos viven en la base de datos del navegador (el motor de DER: IndexedDB con `localStorage`
 * como respaldo), importado por CDN con el SHA pinado. Una fila por mensaje:
 *
 *   id      el identificador del mensaje (la clave primaria).
 *   clave   la conversación a la que pertenece («principal» por defecto).
 *   rol     `persona` (la pregunta) o `asistente` (la respuesta).
 *   texto   lo que se dijo.
 *   series  la serie de la respuesta (JSON); vacía si la respuesta no trae gráfico.
 *   fecha   el momento (epoch en milisegundos).
 *
 * El motor se carga LAZILY (import dinámico): una herramienta que no abre el panel no pide el DER.
 */
import { motorDer, type MotorDer } from '../../../../base/der-navegador.js';
import type { AiMensaje, AiSerie } from '../schemas/ai-tool.schemas.js';

/** Las columnas de la fila (un mensaje de la conversación). */
const COLUMNAS = {
  id: { type: 'string', pk: true, length: 40 },
  clave: { type: 'string', length: 40 },
  rol: { type: 'string', length: 20 },
  texto: { type: 'text' },
  series: { type: 'text' },
  fecha: { type: 'int' },
};

/** La entidad DER de los mensajes de la conversación. */
export const ENTIDADES = [
  { plural: 'mensajes', singular: 'mensaje', schema: { columns: { ...COLUMNAS } } },
];

/** El motor de DER de una base de datos (lo abre la primera vez; el motor es el compartido del plugin). */
export function motor(base: string): Promise<MotorDer> {
  return motorDer(base || 'iswc-ia', ENTIDADES);
}

/** Lee la serie guardada (JSON); si no hay o está rota, la serie vacía. */
function serieDe(texto: unknown): AiSerie[] {
  if (typeof texto !== 'string' || !texto) return [];
  try {
    const lista = JSON.parse(texto);
    if (!Array.isArray(lista)) return [];
    return lista.filter((p): p is AiSerie => !!p && typeof p.etiqueta === 'string' && Number.isFinite(Number(p.valor)))
      .map((p) => ({ etiqueta: p.etiqueta, valor: Number(p.valor) }));
  } catch {
    return [];
  }
}

/** Los mensajes de una conversación, del más antiguo al más reciente. */
export async function listarMensajes(base: string, clave: string): Promise<AiMensaje[]> {
  const m = await motor(base);
  const filas = await m.listar('mensajes');
  return filas
    .filter((f) => String(f['clave'] ?? '') === clave)
    .map((f) => ({
      id: String(f['id'] ?? ''),
      rol: f['rol'] === 'persona' ? ('persona' as const) : ('asistente' as const),
      texto: String(f['texto'] ?? ''),
      series: serieDe(f['series']),
      fecha: Number(f['fecha'] ?? 0),
    }))
    .sort((a, b) => a.fecha - b.fecha);
}

/** Guarda un mensaje de la conversación y devuelve el mensaje guardado. */
export async function guardarMensaje(base: string, clave: string, mensaje: Omit<AiMensaje, 'id'> & { id?: string }): Promise<AiMensaje> {
  const m = await motor(base);
  const id = mensaje.id ?? `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const fila = {
    id,
    clave,
    rol: mensaje.rol,
    texto: mensaje.texto,
    series: JSON.stringify(mensaje.series ?? []),
    fecha: mensaje.fecha ?? Date.now(),
  };
  await m.insertar('mensajes', fila);
  return { id, rol: mensaje.rol, texto: mensaje.texto, series: mensaje.series ?? [], fecha: fila.fecha };
}

/** Borra todos los mensajes de una conversación (la deja como estaba). */
export async function borrarConversacion(base: string, clave: string): Promise<void> {
  const m = await motor(base);
  const filas = await m.listar('mensajes');
  for (const f of filas) {
    if (String(f['clave'] ?? '') !== clave) continue;
    await m.eliminar('mensajes', String(f['id'] ?? ''));
  }
}
