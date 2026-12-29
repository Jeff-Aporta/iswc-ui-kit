// @contexto src/js/components/iswm/files/file-explorer.md
// file-explorer.test.ts — lo que lee y agrupa el explorador de archivos, sin navegador.
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { byMonth, formatOf, readFiles, sizeLabel } from '../../../src/js/components/iswm/files/utils/file-items.ts';

export default definirPruebas([
  {
    nombre: 'W-FEX-01 las páginas que se solapan no repiten archivos y lo que no tiene id se ignora',
    categoria: 'what',
    correr({ expect }) {
      const r = readFiles([{ id: 1, name: 'a' }, { id: 2 }, { name: 'sin id' }, null, { id: '1', name: 'a nuevo' }]);
      expect('dos', r.map((f) => f.id).join() === '1,2', r.map((f) => f.id).join());
      expect('manda el último dato', r[0]?.name === 'a nuevo');
      expect('sin nombre, su id', r[1]?.name === '2');
    },
  },
  {
    nombre: 'W-FEX-02 una dirección que ejecuta código no llega a un enlace',
    categoria: 'what',
    correr({ expect }) {
      const [f] = readFiles([{ id: 1, url: 'javascript:alert(1)', thumb: 'data:text/html,x', sizes: [{ name: 'x', url: ' javascript:alert(1)' }] }]);
      expect('url', f?.url === '');
      expect('miniatura', f?.thumb === '');
      expect('tamaño', f?.sizes[0]?.url === '');
    },
  },
  {
    nombre: 'W-FEX-03 se agrupan por mes sin cambiar el orden, y el peso se lee en su unidad',
    categoria: 'what',
    correr({ expect }) {
      const g = byMonth(readFiles([{ id: 1, date: '2026-12-20T12:00:00Z' }, { id: 2, date: '2026-12-10T12:00:00Z' }, { id: 3, date: '2026-11-10T12:00:00Z' }]));
      expect('grupos', g.map((x) => x.files.length).join() === '2,1');
      expect('rótulo', g[0]?.label === 'diciembre de 2026', g[0]?.label);
      expect('peso', sizeLabel(1536) === '1,5 KB' && sizeLabel(52_872_167) === '50 MB' && sizeLabel(0) === '0 B', `${sizeLabel(1536)} ${sizeLabel(52_872_167)}`);
    },
  },
  {
    nombre: 'W-FEX-04 cada tamaño dice la extensión con que quedó al optimizarlo',
    categoria: 'what',
    correr({ expect }) {
      const [f] = readFiles([{ id: 1, sizes: [{ name: 'original', mime: 'image/jpeg' }, { name: 'chat', mime: 'image/webp' }] }]);
      expect('jpg y webp', f?.sizes.map((s) => s.format).join() === 'JPG,WEBP', f?.sizes.map((s) => s.format).join());
      expect('sin MIME, la de la dirección', formatOf('', '/a/b.png?v=2') === 'PNG');
      expect('con parámetros', formatOf('audio/ogg; codecs=opus') === 'OGG');
      expect('no se inventa', formatOf('', '/archivo/77') === '');
    },
  },
]);
