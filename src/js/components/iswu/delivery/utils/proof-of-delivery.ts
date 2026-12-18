// @contexto INDICE.md · src/components/delivery/README.md
/**
 * proof-of-delivery.ts — las reglas de la prueba de una entrega (NO DOM): limpiar el código que está escrito, saber
 * si coincide con el esperado y preparar la evidencia (la foto) que se guarda con la entrega cerrada.
 *
 * Estas reglas viven aquí (y no en el componente) para que las pruebas puedan comprobarlas sin navegador.
 */
import { type ProofEvidence } from '../schemas.ts';

/** Cuántos dígitos tiene el código de la entrega. */
export const CODE_LENGTH = 4;

/** La evidencia más larga que se guarda en la base de datos del navegador (si la foto es más larga se guarda el nombre). */
export const MAX_EVIDENCE = 20000;

/** Un texto limpio (sin los espacios de sobra). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/**
 * El código que está escrito, limpio: solo dígitos y nunca más de cuatro.
 * ('1 2 3 4' y 1234 son el mismo código).
 */
export function normalizeCode(value: unknown): string {
  return str(value).replace(/\D/g, '').slice(0, CODE_LENGTH);
}

/** `true` cuando el código tiene los cuatro dígitos que necesita. */
export function codeIsComplete(value: unknown): boolean {
  return normalizeCode(value).length === CODE_LENGTH;
}

/**
 * `true` cuando el código que está escrito es el esperado.
 * Un código esperado que no sea de cuatro dígitos nunca coincide: sin el código esperado la entrega sigue abierta.
 */
export function codeMatches(entered: unknown, expected: unknown): boolean {
  const esperado = normalizeCode(expected);
  if (esperado.length !== CODE_LENGTH) return false;
  return normalizeCode(entered) === esperado;
}

/**
 * La foto de la evidencia, limpia: con su nombre, su tipo, su tamaño y su URL (una URL o una data URL).
 * Una foto que no se conoce (nada) es `null`.
 */
export function normalizeEvidence(value: unknown): ProofEvidence | null {
  if (value == null) return null;
  if (typeof value === 'string') {
    const url = value.trim();
    if (!url) return null;
    return { name: nameOf(url), type: '', size: 0, url };
  }
  if (typeof value !== 'object') return null;
  const fila = value as Record<string, unknown>;
  const url = str(fila['url'] ?? fila['foto'] ?? fila['src']);
  if (!url) return null;
  const size = Number(fila['size'] ?? fila['tamano'] ?? 0);
  return {
    name: str(fila['name'] ?? fila['nombre']) || nameOf(url),
    type: str(fila['type'] ?? fila['tipo']),
    size: Number.isFinite(size) && size > 0 ? Math.trunc(size) : 0,
    url,
  };
}

/** El nombre de una foto que viene de una URL (la última pieza de la ruta; una data URL no tiene nombre). */
function nameOf(url: string): string {
  if (url.startsWith('data:')) return 'evidencia';
  const limpio = url.split('?')[0] ?? '';
  const partes = limpio.split('/');
  const ultimo = partes[partes.length - 1] ?? '';
  return ultimo || 'evidencia';
}

/**
 * Lo que se guarda en la base de datos del navegador con la entrega cerrada: la foto (mientras quepa) y su nombre.
 */
export function evidenceForDb(evidence: ProofEvidence | null): { evidencia: string; evidenciaNombre: string } {
  if (!evidence) return { evidencia: '', evidenciaNombre: '' };
  const evidencia = evidence.url.length <= MAX_EVIDENCE ? evidence.url : '';
  return { evidencia, evidenciaNombre: evidence.name };
}
