// @contexto INDICE.md · agents/skills/README.md
// formato-codigo.test.ts — las TRES reglas de formato del autor (11-dic-2026) se comprueban solas.
//
//   1. `una-sentencia-por-linea` — una linea, una sentencia (la mas importante).
//   2. `un-type-por-linea` — cada declaracion de tipo en su propia linea (el tipo no se reparte).
//   3. `type-en-vez-de-interface` — `type`, nunca `interface`.
//
// El detector vive EN el repo (`agents/scripts/formato/check-formato.mjs`): si alguien vuelve a
// romper las reglas, esta prueba sale en ROJO sola.
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { analizarRepo } from '../../scripts/formato/check-formato.mjs';

const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..');

export default definirPruebas([
  {
    nombre: 'W-FORMATO-01 el repo cumple las tres reglas de formato',
    categoria: 'what',
    factorCooldown: 0.1,
    correr({ expect }) {
      const informe = analizarRepo(RAIZ);
      const detalle = informe.violaciones.map((v) => `${v.archivo}:${v.linea} [${v.regla}] ${v.detalle}`).join('\n');
      expect('sin violaciones de formato', informe.violaciones.length === 0, detalle);
    },
  },
]);
