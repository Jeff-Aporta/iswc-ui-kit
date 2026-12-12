// @contexto INDICE.md · src/components/layout/README.md
/**
 * dialog.schemas.ts — tipos de `<iswc-dialog>`.
 */
import type { ModalBaseEventos } from "./modal-base.schemas.js";

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type DialogEventos = ModalBaseEventos & {
  'iswc-dialog-confirm': { trigger: HTMLElement | null };
  'iswc-dialog-cancel': { trigger: HTMLElement | null };
};
