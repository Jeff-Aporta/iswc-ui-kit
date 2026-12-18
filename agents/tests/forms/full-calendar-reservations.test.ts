// @contexto INDICE.md · agents/skills/README.md
// full-calendar-reservations.test.ts — guardián del API de las reservas del calendario
// (`iswc-full-calendar`): la ficha de la reserva y la «R» de mesa reservada.
//
//   W-CAL-A1  el componente expone el API de las reservas (ficha, «R», mesas reservadas y eventos).
//   W-CAL-A2  los datos de las reservas son del motor de DER (CDN con SHA pinado).
//   W-CAL-A3  la ficha (.md) y la ficha de la galería (.json) documentan el API nuevo.
//   W-CAL-A4  el componente tiene su página de prueba (con datos sembrados) y su e2e.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { e2eDe } from '../rutas.ts';

const Root = Deno.cwd();
const leer = (ruta: string): Promise<string | null> => Deno.readTextFile(join(Root, ruta)).catch(() => null);

export default definirPruebas([
  {
    nombre: 'W-CAL-A1 el calendario expone el API de las reservas (ficha, «R» y mesas reservadas)',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswu/forms/pickers/full-calendar.ts')) ?? '';
      expect('el componente existe', ts !== '', 'no se lee full-calendar.ts');
      expect('la ficha de la reserva', ts.includes('part="ficha"'), 'no pinta la ficha');
      expect('la ficha es un diálogo', ts.includes('role="dialog"'), 'la ficha no es un dialog');
      expect('la ficha tiene su título', ts.includes('aria-labelledby="ficha-titulo"'), 'la ficha no se titula');
      expect('la marca de mesa reservada', ts.includes("class=\"r-mark\""), 'no pinta la «R»');
      expect('las mesas reservadas', ts.includes('mesasReservadas('), 'no expone las mesas reservadas');
      expect('abrir la ficha', ts.includes('abrirReserva('), 'no abre la ficha');
      expect('cerrar la ficha', ts.includes('cerrarFicha()'), 'no cierra la ficha');
      expect('el estado de la reserva', ts.includes('#changeState('), 'no cambia el estado');
      expect('evento de la reserva', ts.includes("'iswc-reserva-click'"), 'no emite el evento de la reserva');
      expect('evento del cambio de estado', ts.includes("'iswc-reserva-cambio'"), 'no emite el evento del cambio');
      expect('evento de las mesas reservadas', ts.includes("'iswc-mesas-reservadas'"), 'no emite el evento de las mesas');
      expect('la ficha se cierra con Escape', ts.includes("'Escape'"), 'no cierra con Escape');
      const schemas = (await leer('src/js/components/iswu/forms/schemas.ts')) ?? '';
      expect('los eventos están tipados', schemas.includes("'iswc-reserva-click'") && schemas.includes("'iswc-mesas-reservadas'"), 'faltan tipos de eventos');
      expect('la reserva está tipada', schemas.includes('export type Reservation'), 'falta el tipo de la reserva');
    },
  },
  {
    nombre: 'W-CAL-A2 los datos de las reservas son del motor de DER (CDN con SHA pinado)',
    categoria: 'what',
    async correr({ expect }) {
      const datos = (await leer('src/js/components/iswu/forms/utils/full-calendar-reservations.ts')) ?? '';
      expect('el módulo de las reservas existe', datos !== '', 'no se lee full-calendar-reservations.ts');
      expect('el motor de DER es el compartido', datos.includes('engineDer('), 'no usa el motor compartido');
      expect('la entidad es «reservas»', datos.includes("plural: 'reservas'"), 'no declara la entidad reservas');
      expect('lee las reservas', datos.includes('export async function readReservations'), 'no lee las reservas');
      expect('guarda el estado', datos.includes('export async function saveStateReservation'), 'no guarda el estado');
      const motor = (await leer('src/js/base/der-browser.ts')) ?? '';
      expect('el motor compartido existe', motor !== '', 'no existe el motor compartido');
      expect('el motor abre el DER por CDN', motor.includes("import('@der/navegador')"), 'no importa el motor de DER');
      const build = (await leer('src/utils/build.ts')) ?? '';
      expect('el módulo queda externo', build.includes("externos: ['@der/navegador']"), 'el módulo no se declara externo');
      expect('el import map declara el alias', build.includes("importMap: { '@der/navegador': URL_DER_BROWSER }"), 'el import map no declara el alias');
      expect('el SHA está fijado (40 hex)', /DER@[0-9a-f]{40}\//.test(build), 'el pin de DER no es un SHA de 40 hex');
    },
  },
  {
    nombre: 'W-CAL-A3 la ficha del componente y la de la galería documentan el API de las reservas',
    categoria: 'what',
    async correr({ expect }) {
      const md = (await leer('src/js/components/iswu/forms/pickers/full-calendar.md')) ?? '';
      expect('la ficha explica la ficha de la reserva', md.includes('su ficha'), 'no explica la ficha de la reserva');
      expect('la ficha explica la «R»', md.includes('«R»'), 'no explica la «R»');
      expect('la ficha documenta el atributo base', md.includes('| `base` |'), 'no documenta el atributo base');
      expect('la ficha documenta el evento de la reserva', md.includes('iswc-reserva-click'), 'no documenta el evento');
      expect('la ficha documenta las mesas reservadas', md.includes('mesasReservadas'), 'no documenta las mesas reservadas');
      const json = (await leer('src/js/components/iswu/forms/pickers/full-calendar.json')) ?? '';
      expect('la ficha de la galería declara el evento', json.includes('iswc-reserva-click'), 'no declara el evento');
      expect('la ficha de la galería tiene su sección', json.includes('"id": "reservas"'), 'no tiene la sección de reservas');
    },
  },
  {
    nombre: 'W-CAL-A4 el calendario tiene su página de prueba (con datos sembrados) y su e2e',
    categoria: 'what',
    async correr({ expect }) {
      expect('la página de prueba existe', existsSync(join(Root, 'view/full-calendar/index.html')), 'no existe view/full-calendar/index.html');
      const pagina = (await leer('view/full-calendar/index.html')) ?? '';
      expect('la página siembra con el motor de DER', pagina.includes("import('@der/navegador')"), 'no siembra con el motor de DER');
      expect('la página tiene el calendario', pagina.includes('iswc-full-calendar'), 'no pinta el calendario');
      expect('la página enlaza la base de datos', pagina.includes('base: BASE'), 'no pasa la base de datos');
      const indice = (await leer('view/index.html')) ?? '';
      expect('el índice enlaza la página', indice.includes('full-calendar/'), 'el índice no enlaza la página');
      expect('la e2e existe', existsSync(e2eDe('full-calendar-reservations')), 'no existe la e2e');
    },
  },
], {
  antes: async () => {
    // Nada que preparar: las pruebas miran el código y los ficheros.
  },
});
