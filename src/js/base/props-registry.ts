// @contexto INDICE.md · agents/skills/README.md
/**
 * props-registry.ts — qué claves de `.props` reconoce cada tag. Lo que no está aquí se avisa.
 *
 * Al crear un componente con `props`: su schema va en `consts/schemas.ts` y se
 * registra AQUÍ con una línea. Todo setter de `props` pasa por `revisarProps`.
 */
import { notifyUnknownProps, keysOf, installWatchdogAttributes } from './zod.js';
import { IswmEstudioMediosPropsSchema, IswuAppPropsSchema, IswuHolaPropsSchema } from '../consts/schemas.ts';

const MAPA = new Map<string, ReadonlySet<string>>();

export function registerKeys(tag: string, esquema: { shape: object }): void {
  MAPA.set(tag, keysOf(esquema));
}

registerKeys('iswu-app', IswuAppPropsSchema);
registerKeys('iswu-hola', IswuHolaPropsSchema);
registerKeys('iswm-estudio-medios', IswmEstudioMediosPropsSchema);

export function revisarProps(tag: string, valor: unknown): void {
  if (!valor || typeof valor !== 'object') return;
  const claves = MAPA.get(tag);
  if (claves) notifyUnknownProps(tag, claves, valor);
}

if (typeof document !== 'undefined') installWatchdogAttributes('iswu');

/**
 * @deprecated Renombrado a `registerKeys` (migración de idioma, 11-dic-2026).
 * Se retira tras la Ola 6: no usar en código nuevo.
 */
export const registrarClaves = registerKeys;
