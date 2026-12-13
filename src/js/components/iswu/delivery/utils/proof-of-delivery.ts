// @contexto INDICE.md · src/components/delivery/README.md
/**
 * proof-of-delivery.ts — the rules of the proof of a delivery (NO DOM): clean the code that is written, know if it
 * matches the expected one, and prepare the evidence (the photo) that is saved with the closed delivery.
 *
 * These rules live here (and not in the component) so the tests can check them without a browser.
 */
import type { ProofEvidence } from '../schemas/proof-of-delivery.schemas.js';

/** How many digits the delivery code has. */
export const CODIGO_LONGITUD = 4;

/** The longest evidence that is saved in the browser database (the name is saved when the photo is longer). */
export const EVIDENCIA_MAXIMO = 20000;

/** A clean text (without the extra spaces). */
function str(value: unknown): string {
  return String(value ?? '').trim();
}

/**
 * The code that is written, clean: only digits and never more than four.
 * ('1 2 3 4' and 1234 are the same code).
 */
export function normalizeCode(value: unknown): string {
  return str(value).replace(/\D/g, '').slice(0, CODIGO_LONGITUD);
}

/** `true` when the code has the four digits it needs. */
export function codeIsComplete(value: unknown): boolean {
  return normalizeCode(value).length === CODIGO_LONGITUD;
}

/**
 * `true` when the code that is written is the expected one.
 * An expected code that is not a four-digit code never matches: without the expected code the delivery stays open.
 */
export function codeMatches(entered: unknown, expected: unknown): boolean {
  const esperado = normalizeCode(expected);
  if (esperado.length !== CODIGO_LONGITUD) return false;
  return normalizeCode(entered) === esperado;
}

/**
 * The photo of the evidence, clean: with its name, its type, its size and its URL (a URL or a data URL).
 * A photo that is not known (nothing) is `null`.
 */
export function normalizeEvidence(value: unknown): ProofEvidence | null {
  if (value == null) return null;
  if (typeof value === 'string') {
    const url = value.trim();
    if (!url) return null;
    return { name: nombreDe(url), type: '', size: 0, url };
  }
  if (typeof value !== 'object') return null;
  const fila = value as Record<string, unknown>;
  const url = str(fila['url'] ?? fila['foto'] ?? fila['src']);
  if (!url) return null;
  const size = Number(fila['size'] ?? fila['tamano'] ?? 0);
  return {
    name: str(fila['name'] ?? fila['nombre']) || nombreDe(url),
    type: str(fila['type'] ?? fila['tipo']),
    size: Number.isFinite(size) && size > 0 ? Math.trunc(size) : 0,
    url,
  };
}

/** The name of a photo that comes from a URL (the last piece of the path; a data URL has no name). */
function nombreDe(url: string): string {
  if (url.startsWith('data:')) return 'evidencia';
  const limpio = url.split('?')[0] ?? '';
  const partes = limpio.split('/');
  const ultimo = partes[partes.length - 1] ?? '';
  return ultimo || 'evidencia';
}

/**
 * What is saved in the browser database with the closed delivery: the photo (while it fits) and its name.
 */
export function evidenceForDb(evidence: ProofEvidence | null): { evidencia: string; evidenciaNombre: string } {
  if (!evidence) return { evidencia: '', evidenciaNombre: '' };
  const evidencia = evidence.url.length <= EVIDENCIA_MAXIMO ? evidence.url : '';
  return { evidencia, evidenciaNombre: evidence.name };
}
