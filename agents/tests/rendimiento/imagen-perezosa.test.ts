// @contexto INDICE.md · agents/skills/README.md
// imagen-perezosa.test.ts — la convención de nombres de las variantes y los atributos de carga de
// una imagen (la del LCP carga ya y con prioridad; las demás, perezosas).
//
//   W-RND-IMG-01  nombreVariante conserva la ruta, la query y no toca la ruta sin extension
//   W-RND-IMG-02  srcsetDe lista las variantes con su descriptor de ancho
//   W-RND-IMG-03  atributosImagen: el LCP es eager y prioritario; las demas, lazy y async
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { ANCHOS, atributosImagen, nombreVariante, srcsetDe } from '../../../src/js/rendimiento/imagen-perezosa.ts';

export default definirPruebas([
  {
    nombre: 'W-RND-IMG-01 nombreVariante conserva la ruta, la query y no toca la ruta sin extension',
    categoria: 'what',
    correr({ expect }) {
      expect('los anchos por defecto son 160, 320 y 640', ANCHOS.join(',') === '160,320,640', `anchos: ${ANCHOS.join(',')}`);
      expect('la variante se llama como la original mas el ancho', nombreVariante('a/b.webp', 320) === 'a/b-320.webp', `nombre: ${nombreVariante('a/b.webp', 320)}`);
      expect('la variante conserva la query', nombreVariante('a/b.webp?v=1', 320) === 'a/b-320.webp?v=1', `nombre: ${nombreVariante('a/b.webp?v=1', 320)}`);
      expect('la ruta sin extension no se toca', nombreVariante('a/b', 320) === 'a/b-320.webp', `nombre: ${nombreVariante('a/b', 320)}`);
      expect('el formato se puede cambiar', nombreVariante('a/b.webp', 160, 'avif') === 'a/b-160.avif', `nombre: ${nombreVariante('a/b.webp', 160, 'avif')}`);
    },
  },
  {
    nombre: 'W-RND-IMG-02 srcsetDe lista las variantes con su descriptor de ancho',
    categoria: 'what',
    correr({ expect }) {
      const srcset = srcsetDe('a/b.webp');
      expect('el srcset lista las tres variantes', srcset === 'a/b-160.webp 160w, a/b-320.webp 320w, a/b-640.webp 640w', `srcset: ${srcset}`);
      const corto = srcsetDe('a/b.webp', [320]);
      expect('el srcset respeta los anchos pedidos', corto === 'a/b-320.webp 320w', `srcset: ${corto}`);
    },
  },
  {
    nombre: 'W-RND-IMG-03 atributosImagen: el LCP es eager y prioritario; las demas, lazy y async',
    categoria: 'what',
    correr({ expect }) {
      const lcp = atributosImagen('/hero.webp', { lcp: true });
      expect('la imagen del LCP carga ya', lcp.loading === 'eager', `loading: ${lcp.loading}`);
      expect('la imagen del LCP tiene prioridad alta', lcp.fetchpriority === 'high', `fetchpriority: ${lcp.fetchpriority}`);
      expect('la imagen del LCP conserva su src', lcp.src === '/hero.webp', `src: ${lcp.src}`);
      const normal = atributosImagen('/otra.webp');
      expect('la imagen normal es perezosa', normal.loading === 'lazy', `loading: ${normal.loading}`);
      expect('la imagen normal decodifica de forma asincrona', normal.decoding === 'async', `decoding: ${normal.decoding}`);
      expect('la imagen normal NO tiene fetchpriority', normal.fetchpriority === undefined, `fetchpriority: ${normal.fetchpriority}`);
      const sinMiniaturas = atributosImagen('/otra.webp', { anchos: [] });
      expect('sin anchos no hay srcset', sinMiniaturas.srcset === undefined, `srcset: ${sinMiniaturas.srcset}`);
      expect('sin anchos no hay sizes', sinMiniaturas.sizes === undefined, `sizes: ${sinMiniaturas.sizes}`);
    },
  },
]);
