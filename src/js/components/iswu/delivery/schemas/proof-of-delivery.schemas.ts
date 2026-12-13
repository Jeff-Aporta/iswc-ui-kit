// @contexto INDICE.md · src/components/delivery/README.md
/**
 * proof-of-delivery.schemas.ts — the types of `<iswc-proof-of-delivery>`.
 */

/** How the proof of a delivery stands (waiting, rejected, waiting for the photo or closed). */
export type ProofStatus = 'pending' | 'rejected' | 'waiting-photo' | 'verified';

/** The photo that proves the delivery (the file the courier took). */
export type ProofEvidence = {
  /** The name of the file (or «evidencia» when the photo comes from outside). */
  name: string;
  /** The type of the file (the MIME type; empty when it is not known). */
  type: string;
  /** The size of the file in bytes (zero when it is not known). */
  size: number;
  /** The photo itself (a URL or a data URL). */
  url: string;
};

/** The events of the component: `declare static events` in the class. */
export type ProofOfDeliveryEventos = {
  /** The delivery was closed: the code matched the expected one. */
  'iswc-proof-verified': { order: string; code: string; photo: string };
  /** The code did not match: the delivery stays open. */
  'iswc-proof-rejected': { order: string; code: string };
  /** A photo of evidence was attached. */
  'iswc-proof-photo': { photo: string; name: string };
};
