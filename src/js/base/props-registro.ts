// @contexto INDICE.md · agents/skills/README.md
/**
 * props-registro.ts — qué claves de `.props` reconoce cada tag. Lo que no está aquí se avisa.
 *
 * Al crear un componente con `props`: su schema va en `consts/schemas.ts` y se
 * registra AQUÍ con una línea. Quien avisa es `Componente`, del núcleo; el módulo del componente importa este.
 */
import { instalarVigilanciaAtributos, registrarClaves } from '@jeff-aporta/iswc-base/core/componente.min.mjs';
import { IswmEstudioMediosPropsSchema, IswuAppPropsSchema, IswuHolaPropsSchema } from '../consts/schemas.ts';

registrarClaves('iswu-app', IswuAppPropsSchema);
registrarClaves('iswu-hola', IswuHolaPropsSchema);
registrarClaves('iswm-estudio-medios', IswmEstudioMediosPropsSchema);

instalarVigilanciaAtributos('iswu');
