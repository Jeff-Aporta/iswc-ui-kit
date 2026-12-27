// @contexto INDICE.md · agents/skills/README.md
// qrcode-mesas.test.ts — guardián del API del QR por mesa o por caja (`iswc-qrcode`): el QR lleva
// su enlace y su caducidad, y caduca al revocarlo.
//
//   W-QR-A1  el componente expone el API de mesa/caja (props, estado, métodos, eventos y estados).
//   W-QR-A2  los datos del QR son del motor de DER (por CDN, con el SHA pinado).
//   W-QR-A3  la ficha (.md) y la ficha de la galería (.json) documentan el API nuevo.
//   W-QR-A4  el componente tiene su página de prueba (con datos sembrados) y su e2e.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { readPage } from '../read-page.ts';

const RAIZ = Deno.cwd();
const leer = (ruta: string): Promise<string | null> => Deno.readTextFile(join(RAIZ, ruta)).catch(() => null);

export default definirPruebas([
  {
    nombre: 'W-QR-A1 el QR expone el API de mesa y de caja',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer('src/js/components/iswm/media/qrcode.ts')) ?? '';
      expect('el componente existe', ts !== '', 'no se lee qrcode.ts');
      expect('prop modo', /@prop\(\{ enum: MODOS \}\) accessor modo/.test(ts), 'no declara modo');
      expect('prop codigo', /@prop\(\) accessor codigo/.test(ts), 'no declara codigo');
      expect('prop url', /@prop\(\) accessor url/.test(ts), 'no declara url');
      expect('prop caduca', /@prop\(\) accessor caduca/.test(ts), 'no declara caduca');
      expect('prop revocado', /@prop\(\{ type: 'bool' \}\) accessor revocado/.test(ts), 'no declara revocado');
      expect('prop base', /@prop\(\) accessor base/.test(ts), 'no declara base');
      expect('prop etiqueta', /@prop\(\) accessor etiqueta/.test(ts), 'no declara etiqueta');
      expect('el estado del QR', ts.includes('get estadoQr()'), 'no expone el estado del QR');
      expect('el contenido codificado', ts.includes('get contenido()'), 'no expone el contenido');
      expect('la fila de la base de datos', ts.includes('get registro()'), 'no expone la fila');
      expect('revocar', ts.includes('async revocar()'), 'no revoca');
      expect('restaurar', ts.includes('async restaurar()'), 'no restaura');
      expect('recargar', ts.includes('async recargar()'), 'no recarga');
      expect('evento de estado', ts.includes("'iswc-qrcode-estado'"), 'no emite el evento de estado');
      expect('evento de render', ts.includes("'iswc-render'"), 'no emite el evento de render');
      expect('estado caducado', ts.includes("estado('caducado'"), 'no marca el estado caducado');
      expect('estado revocado', ts.includes("estado('revocado'"), 'no marca el estado revocado');
      expect('región viva', ts.includes('role="status"'), 'no hay región viva');
      const schemas = (await leer('src/js/components/iswm/media/schemas.ts')) ?? '';
      expect('los eventos están tipados', schemas.includes("'iswc-qrcode-estado'") && schemas.includes("'iswc-render'"), 'faltan tipos de eventos');
      expect('el estado está tipado', schemas.includes('QrcodeEstado'), 'falta el tipo del estado');
    },
  },
  {
    nombre: 'W-QR-A2 los datos del QR son del motor de DER (CDN con SHA pinado)',
    categoria: 'what',
    async correr({ expect }) {
      const datos = (await leer('src/js/components/iswm/media/utils/qrcode-mesas.ts')) ?? '';
      expect('el módulo de los datos existe', datos !== '', 'no se lee qrcode-mesas.ts');
      expect('usa el motor de DER (el compartido del plugin)', datos.includes('motorDer('), 'no usa el motor de DER');
      const motor = (await leer('src/js/base/der-navegador.ts')) ?? '';
      expect('el motor compartido importa el DER por CDN', motor.includes("import('@der/navegador')"), 'el motor compartido no importa el DER');
      expect('la entidad es «mesas»', datos.includes("plural: 'mesas'"), 'no declara la entidad mesas');
      expect('la entidad es «cajas»', datos.includes("plural: 'cajas'"), 'no declara la entidad cajas');
      expect('guarda la revocación', datos.includes('export async function guardarRevocacion'), 'no guarda la revocación');
      const build = (await leer('src/utils/build.ts')) ?? '';
      expect('el módulo queda externo', build.includes("externos: ['@der/navegador']"), 'el módulo no se declara externo');
      expect('el import map declara el alias', build.includes("importMap: { '@der/navegador': URL_DER_NAVEGADOR }"), 'el import map no declara el alias');
      expect('el SHA está fijado (40 hex)', /DER@[0-9a-f]{40}\//.test(build), 'el pin de DER no es un SHA de 40 hex');
      const deno = (await leer('deno.json')) ?? '';
      expect('deno.json mapea el alias', deno.includes('"@der/navegador"'), 'deno.json no mapea @der/navegador');
    },
  },
  {
    nombre: 'W-QR-A3 la ficha y la galería documentan el API nuevo',
    categoria: 'what',
    async correr({ expect }) {
      const md = (await leer('src/js/components/iswm/media/qrcode.md')) ?? '';
      const json = (await leer('src/js/components/iswm/media/qrcode.json')) ?? '';
      for (const atributo of ['`modo`', '`codigo`', '`url`', '`caduca`', '`revocado`', '`base`', '`etiqueta`']) {
        expect(`la ficha documenta ${atributo}`, md.includes(atributo), `la ficha no documenta ${atributo}`);
      }
      expect('la ficha documenta los eventos', md.includes('iswc-render') && md.includes('iswc-qrcode-estado'), 'la ficha no documenta los eventos');
      expect('la ficha documenta los métodos', md.includes('`revocar()`') && md.includes('`restaurar()`'), 'la ficha no documenta los métodos');
      expect('la ficha documenta los estados', md.includes('`caducado`') && md.includes('`revocado`'), 'la ficha no documenta los estados');
      expect('la galería declara los eventos', json.includes('iswc-render') && json.includes('iswc-qrcode-estado'), 'la galería no declara los eventos');
      expect('la galería tiene la demo de mesa', json.includes('modo=\\"mesa\\"'), 'la galería no tiene la demo de mesa');
    },
  },
  {
    nombre: 'W-QR-A4 el componente tiene su página de prueba y su e2e',
    categoria: 'what',
    async correr({ expect }) {
      expect('la página de prueba existe', existsSync(join(RAIZ, 'view/qrcode/index.html')), 'falta view/qrcode/index.html');
      const pagina = readPage(join(RAIZ, 'view/qrcode/index.html'));
      expect('la página siembra con el motor de DER', pagina.includes('@der/navegador'), 'la página no usa el motor de DER');
      expect('la página monta el QR por mesa', pagina.includes("modo: 'mesa'"), 'la página no monta el QR por mesa');
      expect('la página monta el QR por caja', pagina.includes("modo: 'caja'"), 'la página no monta el QR por caja');
      expect('la página está en el índice de prueba', existsSync(join(RAIZ, 'view/index.html')), 'falta view/index.html');
      const indice = readPage(join(RAIZ, 'view/index.html'));
      expect('el índice enlaza la página del QR', indice.includes('qrcode/'), 'el índice no enlaza la página del QR');
      expect('el e2e existe', existsSync(join(RAIZ, 'agents/tests/e2e/qrcode-mesas.test.ts')), 'falta el e2e del QR');
    },
  },
]);
