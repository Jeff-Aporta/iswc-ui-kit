// @contexto INDICE.md · agents/skills/README.md
// sync-queue.test.ts — la cola de sincronizacion (`<iswc-sync-queue>`): su registro en la LIB, sus cuatro archivos y
// las reglas de la cola (el ORDEN DE SALIDA y el reintento).
//
//   W-SQ-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-SQ-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-SQ-03  la ficha sucia se limpia (los estados, los intentos y la marca de tiempo).
//   W-SQ-04  el orden de salida es el de la cola (el mas viejo sale primero).
//   W-SQ-05  el reintento devuelve el pendiente al final de la cola y suma un intento.
//   W-SQ-06  solo los pendientes con error se pueden reintentar.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  aplicarReintento,
  normalizarPendientes,
  ordenarPorSalida,
  pendienteDeFila,
  pendientesReintentables,
  siguienteEnSalida,
} from '../../../src/js/components/iswu/sincronizacion/utils/sync-queue.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'sincronizacion');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(RAIZ, 'view', 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

/** Los pendientes de ejemplo (los de la pagina de prueba). */
const PENDIENTES = normalizarPendientes([
  { id: 'S-1', tipo: 'Pedido #12', destino: 'Servidor central', estado: 'pendiente', intentos: 0, creado: '2026-12-13 08:10' },
  { id: 'S-2', tipo: 'Cliente #3', destino: 'Servidor central', estado: 'pendiente', intentos: 0, creado: '2026-12-13 08:12' },
  { id: 'S-3', tipo: 'Cobro #7', destino: 'Pasarela de pagos', estado: 'error', intentos: 2, error: 'La pasarela no respondio', creado: '2026-12-13 08:15' },
]);

