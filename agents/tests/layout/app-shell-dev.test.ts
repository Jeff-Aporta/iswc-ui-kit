// @contexto INDICE.md · agents/skills/README.md
// app-shell-dev.test.ts — el MODO DEV (la regla que decide si una app muestra sus herramientas).
//
//   W-ASD-01  el host de desarrollo es modo dev (localhost, 127.0.0.1, [::1], *.localhost, *.test)
//   W-ASD-02  un host normal no es modo dev
//   W-ASD-03  `?dev=1` enciende y se recuerda; `?dev=0` lo apaga y borra la memoria
//   W-ASD-04  `data-dev` enciende (y `data-dev="off"` lo apaga)
//   W-ASD-05  el shell pone la fila `dev-tools` con el botón que borra la memoria
//   W-ASD-06  la ficha del shell y su demo documentan el modo dev
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { esModoDev, type ContextoDev } from '../../../src/js/components/iswu/_shared/modo-dev.ts';

const RAIZ = Deno.cwd();

/** Un contexto de prueba (por defecto: una página cualquiera, fuera de dev). */
const ctx = (over: Partial<ContextoDev> = {}): ContextoDev => ({
  host: 'app.example.com',
  search: '',
  memoria: null,
  dataDev: null,
  ...over,
});

export default definirPruebas([
  {
    nombre: 'W-ASD-01 el host de desarrollo es modo dev',
    categoria: 'what',
    correr({ expect }) {
      for (const host of ['localhost', '127.0.0.1', '[::1]', 'app.localhost', 'prueba.test', 'LOCALHOST']) {
        expect(`${host} es modo dev`, esModoDev(ctx({ host })), 'no lo detecta como desarrollo');
      }
    },
  },
  {
    nombre: 'W-ASD-02 un host normal no es modo dev',
    categoria: 'what',
    correr({ expect }) {
      for (const host of ['app.example.com', 'jeff-aporta.github.io', 'localhost.evil.com', '']) {
        expect(`${host || '(vacío)'} no es modo dev`, !esModoDev(ctx({ host })), 'lo toma por desarrollo');
      }
    },
  },
  {
    nombre: 'W-ASD-03 ?dev=1 enciende y se recuerda; ?dev=0 lo apaga y borra la memoria',
    categoria: 'what',
    correr({ expect }) {
      const escrito: Array<string | null> = [];
      const conMemoria = ctx({ search: '?dev=1', escribir: (v) => escrito.push(v) });
      expect('?dev=1 es modo dev', esModoDev(conMemoria), 'no lo enciende');
      expect('?dev=1 se recuerda en la sesión', escrito[0] === '1', `escrito=${escrito[0] ?? '(nada)'}`);
      expect('la sesión recuerda el modo dev', esModoDev(ctx({ memoria: '1' })), 'no lo recuerda');
      const borrado: Array<string | null> = [];
      expect('?dev=0 no es modo dev (ni en local)', !esModoDev(ctx({ host: 'localhost', search: '?dev=0', escribir: (v) => borrado.push(v) })), 'sigue siendo modo dev');
      expect('?dev=0 borra la memoria', borrado[0] === null, `escrito=${borrado[0] ?? '(nada)'}`);
    },
  },
  {
    nombre: 'W-ASD-04 data-dev enciende (y data-dev="off" lo apaga)',
    categoria: 'what',
    correr({ expect }) {
      expect('data-dev enciende el modo dev', esModoDev(ctx({ host: 'app.example.com', dataDev: '' })), 'no lo enciende');
      expect('data-dev="" enciende el modo dev', esModoDev(ctx({ host: 'app.example.com', dataDev: '' })), 'no lo enciende');
      expect('data-dev="off" lo apaga', !esModoDev(ctx({ host: 'app.example.com', dataDev: 'off' })), 'sigue encendido');
    },
  },
  {
    nombre: 'W-ASD-05 el shell pone la fila dev-tools con el boton que borra la memoria',
    categoria: 'what',
    correr({ expect }) {
      const ts = readFileSync(join(RAIZ, 'src/js/components/iswu/layout/app-shell.ts'), 'utf8');
      expect('el shell consulta el modo dev', ts.includes('esModoDev()'), 'no pregunta por el modo dev');
      expect('el shell trae la parte dev-tools', ts.includes('part="dev-tools"'), 'no hay la parte dev-tools');
      expect('el shell pone el boton que borra la memoria', ts.includes("createElement('iswc-prefs-clear')"), 'no pone el iswc-prefs-clear');
      expect('el boton se pide perezoso', ts.includes("ensure?.('iswc-prefs-clear')"), 'no lo pide al loader');
      const scss = readFileSync(join(RAIZ, 'src/js/components/iswu/layout/app-shell.scss'), 'utf8');
      const bloque = scss.slice(scss.indexOf('.dev-tools')).split('}')[0] ?? '';
      expect('la fila hereda el color de letra', bloque.includes('color: inherit'), 'no hereda el color');
      expect('la fila no fija colores', !/color:\s*(var\(|#|rgb|oklch|hsl)/.test(bloque), 'fija un color');
    },
  },
  {
    nombre: 'W-ASD-06 la ficha del shell y su demo documentan el modo dev',
    categoria: 'what',
    correr({ expect }) {
      const md = readFileSync(join(RAIZ, 'src/js/components/iswu/layout/app-shell.md'), 'utf8');
      expect('la ficha explica el modo dev', md.includes('Modo dev') && md.includes('dev-tools'), 'no lo explica');
      const json = JSON.parse(readFileSync(join(RAIZ, 'src/js/components/iswu/layout/app-shell.json'), 'utf8')) as { sections?: Array<{ id: string }> };
      expect('la demo tiene el caso del modo dev', (json.sections ?? []).some((s) => s.id === 'modo-dev'), 'falta el caso');
    },
  },
]);
