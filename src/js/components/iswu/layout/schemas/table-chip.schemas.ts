// @contexto INDICE.md · src/components/layout/README.md
/**
 * table-chip.schemas.ts — tipos de `<iswc-table-chip>`.
 */

/** Los estados de una mesa (los del ciclo del salón). */
export type EstadoMesa = 'libre' | 'ocupada' | 'reservada';

/** Una mesa: su número, su capacidad, su sector y su estado. */
export type MesaChip = {
  id: string;
  numero: string;
  capacidad: number;
  comensales: number;
  sector: string;
  estado: EstadoMesa;
};

/** Eventos del componente (HOW-6): `declare static events` en la clase. */
export type TableChipEventos = {
  'iswc-table-chip-select': {
    id: string;
    numero: string;
    capacidad: number;
    comensales: number;
    sector: string;
    estado: EstadoMesa;
  };
};
