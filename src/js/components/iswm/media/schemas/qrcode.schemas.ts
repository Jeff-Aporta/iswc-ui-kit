// @contexto INDICE.md · src/components/media/README.md
/**
 * qrcode.ts — Tipos del módulo `qrcode-generator` cargado por CDN y del evento del componente.
 */

/** Instancia creada por la factoría de qrcode-generator. */
export interface QRInstance {
  addData(data: string): void;
  make(): void;
  getModuleCount(): number;
  isDark(row: number, column: number): boolean;
}

/** Factoría de qrcode-generator: tipo de QR y nivel de corrección. */
export interface QRLib {
  (typeNumber: number, errorCorrectionLevel: string): QRInstance;
}

/** El estado del QR: vivo, caducado (pasó la fecha), revocado (caducado a propósito) o vacío. */
export type QrcodeEstado = 'activo' | 'caducado' | 'revocado' | 'vacio';

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type QrcodeEventos = {
  'iswc-render': { svg: SVGElement };
  'iswc-qrcode-estado': {
    estado: QrcodeEstado;
    modo: string;
    codigo: string;
    contenido: string;
    caduca: number | null;
  };
};
