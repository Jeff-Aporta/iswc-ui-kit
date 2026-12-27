// @contexto INDICE.md · agents/skills/iswc-foundation/SKILL.md
// reservation-board.test.ts — la agenda de reservas (`<iswc-reservation-board>`): su registro en la LIB, sus
// cuatro archivos, la lógica del día y del filtro, y los datos por el motor de DER.
//
//   W-RSB-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-RSB-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-RSB-03  la agenda muestra las reservas del dia, ordenadas, y el filtro deja solo las que se piden.
//   W-RSB-04  los datos de las reservas son del motor de DER (CDN con SHA pinado) y hay pagina de prueba y e2e.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  conEstado,
  estadosPresentes,
  etiquetaDeEstado,
  filtrarPorEstado,
  filtrarPorTurno,
  ordenarPorHora,
  reservasDeFecha,
  turnosPresentes,
} from '../../../src/js/components/iswu/reservas/utils/reservation-board.ts';
import { type Reserva } from '../../../src/js/components/iswu/forms/schemas.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'reservas');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(RAIZ, 'view', 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

/** Las reservas de la prueba (tres del dia y una de otro dia). */
const RESERVAS: Reserva[] = [
  { id: 'r-2', fecha: '2026-12-12', hora: '19:30', mesa: 'Mesa 7', cliente: 'Ana Ruiz', estado: 'confirmada', turno: 'cena', personas: 4 },
  { id: 'r-1', fecha: '2026-12-12', hora: '13:00', mesa: 'Mesa 5', cliente: 'Sara Gómez', estado: 'pendiente', turno: 'comida', personas: 6 },
  { id: 'r-3', fecha: '2026-12-12', hora: '21:00', mesa: 'Mesa 3', cliente: 'Luis Prado', estado: 'cancelada', turno: 'cena', personas: 2 },
  { id: 'r-9', fecha: '2026-12-13', hora: '20:00', mesa: 'Mesa 2', cliente: 'Carlos Díaz', estado: 'pendiente', turno: 'cena', personas: 2 },
];

