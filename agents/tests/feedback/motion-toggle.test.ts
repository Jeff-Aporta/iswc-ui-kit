// @contexto INDICE.md · src/js/components/iswu/feedback/motion-toggle.md
// motion-toggle.test.ts — salud del optimizador de animaciones: la regla sin DOM, con un entorno de mentira.
//
//   W-MTG-F1  la pieza está registrada y tiene sus cuatro archivos.
//   W-MTG-F2  se recorre Auto, Completas y Ligeras; la elección se guarda en `iswc:motion` y marca el documento.
//   W-MTG-F3  Auto respeta la reducción de movimiento del sistema, también si cambia en caliente.
//   W-MTG-F4  Auto aligera solo tras dos muestras lentas seguidas, y no vuelve a oscilar.
//   W-MTG-F5  una muestra con la pestaña oculta o con un parón no cuenta; en modo fijo no se mide.
//   W-MTG-F6  si se borra lo guardado, vuelve a Auto.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import { createMotion, type MotionEnv } from '../../../src/js/components/iswu/feedback/utils/motion.ts';

const CARPETA = 'js/components/iswu/feedback';

/** Un equipo de mentira: los fotogramas se entregan a mano, al ritmo que pida la prueba. */
function equipo(guardado: string | null = null) {
  const e = { saved: guardado, mark: '', reducedNow: false, hiddenNow: false, time: 0, frames: [] as ((t: number) => void)[], timers: [] as { ms: number; fn: () => void }[], change: () => {} };
  const env: MotionEnv = {
    get: () => e.saved, set: (v) => { e.saved = v; }, mark: (l) => { e.mark = l; },
    reduced: () => e.reducedNow, onReducedChange: (f) => { e.change = f; }, hidden: () => e.hiddenNow,
    frame: (f) => { e.frames.push(f); }, later: (fn, ms) => { e.timers.push({ ms, fn }); }, every: () => {},
  };
  /** Corre la muestra en curso a `fps` fotogramas por segundo hasta que deja de pedir fotogramas. */
  const run = (fps: number, gap = 0) => {
    for (let i = 0; e.frames.length && i < 2000; i++) {
      e.time += 1000 / fps + (i === 3 ? gap : 0);
      e.frames.shift()!(e.time);
    }
  };
  /** Dispara los temporizadores pendientes (la muestra que confirma). */
  const tick = () => { for (const t of e.timers.splice(0)) t.fn(); };
  return { e, env, run, tick };
}

