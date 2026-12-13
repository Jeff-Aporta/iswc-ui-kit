// @contexto INDICE.md · agents/skills/README.md
// prep-checklist.test.ts — el checklist de preparación (`<iswc-prep-checklist>`): su registro en la LIB, sus cuatro
// archivos y las reglas puras de los puntos de una receta (cómo se normalizan, cómo se ordenan y cómo se marca uno).
//
//   W-PC-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-PC-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-PC-03  los puntos de una receta se normalizan y se ordenan (los que ya están hechos se marcan).
//   W-PC-04  marcar un punto cambia su estado (y el de la lista) sin tocar los demás.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  contarHechos,
  estaCompleta,
  marcarPunto,
  normalizarPuntos,
  normalizarReceta,
  ordenarPuntos,
  puntosDeReceta,
} from '../../../src/js/components/iswu/kds/utils/prep-checklist.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'kds');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(RAIZ, 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

export default definirPruebas([
  {
    nombre: 'W-PC-01 el componente es publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-prep-checklist'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-prep-checklist'] === 'js/components/iswu/kds/prep-checklist', `ruta="${RUTAS['iswc-prep-checklist'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-prep-checklist');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('kds/prep-checklist.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-PC-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['prep-checklist.ts', 'prep-checklist.scss', 'prep-checklist.md', 'prep-checklist.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'prep-checklist.json'), 'utf8')) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-prep-checklist', `tag="${ficha.tag ?? ''}"`);
      expect('la ficha declara el evento del cambio', ficha.events?.some((e) => e.name === 'iswc-prep-checklist-change') ?? false, 'falta iswc-prep-checklist-change');
      const tipos = Deno.readTextFileSync(join(CARPETA, 'schemas', 'prep-checklist.schemas.ts'), 'utf8');
      expect('el tipo de los eventos existe', tipos.includes('iswc-prep-checklist-change'), 'falta el tipo del evento');
    },
  },
  {
    nombre: 'W-PC-03 los puntos de una receta se normalizan y se ordenan (los que ya estan hechos se marcan)',
    categoria: 'what',
    correr({ expect }) {
      const puntos = normalizarPuntos([
        { id: 'p2', texto: 'Formar la carne', orden: 2, hecho: 0 },
        { id: 'p1', texto: 'Picar la cebolla', orden: 1, hecho: 1 },
        { id: 'p3', texto: 'Cocinar a la parrilla', orden: 3, hecho: 0, nota: 'Término medio' },
      ]);
      expect('los tres puntos se leen', puntos.length === 3, `puntos=${puntos.length}`);
      expect('el punto con hecho=1 sale marcado', puntos.find((p) => p.id === 'p1')?.done === true, `puntos=${JSON.stringify(puntos)}`);
      expect('el punto con hecho=0 sale pendiente', puntos.find((p) => p.id === 'p2')?.done === false, `puntos=${JSON.stringify(puntos)}`);
      expect('la nota del punto se lee', puntos.find((p) => p.id === 'p3')?.note === 'Término medio', `puntos=${JSON.stringify(puntos)}`);
      const ordenados = ordenarPuntos(puntos).map((p) => p.id);
      expect('los puntos quedan en el orden de la receta', ordenados.join(',') === 'p1,p2,p3', `orden=${ordenados.join(',')}`);
      expect('lo que no es un punto se descarta', normalizarPuntos([{ id: 'x' }, 'basura', null]).length === 0, `puntos=${JSON.stringify(normalizarPuntos([{ id: 'x' }, 'basura', null]))}`);
      const receta = normalizarReceta({ id: 'r1', plato: 'Hamburguesa', points: [{ id: 'p1', texto: 'Picar', hecho: 1 }] });
      expect('la receta trae el nombre del plato', receta?.dish === 'Hamburguesa', `receta=${JSON.stringify(receta)}`);
      expect('la receta cuenta los puntos hechos', contarHechos(receta?.points ?? []) === 1, `hechos=${contarHechos(receta?.points ?? [])}`);
      expect('una receta sin puntos no esta completa', estaCompleta([]) === false, 'completa=true');
      expect('una receta con todo hecho esta completa', estaCompleta(receta?.points ?? []) === true, 'completa=false');
    },
  },
  {
    nombre: 'W-PC-04 marcar un punto cambia su estado (y el de la lista) sin tocar los demas',
    categoria: 'what',
    correr({ expect }) {
      const puntos = normalizarPuntos([
        { id: 'p1', texto: 'Picar la cebolla', orden: 1, hecho: 0 },
        { id: 'p2', texto: 'Formar la carne', orden: 2, hecho: 0 },
      ]);
      const marcados = marcarPunto(puntos, 'p1', true);
      expect('el punto marcado queda hecho', marcados.find((p) => p.id === 'p1')?.done === true, `puntos=${JSON.stringify(marcados)}`);
      expect('los demas puntos no se tocan', marcados.find((p) => p.id === 'p2')?.done === false, `puntos=${JSON.stringify(marcados)}`);
      expect('la lista cuenta los hechos', contarHechos(marcados) === 1, `hechos=${contarHechos(marcados)}`);
      const desmarcados = marcarPunto(marcados, 'p1', false);
      expect('un punto se puede desmarcar', desmarcados.find((p) => p.id === 'p1')?.done === false, `puntos=${JSON.stringify(desmarcados)}`);
      const deLaReceta = puntosDeReceta([
        { id: 'x1', recetaId: 'r1', orden: 2, texto: 'Cocinar', hecho: 1 },
        { id: 'x2', recetaId: 'r2', orden: 1, texto: 'Otra receta', hecho: 0 },
        { id: 'x3', recetaId: 'r1', orden: 1, texto: 'Preparar', hecho: 0 },
      ], 'r1');
      expect('solo salen los puntos de la receta', deLaReceta.length === 2, `puntos=${deLaReceta.length}`);
      expect('los puntos de la receta van en orden', deLaReceta.map((p) => p.id).join(',') === 'x3,x1', `orden=${deLaReceta.map((p) => p.id).join(',')}`);
    },
  },
]);