export default definirPruebas([
  {
    nombre: 'W-RSB-01 la agenda es un componente publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-reservation-board'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-reservation-board'] === 'js/components/iswu/reservas/reservation-board', `ruta="${RUTAS['iswc-reservation-board'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-reservation-board');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al archivo del componente', ficha?.file.includes('reservas/reservation-board.json') ?? false, `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-RSB-02 el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1)',
    categoria: 'what',
    correr({ expect }) {
      for (const nombre of ['reservation-board.ts', 'reservation-board.scss', 'reservation-board.md', 'reservation-board.json']) {
        expect(`${nombre} existe`, existsSync(join(CARPETA, nombre)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'reservation-board.json'))) as { $schema?: string; tag?: string; events?: { name: string }[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `schema="${ficha.$schema ?? ''}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-reservation-board', `tag="${ficha.tag ?? ''}"`);
      for (const evento of ['iswc-reservation-load', 'iswc-reservation-open', 'iswc-reservation-close', 'iswc-reservation-change']) {
        expect(`la ficha declara ${evento}`, ficha.events?.some((e) => e.name === evento) ?? false, `falta ${evento}`);
      }
      const md = Deno.readTextFileSync(join(CARPETA, 'reservation-board.md'));
      expect('la ficha del componente explica la agenda', md.includes('agenda de reservas por día'), 'no explica la agenda');
      expect('la ficha del componente documenta el filtro', md.includes('filtro'), 'no documenta el filtro');
      expect('la ficha del componente documenta la ficha de la reserva', md.includes('ficha'), 'no documenta la ficha de la reserva');
    },
  },
  {
    nombre: 'W-RSB-03 la agenda muestra las reservas del dia, ordenadas, y el filtro deja solo las que se piden',
    categoria: 'what',
    correr({ expect }) {
      const delDia = reservasDeFecha(RESERVAS, '2026-12-12');
      expect('el dia solo trae sus reservas', delDia.length === 3, `reservas=${delDia.length}`);
      expect('las de otro dia no salen', !delDia.some((r) => r.id === 'r-9'), 'sale una reserva de otro dia');
      const ordenadas = ordenarPorHora(delDia).map((r) => r.id);
      expect('las reservas van por hora', ordenadas.join(',') === 'r-1,r-2,r-3', `orden=${ordenadas.join(',')}`);
      const confirmadas = filtrarPorEstado(delDia, 'confirmada');
      expect('el filtro por estado deja las suyas', confirmadas.length === 1 && confirmadas[0]?.id === 'r-2', `reservas=${confirmadas.length}`);
      const sinFiltro = filtrarPorEstado(delDia, '');
      expect('el filtro vacio deja todas', sinFiltro.length === 3, `reservas=${sinFiltro.length}`);
      const cena = filtrarPorTurno(delDia, 'cena');
      expect('el filtro por turno deja las suyas', cena.length === 2, `reservas=${cena.length}`);
      expect('los estados del dia se listan', estadosPresentes(delDia).join(',') === 'cancelada,confirmada,pendiente', `estados=${estadosPresentes(delDia).join(',')}`);
      expect('los turnos del dia se listan', turnosPresentes(delDia).join(',') === 'cena,comida', `turnos=${turnosPresentes(delDia).join(',')}`);
      expect('la etiqueta del estado se capitaliza', etiquetaDeEstado('confirmada') === 'Confirmada', `etiqueta="${etiquetaDeEstado('confirmada')}"`);
      const cambiadas = conEstado(RESERVAS, 'r-2', 'cancelada');
      expect('cambiar el estado copia la lista', RESERVAS[0]?.estado === 'confirmada', 'la lista original cambio');
      expect('cambiar el estado toca la reserva', cambiadas[0]?.estado === 'cancelada', `estado="${cambiadas[0]?.estado ?? ''}"`);
    },
  },
  {
    nombre: 'W-RSB-04 los datos de las reservas son del motor de DER (CDN con SHA pinado) y hay pagina de prueba y e2e',
    categoria: 'what',
    correr({ expect }) {
      const componente = Deno.readTextFileSync(join(CARPETA, 'reservation-board.ts'));
      expect('la agenda lee las reservas', componente.includes('leerReservas('), 'no lee las reservas');
      expect('la agenda guarda el estado', componente.includes('guardarEstadoReserva('), 'no guarda el estado');
      expect('la agenda usa el motor compartido', componente.includes("'../forms/utils/full-calendar-reservas.js'"), 'no reusa el modulo de las reservas del calendario');
      const datos = Deno.readTextFileSync(join(RAIZ, 'src', 'js', 'components', 'iswu', 'forms', 'utils', 'full-calendar-reservas.ts'));
      expect('la entidad es «reservas»', datos.includes("plural: 'reservas'"), 'no declara la entidad reservas');
      const motor = Deno.readTextFileSync(join(RAIZ, 'src', 'js', 'base', 'der-navegador.ts'));
      expect('el motor abre el DER por CDN', motor.includes("import('@der/navegador')"), 'no importa el motor de DER');
      const build = Deno.readTextFileSync(join(RAIZ, 'src', 'utils', 'build.ts'));
      expect('el modulo queda externo', build.includes("externos: ['@der/navegador']"), 'el modulo no se declara externo');
      expect('el import map declara el alias', build.includes("importMap: { '@der/navegador': URL_DER_NAVEGADOR }"), 'el import map no declara el alias');
      expect('el SHA esta fijado (40 hex)', /DER@[0-9a-f]{40}\//.test(build), 'el pin de DER no es un SHA de 40 hex');
      expect('la pagina de prueba existe', existsSync(join(RAIZ, 'view', 'reservation-board', 'index.html')), 'no existe view/reservation-board/index.html');
      const pagina = readPage(join(RAIZ, 'view', 'reservation-board', 'index.html'));
      expect('la pagina siembra con el motor de DER', pagina.includes("import('@der/navegador')"), 'no siembra con el motor de DER');
      expect('la pagina pinta la agenda', pagina.includes('iswc-reservation-board'), 'no pinta la agenda');
      expect('la pagina enlaza la base de datos', pagina.includes("agenda.setAttribute('base', BASE)"), 'no pasa la base de datos');
      const indice = readPage(join(RAIZ, 'view', 'index.html'));
      expect('el indice enlaza la pagina', indice.includes('reservation-board/'), 'el indice no enlaza la pagina');
      expect('la e2e existe', existsSync(join(RAIZ, 'agents', 'tests', 'e2e', 'reservation-board.test.ts')), 'no existe la e2e');
    },
  },
], {
  antes: async () => {
    // Nada que preparar: las pruebas miran el codigo y los ficheros.
  },
});
