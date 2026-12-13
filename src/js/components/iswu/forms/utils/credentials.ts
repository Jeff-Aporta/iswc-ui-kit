// @contexto INDICE.md · src/components/forms/README.md
/**
 * credentials.ts — reglas de la credencial: la cola que se ve sin mirar y si se puede guardar.
 */

/**
 * Los ultimos caracteres de la credencial (para reconocerla sin verla).
 * Con la credencial en claro no se muestra cola; si es muy corta, tampoco.
 */
export function colaMascarada(valor: string, visible: boolean): string {
  const credencial = String(valor ?? '');
  if (visible) return '';
  if (credencial.length <= 4) return '';
  return `••••${credencial.slice(-4)}`;
}

/** Se puede guardar cuando hay credencial y hay integracion donde guardarla. */
export function puedeGuardar(valor: string, integracion: string): boolean {
  return Boolean(String(valor ?? '').trim()) && Boolean(String(integracion ?? '').trim());
}
