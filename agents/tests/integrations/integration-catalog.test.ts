// @contexto INDICE.md · agents/skills/README.md
// integration-catalog.test.ts — el catálogo de integraciones (`<iswc-integration-catalog>`): su registro en la LIB,
// sus cuatro archivos y las reglas del dominio (la ficha normalizada, los tres filtros y las etiquetas).
//
//   W-INC-01  el tag es un componente publico de la LIB (APP_TAGS + RUTAS) y esta en el catalogo de la demo.
//   W-INC-02  el componente tiene los cuatro archivos (ts, scss, md y la ficha iswc-preview/v1).
//   W-INC-03  la ficha sucia se limpia (el pais en mayusculas, la categoria y el estado en minusculas).
//   W-INC-04  los tres filtros (pais, categoria y estado) se aplican y son acumulativos.
//   W-INC-05  los valores de los filtros son los que HAY en el catalogo (sin repetir).
//   W-INC-06  las etiquetas (pais, categoria y estado) tienen nombre propio.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import {
  categoriasPresentes,
  etiquetaDeCategoria,
  etiquetaDeEstado,
  etiquetaDePais,
  estadosPresentes,
  filtrarIntegraciones,
  filtroVacio,
  normalizarIntegracion,
  normalizarIntegraciones,
  paisesPresentes,
  sinFiltro,
} from '../../../src/js/components/iswu/integraciones/utils/integration-catalog.ts';

const RAIZ = Deno.cwd();

/** La carpeta del componente (los cuatro archivos y la ficha). */
const CARPETA = join(RAIZ, 'src', 'js', 'components', 'iswu', 'integraciones');

/** El catalogo de la demo (la lista de fichas que la galeria pinta). */
const catalogo = (): { tag: string; file: string }[] => {
  try {
    return JSON.parse(Deno.readTextFileSync(join(RAIZ, 'view', 'demo', 'manifest.json'))) as { tag: string; file: string }[];
  } catch {
    return [];
  }
};

/** Las integraciones de ejemplo (las de la pagina de prueba). */
const INTEGRACIONES = normalizarIntegraciones([
  { id: 'INT-01', proveedor: 'Rappi', pais: 'CO', categoria: 'delivery', estado: 'activa' },
  { id: 'INT-02', proveedor: 'Mercado Pago', pais: 'CO', categoria: 'pagos', estado: 'pendiente' },
  { id: 'INT-03', proveedor: 'Facturacion DIAN', pais: 'CO', categoria: 'facturacion', estado: 'error' },
  { id: 'INT-04', proveedor: 'Uber Eats', pais: 'MX', categoria: 'delivery', estado: 'activa' },
  { id: 'INT-05', proveedor: 'Clip', pais: 'MX', categoria: 'pagos', estado: 'pendiente' },
]);