export default definirPruebas([
  {
    nombre: 'W-SQ-01 el componente es publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-sync-queue'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-sync-queue'] === 'js/components/iswu/sincronizacion/sync-queue', `ruta="${RUTAS['iswc-sync-queue'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-sync-queue');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al componente', (ficha?.file ?? '').includes('sincronizacion/sync-queue.json'), `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-SQ-02 el componente tiene los cuatro archivos',
    categoria: 'what',
    correr({ expect }) {
      for (const archivo of ['sync-queue.ts', 'sync-queue.scss', 'sync-queue.md', 'sync-queue.json']) {
        expect(`el fichero ${archivo} existe`, existsSync(join(CARPETA, archivo)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'sync-queue.json'))) as { $schema: string; tag: string; sections: unknown[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `esquema="${ficha.$schema}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-sync-queue', `tag="${ficha.tag}"`);
      expect('la ficha tiene secciones', ficha.sections.length > 0, 'sin secciones');
      const md = Deno.readTextFileSync(join(CARPETA, 'sync-queue.md'));
      expect('la ficha del componente declara el frontmatter', md.startsWith('---\n'), 'sin frontmatter');
      expect('la ficha del componente declara los cuatro eventos', md.includes('iswc-sync-load') && md.includes('iswc-sync-retry'), 'faltan eventos');
    },
  },
  {
    nombre: 'W-SQ-03 la ficha sucia se limpia',
    categoria: 'what',
    correr({ expect }) {
      const limpia = pendienteDeFila({ id: ' S-1 ', tipo: ' Pedido #12 ', destino: ' Central ', estado: ' ERROR ', intentos: '2', error: ' fallo ', creado: ' 2026-12-13 08:10 ' });
      expect('el id se limpia', limpia.id === 'S-1', `id="${limpia.id}"`);
      expect('el tipo se limpia', limpia.tipo === 'Pedido #12', `tipo="${limpia.tipo}"`);
      expect('el destino se limpia', limpia.destino === 'Central', `destino="${limpia.destino}"`);
      expect('el estado va en minusculas', limpia.estado === 'error', `estado="${limpia.estado}"`);
      expect('los intentos son un numero', limpia.intentos === 2, `intentos="${limpia.intentos}"`);
      expect('el error se limpia', limpia.error === 'fallo', `error="${limpia.error}"`);
      expect('sin estado, el pendiente queda pendiente', pendienteDeFila({ id: 'S-9' }).estado === 'pendiente', `estado="${pendienteDeFila({ id: 'S-9' }).estado}"`);
      expect('un estado que no se conoce queda pendiente', pendienteDeFila({ id: 'S-9', estado: 'raro' }).estado === 'pendiente', 'no quedo pendiente');
      expect('un pendiente sin id no entra en la cola', normalizarPendientes([{ tipo: 'Pedido' }]).length === 0, 'ha entrado');
      expect('una lista que no es lista no da pendientes', normalizarPendientes(null).length === 0, 'ha dado pendientes');
    },
  },
  {
    nombre: 'W-SQ-04 el orden de salida es el de la cola',
    categoria: 'what',
    correr({ expect }) {
      const cola = ordenarPorSalida(PENDIENTES);
      expect('la cola tiene los tres pendientes', cola.length === 3, `pendientes=${cola.length}`);
      expect('sale primero el mas viejo', cola[0]?.id === 'S-1', `id="${cola[0]?.id ?? ''}"`);
      expect('sale el segundo el que le sigue', cola[1]?.id === 'S-2', `id="${cola[1]?.id ?? ''}"`);
      expect('sale el ultimo el mas nuevo', cola[2]?.id === 'S-3', `id="${cola[2]?.id ?? ''}"`);
      expect('el que sale ahora es el primero', siguienteEnSalida(PENDIENTES)?.id === 'S-1', `id="${siguienteEnSalida(PENDIENTES)?.id ?? ''}"`);
      expect('sin cola no hay quien sale', siguienteEnSalida([]) === null, 'hay uno');
      const desordenados = normalizarPendientes([
        { id: 'S-9', creado: '2026-12-13 09:00' },
        { id: 'S-8', creado: '2026-12-13 08:00' },
      ]);
      expect('la cola se ordena aunque vengan desordenados', ordenarPorSalida(desordenados)[0]?.id === 'S-8', 'no se ordenaron');
      const mismaHora = normalizarPendientes([
        { id: 'S-B', creado: '2026-12-13 08:00' },
        { id: 'S-A', creado: '2026-12-13 08:00' },
      ]);
      expect('a igual de antiguedad decide el identificador', ordenarPorSalida(mismaHora)[0]?.id === 'S-A', 'no decidio el identificador');
    },
  },
  {
    nombre: 'W-SQ-05 el reintento devuelve el pendiente al final de la cola y suma un intento',
    categoria: 'what',
    correr({ expect }) {
      const { pendientes, pendiente } = aplicarReintento(PENDIENTES, 'S-3', '2026-12-13 09:30');
      expect('el reintento devuelve el pendiente', pendiente !== null, 'no ha devuelto ninguno');
      expect('el reintento suma un intento', pendiente?.intentos === 3, `intentos="${pendiente?.intentos ?? ''}"`);
      expect('el reintento limpia el error', pendiente?.error === '', `error="${pendiente?.error ?? ''}"`);
      expect('el reintento deja el pendiente a la espera', pendiente?.estado === 'pendiente', `estado="${pendiente?.estado ?? ''}"`);
      expect('el reintento va al final de la cola', pendientes[pendientes.length - 1]?.id === 'S-3', `ultimo="${pendientes[pendientes.length - 1]?.id ?? ''}"`);
      expect('los demas no se mueven', pendientes[0]?.id === 'S-1' && pendientes[1]?.id === 'S-2', 'se movieron');
      expect('reintentar lo que no esta no hace nada', aplicarReintento(PENDIENTES, 'S-X', '2026-12-13 09:30').pendiente === null, 'ha reintentado algo');
    },
  },
  {
    nombre: 'W-SQ-06 solo los pendientes con error se pueden reintentar',
    categoria: 'what',
    correr({ expect }) {
      const reintentables = pendientesReintentables(PENDIENTES);
      expect('hay un solo pendiente con error', reintentables.length === 1, `reintentables=${reintentables.length}`);
      expect('el pendiente con error es el que fallo', reintentables[0]?.id === 'S-3', `id="${reintentables[0]?.id ?? ''}"`);
      expect('los que estan a la espera no se reintentan', reintentables.every((pendiente) => pendiente.estado === 'error'), 'hay alguno a la espera');
    },
  },
]);
