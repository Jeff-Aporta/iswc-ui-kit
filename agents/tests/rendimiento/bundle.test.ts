// @contexto INDICE.md · agents/skills/README.md
// bundle.test.ts — el bloque de precargas que el build escribe en el `<head>`: los modulos salen
// como `modulepreload` y los recursos como `preload` (los de `fetch` y `font` con `crossorigin`).
//
//   W-RND-BDL-01  fetch y font llevan crossorigin; image NO
//   W-RND-BDL-02  los modulos salen como modulepreload
//   W-RND-BDL-03  el href se escapa (&, < y ")
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { htmlPrecargas } from '../../../src/js/rendimiento/bundle.ts';

export default definirPruebas([
  {
    nombre: 'W-RND-BDL-01 las precargas de fetch y font llevan crossorigin y la de image no',
    categoria: 'what',
    correr({ expect }) {
      const html = htmlPrecargas({
        recursos: [
          { href: '/a.json', as: 'fetch' },
          { href: '/f.woff2', as: 'font' },
          { href: '/i.png', as: 'image' },
        ],
      });
      const [fetch = '', fuente = '', imagen = ''] = html.split('\n');
      expect('salen las tres precargas', html.split('\n').length === 3, `lineas: ${html.split('\n').length}`);
      expect('la de fetch es un preload de fetch', fetch.includes('rel="preload"') && fetch.includes('as="fetch"'), `linea: ${fetch}`);
      expect('la de fetch lleva crossorigin', fetch.includes('crossorigin'), `linea: ${fetch}`);
      expect('la de font lleva crossorigin', fuente.includes('crossorigin'), `linea: ${fuente}`);
      expect('la de image NO lleva crossorigin', !imagen.includes('crossorigin'), `linea: ${imagen}`);
      expect('la de image es un preload de image', imagen.includes('rel="preload"') && imagen.includes('as="image"'), `linea: ${imagen}`);
    },
  },
  {
    nombre: 'W-RND-BDL-02 los modulos salen como modulepreload',
    categoria: 'what',
    correr({ expect }) {
      const html = htmlPrecargas({ modulos: ['/m1.js', '/m2.js'] });
      expect('los modulos salen como modulepreload', html.includes('rel="modulepreload"'), `html: ${html}`);
      expect('cada modulo sale con su href', html.includes('href="/m1.js"') && html.includes('href="/m2.js"'), `html: ${html}`);
      expect('los modulos NO son preload', !html.includes('rel="preload"'), `html: ${html}`);
    },
  },
  {
    nombre: 'W-RND-BDL-03 el href de las precargas se escapa',
    categoria: 'what',
    correr({ expect }) {
      const html = htmlPrecargas({ recursos: [{ href: '/x<y"z&w', as: 'fetch' }] });
      expect('el href escapa el &, el < y las comillas', html.includes('/x&lt;y&quot;z&amp;w'), `html: ${html}`);
      expect('no queda el & sin escapar', !html.includes('/x<y"z&w'), `html: ${html}`);
      expect('no queda el < sin escapar', !html.includes('/x<y'), `html: ${html}`);
      expect('no queda la comilla sin escapar', !html.includes('y"z'), `html: ${html}`);
    },
  },
]);
