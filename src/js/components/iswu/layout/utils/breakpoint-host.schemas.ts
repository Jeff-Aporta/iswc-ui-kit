// @contexto INDICE.md · src/components/layout/README.md
/**
 * Tipos del motor de breakpoints que comparten los contenedores (flex y rejilla).
 */
export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export type BreakpointFlags = Partial<Record<Breakpoint, boolean>>;

export type LerpwFn = (b0?: string, b1?: string) => number;

export type BreakpointDetalle = {
  width: number;
  height: number;
  sizew: Breakpoint;
  boolszw: BreakpointFlags;
  lerpw: LerpwFn;
};
