// @contexto INDICE.md · agents/skills/README.md
// reservation-form.test.ts — el formulario de reservas (`<iswc-reservation-form>`): su registro en la LIB, sus
// cuatro archivos y las reglas del dominio (limpiar la reserva, los campos obligatorios, la validacion de la
// fecha y de la hora, y las listas de opciones).
//
//   W-RSF-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-RSF-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-RSF-03  la reserva sucia se limpia (de la base y de la propiedad).
//   W-RSF-04  los cinco campos obligatorios se validan (fecha, hora, mesa, turno y cliente).
//   W-RSF-05  la fecha y la hora tienen que ser reales.
//   W-RSF-06  las listas de opciones salen de las mesas, los turnos y los clientes.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  camposConError,
  clientesOpciones,
  fechaValida,
  horaValida,
  mesasOpciones,
  normalizarReserva,
  reservaValida,
  turnosOpciones,
  validarReserva,
} from '../../../src/js/components/iswu/reservas/utils/reservation-form.ts';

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

/** Una reserva que esta completa (la de la pagina de prueba). */
const RESERVA = {
  id: 'RES-001',
  fecha: '2026-12-18',
  hora: '19:30',
  mesa: '5',
  turno: 'Noche',
  cliente: 'Ana Ruiz',
  estado: 'confirmada',
  personas: 4,
  notas: 'Mesa junto a la ventana',
};

export default definirPruebas([
  {
    nombre: 'W-RSF-01 el componente es publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-reservation-form'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-reservation-form'] === 'js/components/iswu/reservas/reservation-form', `ruta="${RUTAS['iswc-reservation-form'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-reservation-form');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al componente', (ficha?.file ?? '').includes('reservas/reservation-form.json'), `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-RSF-02 el componente tiene los cuatro archivos',
    categoria: 'what',
    correr({ expect }) {
      for (const archivo of ['reservation-form.ts', 'reservation-form.scss', 'reservation-form.md', 'reservation-form.json']) {
        expect(`el fichero ${archivo} existe`, existsSync(join(CARPETA, archivo)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'reservation-form.json'))) as { $schema: string; tag: string; sections: unknown[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `esquema="${ficha.$schema}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-reservation-form', `tag="${ficha.tag}"`);
      expect('la ficha tiene secciones', ficha.sections.length > 0, 'sin secciones');
    },
  },
  {
    nombre: 'W-RSF-03 la reserva sucia se limpia',
    categoria: 'what',
    correr({ expect }) {
      const limpia = normalizarReserva({ id: ' RES-1 ', fecha: '2026-12-18', mesa: ' 5 ', personas: '4', notas: ' hola ' });
      expect('el id se limpia', limpia.id === 'RES-1', `id="${limpia.id}"`);
      expect('la mesa se limpia', limpia.mesa === '5', `mesa="${limpia.mesa}"`);
      expect('los comensales son un numero', limpia.personas === 4, `personas="${limpia.personas}"`);
      expect('las notas se limpian', limpia.notas === 'hola', `notas="${limpia.notas}"`);
      expect('el estado por defecto es pendiente', normalizarReserva({}).estado === 'pendiente', `estado="${normalizarReserva({}).estado}"`);
      expect('una reserva vacia no tiene nada', normalizarReserva(null).id === '', 'id con contenido');
    },
  },
  {
    nombre: 'W-RSF-04 los cinco campos obligatorios se validan',
    categoria: 'what',
    correr({ expect }) {
      const errores = validarReserva({});
      expect('la fecha es obligatoria', errores.fecha === 'obligatorio', `error="${errores.fecha ?? ''}"`);
      expect('la hora es obligatoria', errores.hora === 'obligatorio', `error="${errores.hora ?? ''}"`);
      expect('la mesa es obligatoria', errores.mesa === 'obligatorio', `error="${errores.mesa ?? ''}"`);
      expect('el turno es obligatorio', errores.turno === 'obligatorio', `error="${errores.turno ?? ''}"`);
      expect('el cliente es obligatorio', errores.cliente === 'obligatorio', `error="${errores.cliente ?? ''}"`);
      expect('los comensales no son obligatorios', errores.personas === undefined, `error="${errores.personas ?? ''}"`);
      expect('las notas no son obligatorias', errores.notas === undefined, `error="${errores.notas ?? ''}"`);
      expect('la reserva completa es valida', reservaValida(RESERVA), 'no es valida');
      expect('los campos con error salen en orden', camposConError(errores).join(',') === 'fecha,hora,mesa,turno,cliente', `orden="${camposConError(errores).join(',')}"`);
    },
  },
  {
    nombre: 'W-RSF-05 la fecha y la hora tienen que ser reales',
    categoria: 'what',
    correr({ expect }) {
      expect('una fecha real vale', fechaValida('2026-12-18'), 'no vale');
      expect('un dia que no existe no vale', !fechaValida('2026-02-30'), 'vale');
      expect('un mes que no existe no vale', !fechaValida('2026-13-01'), 'vale');
      expect('un texto no vale', !fechaValida('hoy'), 'vale');
      expect('una hora real vale', horaValida('19:30'), 'no vale');
      expect('una hora de mas de 23 no vale', !horaValida('25:00'), 'vale');
      expect('un minuto de mas de 59 no vale', !horaValida('10:75'), 'vale');
      expect('el error de la fecha es el de la fecha', validarReserva({ ...RESERVA, fecha: '2026-02-30' }).fecha === 'fecha', 'otro error');
      expect('el error de la hora es el de la hora', validarReserva({ ...RESERVA, hora: '25:00' }).hora === 'hora', 'otro error');
    },
  },
  {
    nombre: 'W-RSF-06 las listas de opciones salen de las mesas, los turnos y los clientes',
    categoria: 'what',
    correr({ expect }) {
      const mesas = mesasOpciones([{ id: 'M-5', numero: '5', sector: 'Salon', capacidad: 6 }]);
      expect('la mesa sale con su numero', mesas[0]?.texto === '5', `texto="${mesas[0]?.texto ?? ''}"`);
      expect('la mesa guarda su id', mesas[0]?.id === 'M-5', `id="${mesas[0]?.id ?? ''}"`);
      expect('la mesa lleva el detalle', mesas[0]?.detalle === 'Salon', `detalle="${mesas[0]?.detalle ?? ''}"`);
      const turnos = turnosOpciones([{ id: 'T-NO', nombre: 'Noche' }]);
      expect('el turno sale con su nombre', turnos[0]?.texto === 'Noche', `texto="${turnos[0]?.texto ?? ''}"`);
      const clientes = clientesOpciones([{ id: 'C-1', nombre: 'Ana Ruiz', telefono: '3001112233' }]);
      expect('el cliente sale con su nombre', clientes[0]?.texto === 'Ana Ruiz', `texto="${clientes[0]?.texto ?? ''}"`);
      expect('el cliente lleva el telefono', clientes[0]?.detalle === '3001112233', `detalle="${clientes[0]?.detalle ?? ''}"`);
      expect('una lista que no es lista no da opciones', mesasOpciones(null).length === 0, 'hay opciones');
    },
  },
]);
