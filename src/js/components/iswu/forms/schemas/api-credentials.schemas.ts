// @contexto INDICE.md · src/components/forms/README.md
/**
 * api-credentials.schemas.ts — tipos de `<iswc-api-credentials>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ApiCredentialsEventos = {
  'iswc-credential-save': { integration: string; actualizado: string };
  'iswc-credential-copy': { ok: boolean };
  'iswc-credential-error': { message: string };
  'iswc-credential-input': { length: number };
  'iswc-credential-change': { length: number };
};