export default definirPruebas([
  {
    nombre: 'W-MTG-F1 el optimizador esta registrado y tiene los cuatro archivos',
    categoria: 'what',
    async correr({ expect }) {
      const galeria = await Deno.readTextFile('view/demo/manifest.json');
      expect('está en APP_TAGS', APP_TAGS.includes('iswc-motion-toggle'));
      expect('tiene ruta', RUTAS['iswc-motion-toggle'] === `${CARPETA}/motion-toggle`, String(RUTAS['iswc-motion-toggle']));
      expect('está en la galería', galeria.includes('"iswc-motion-toggle"'));
      for (const ext of ['ts', 'scss', 'md', 'json']) expect(`motion-toggle.${ext}`, existsSync(join('src', CARPETA, `motion-toggle.${ext}`)), 'no existe');
    },
  },
  {
    nombre: 'W-MTG-F2 se recorren los tres modos, la eleccion se guarda y marca el documento',
    categoria: 'what',
    correr({ expect }) {
      const { e, env } = equipo();
      const m = createMotion(env);
      expect('sin nada guardado es auto y completas', m.mode === 'auto' && e.mark === 'full', `${m.mode} ${e.mark}`);
      let avisos = 0;
      m.subscribe(() => { avisos++; });
      m.cycle();
      expect('segundo: completas', m.mode === 'full' && e.saved === 'full' && e.mark === 'full', `${m.mode} ${e.saved} ${e.mark}`);
      m.cycle();
      expect('tercero: ligeras', m.mode === 'lite' && e.saved === 'lite' && e.mark === 'lite' && m.lite, `${m.mode} ${e.saved} ${e.mark}`);
      m.cycle();
      expect('y vuelve a auto', m.mode === 'auto' && e.saved === 'auto' && e.mark === 'full', `${m.mode} ${e.saved} ${e.mark}`);
      expect('avisa en cada cambio', avisos === 3, String(avisos));
      expect('lo guardado se recuerda', createMotion(equipo('lite').env).mode === 'lite');
      expect('lo guardado que no vale es auto', createMotion(equipo('turbo').env).mode === 'auto');
    },
  },
  {
    nombre: 'W-MTG-F3 auto respeta la reduccion de movimiento del sistema',
    categoria: 'what',
    correr({ expect }) {
      const a = equipo();
      a.e.reducedNow = true;
      const m = createMotion(a.env);
      expect('con reducción, auto va ligera y sin medir', e(a) === 'lite' && a.e.frames.length === 0, `${e(a)} ${a.e.frames.length}`);
      a.e.reducedNow = false;
      a.e.change();
      expect('al quitarla vuelve a completas', e(a) === 'full', e(a));
      a.e.reducedNow = true;
      a.e.change();
      expect('al ponerla aligera', e(a) === 'lite', e(a));
      m.setMode('full');
      expect('la elección a mano manda', e(a) === 'full', e(a));
    },
  },
  {
    nombre: 'W-MTG-F4 auto aligera solo con dos muestras lentas seguidas y no oscila',
    categoria: 'what',
    correr({ expect }) {
      const rapido = equipo();
      createMotion(rapido.env);
      expect('auto mide', rapido.e.frames.length === 1, String(rapido.e.frames.length));
      rapido.run(60);
      expect('a 60 por segundo sigue completa', e(rapido) === 'full', e(rapido));

      const tropiezo = equipo();
      createMotion(tropiezo.env);
      tropiezo.run(20);
      expect('una muestra lenta no basta', e(tropiezo) === 'full', e(tropiezo));
      tropiezo.tick();
      tropiezo.run(60);
      expect('si la segunda va bien, completas', e(tropiezo) === 'full', e(tropiezo));

      const lento = equipo();
      const m = createMotion(lento.env);
      lento.run(20);
      lento.tick();
      lento.run(20);
      expect('dos lentas: ligera', e(lento) === 'lite' && m.lite, e(lento));
      m.measure();
      lento.run(60);
      expect('ya ligera no vuelve sola', e(lento) === 'lite', e(lento));
    },
  },
  {
    nombre: 'W-MTG-F5 una muestra oculta o con un paron no cuenta y en modo fijo no se mide',
    categoria: 'what',
    correr({ expect }) {
      const paron = equipo();
      createMotion(paron.env);
      paron.run(60, 5000);
      expect('un parón no cuenta como lentitud', e(paron) === 'full' && paron.e.timers.length === 0, `${e(paron)} ${paron.e.timers.length}`);

      const oculta = equipo();
      createMotion(oculta.env);
      oculta.e.hiddenNow = true;
      oculta.run(5);
      expect('oculta a media muestra no cuenta', e(oculta) === 'full' && oculta.e.timers.length === 0, `${e(oculta)} ${oculta.e.timers.length}`);

      const fijo = equipo('full');
      const m = createMotion(fijo.env);
      m.measure();
      expect('en completas no se mide', fijo.e.frames.length === 0, String(fijo.e.frames.length));
    },
  },
  {
    nombre: 'W-MTG-F6 si se borra lo guardado vuelve a auto',
    categoria: 'what',
    correr({ expect }) {
      const a = equipo('lite');
      const m = createMotion(a.env);
      a.e.saved = null;
      m.reload();
      expect('auto y completas', m.mode === 'auto' && e(a) === 'full', `${m.mode} ${e(a)}`);
      expect('sin volver a escribir la llave', a.e.saved === null, String(a.e.saved));
    },
  },
]);

function e(x: { e: { mark: string } }): string {
  return x.e.mark;
}