export default definirPruebas([
  {
    nombre: 'W-INC-01 el componente es publico de la LIB y esta en el catalogo de la demo',
    categoria: 'what',
    correr({ expect }) {
      expect('el tag esta en APP_TAGS', APP_TAGS.includes('iswc-integration-catalog'), 'no esta en APP_TAGS');
      expect('el tag tiene ruta publicada', RUTAS['iswc-integration-catalog'] === 'js/components/iswu/integraciones/integration-catalog', `ruta="${RUTAS['iswc-integration-catalog'] ?? ''}"`);
      const ficha = catalogo().find((item) => item.tag === 'iswc-integration-catalog');
      expect('el tag esta en el catalogo de la demo', ficha != null, 'falta en view/demo/manifest.json');
      expect('la ficha apunta al componente', (ficha?.file ?? '').includes('integraciones/integration-catalog.json'), `ficha="${ficha?.file ?? ''}"`);
    },
  },
  {
    nombre: 'W-INC-02 el componente tiene los cuatro archivos',
    categoria: 'what',
    correr({ expect }) {
      for (const archivo of ['integration-catalog.ts', 'integration-catalog.scss', 'integration-catalog.md', 'integration-catalog.json']) {
        expect(`el fichero ${archivo} existe`, existsSync(join(CARPETA, archivo)), 'falta');
      }
      const ficha = JSON.parse(Deno.readTextFileSync(join(CARPETA, 'integration-catalog.json'))) as { $schema: string; tag: string; sections: unknown[] };
      expect('la ficha es iswc-preview/v1', ficha.$schema === 'iswc-preview/v1', `esquema="${ficha.$schema}"`);
      expect('la ficha es del tag', ficha.tag === 'iswc-integration-catalog', `tag="${ficha.tag}"`);
      expect('la ficha tiene secciones', ficha.sections.length > 0, 'sin secciones');
    },
  },
  {
    nombre: 'W-INC-03 la ficha sucia se limpia',
    categoria: 'what',
    correr({ expect }) {
      const limpia = normalizarIntegracion({ id: ' INT-01 ', proveedor: ' Rappi ', pais: ' co ', categoria: ' Delivery ', estado: ' ACTIVA ' });
      expect('el id se limpia', limpia.id === 'INT-01', `id="${limpia.id}"`);
      expect('el proveedor se limpia', limpia.proveedor === 'Rappi', `proveedor="${limpia.proveedor}"`);
      expect('el pais va en mayusculas', limpia.pais === 'CO', `pais="${limpia.pais}"`);
      expect('la categoria va en minusculas', limpia.categoria === 'delivery', `categoria="${limpia.categoria}"`);
      expect('el estado va en minusculas', limpia.estado === 'activa', `estado="${limpia.estado}"`);
      expect('sin estado, la integracion queda pendiente', normalizarIntegracion({}).estado === 'pendiente', `estado="${normalizarIntegracion({}).estado}"`);
      expect('una integracion sin id no entra en la lista', normalizarIntegraciones([{ proveedor: 'Rappi' }]).length === 0, 'ha entrado');
      expect('una lista que no es lista no da integraciones', normalizarIntegraciones(null).length === 0, 'ha dado integraciones');
    },
  },
  {
    nombre: 'W-INC-04 los tres filtros se aplican y son acumulativos',
    categoria: 'what',
    correr({ expect }) {
      expect('sin filtro se ve todo', filtrarIntegraciones(INTEGRACIONES, filtroVacio()).length === 5, 'no se ve todo');
      expect('el filtro vacio no filtra', sinFiltro(filtroVacio()), 'filtra');
      const porPais = filtrarIntegraciones(INTEGRACIONES, { ...filtroVacio(), pais: 'CO' });
      expect('el filtro por pais deja las de ese pais', porPais.length === 3, `visibles=${porPais.length}`);
      expect('el filtro por pais no deja las de otro pais', porPais.every((integracion) => integracion.pais === 'CO'), 'se colaron');
      const porCategoria = filtrarIntegraciones(INTEGRACIONES, { ...filtroVacio(), categoria: 'pagos' });
      expect('el filtro por categoria deja las de esa categoria', porCategoria.length === 2, `visibles=${porCategoria.length}`);
      const porEstado = filtrarIntegraciones(INTEGRACIONES, { ...filtroVacio(), estado: 'activa' });
      expect('el filtro por estado deja las de ese estado', porEstado.length === 2, `visibles=${porEstado.length}`);
      const dos = filtrarIntegraciones(INTEGRACIONES, { pais: 'CO', categoria: 'pagos', estado: 'pendiente' });
      expect('los tres filtros son acumulativos', dos.length === 1, `visibles=${dos.length}`);
      expect('el que pasa los tres es el de Colombia', dos[0]?.id === 'INT-02', `id="${dos[0]?.id ?? ''}"`);
    },
  },
  {
    nombre: 'W-INC-05 los valores de los filtros son los que hay en el catalogo',
    categoria: 'what',
    correr({ expect }) {
      expect('los paises son los que hay', paisesPresentes(INTEGRACIONES).join(',') === 'CO,MX', `paises="${paisesPresentes(INTEGRACIONES).join(',')}"`);
      expect('las categorias son las que hay', categoriasPresentes(INTEGRACIONES).join(',') === 'delivery,pagos,facturacion', `categorias="${categoriasPresentes(INTEGRACIONES).join(',')}"`);
      expect('los estados son los que hay', estadosPresentes(INTEGRACIONES).join(',') === 'activa,pendiente,error', `estados="${estadosPresentes(INTEGRACIONES).join(',')}"`);
      expect('un pais repetido no se repite', paisesPresentes(INTEGRACIONES).filter((pais) => pais === 'CO').length === 1, 'repetido');
    },
  },
  {
    nombre: 'W-INC-06 las etiquetas tienen nombre propio',
    categoria: 'what',
    correr({ expect }) {
      expect('el pais se traduce', etiquetaDePais('CO') === 'Colombia', `pais="${etiquetaDePais('CO')}"`);
      expect('un pais que no se conoce se queda en su codigo', etiquetaDePais('ZZ') === 'ZZ', `pais="${etiquetaDePais('ZZ')}"`);
      expect('la categoria se traduce', etiquetaDeCategoria('facturacion') === 'Facturación', `categoria="${etiquetaDeCategoria('facturacion')}"`);
      expect('una categoria que no se conoce se capitaliza', etiquetaDeCategoria('inventario') === 'Inventario', `categoria="${etiquetaDeCategoria('inventario')}"`);
      expect('el estado se traduce', etiquetaDeEstado('error') === 'Con error', `estado="${etiquetaDeEstado('error')}"`);
      expect('un estado que no se conoce se capitaliza', etiquetaDeEstado('beta') === 'Beta', `estado="${etiquetaDeEstado('beta')}"`);
      expect('sin dato no hay etiqueta', etiquetaDePais('') === '' && etiquetaDeEstado('') === '', 'hay etiqueta');
    },
  },
]);
