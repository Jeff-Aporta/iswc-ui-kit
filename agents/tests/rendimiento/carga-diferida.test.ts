// @contexto INDICE.md · agents/skills/README.md
// carga-diferida.test.ts — el programador de carga escalonada cede el hilo entre trozos y la cola
// corre las tareas por prioridad (critica, visible, reposo).
//
//   W-RND-CD-01  porTrozos cede el hilo entre trozos y procesa TODOS los elementos en orden
//   W-RND-CD-02  la ColaDiferida corre la tarea critica antes que las demas
//   W-RND-CD-03  la ColaDiferida corre la tarea visible antes que la de reposo
//   W-RND-CD-04  listo() resuelve solo cuando termino todo lo encolado
//   W-RND-CD-05  enReposo devuelve el valor de la funcion y las esperas del hilo resuelven
//
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { ColaDiferida, ceder, enReposo, porTrozos, trasCarga, trasPrimerPintado } from '../../../src/js/rendimiento/carga-diferida.ts';

export default definirPruebas([
  {
    nombre: 'W-RND-CD-01 porTrozos cede el hilo entre trozos y procesa todos los elementos en orden',
    categoria: 'what',
    timeoutMs: 30000,
    async correr({ expect }) {
      const total = 50;
      const items = Array.from({ length: total }, (_, i) => i);
      const marcas: number[] = [];
      const vistos = new Set<number>();
      let observando = true;
      const observador = (async (): Promise<void> => {
        while (observando) {
          vistos.add(marcas.length);
          await ceder();
        }
      })();
      const proceso = porTrozos(items, (_item, i) => {
        marcas.push(i);
      }, { presupuesto: 0 });
      expect('el bucle no proceso todo de golpe', marcas.length < total, `proceso ${marcas.length} de ${total} antes de ceder`);
      await proceso;
      observando = false;
      await observador;
      const parciales = [...vistos].filter((v) => v > 0 && v < total);
      expect('el bucle cedio el hilo entre trozos', parciales.length > 0, `cuantos se vieron en cada corte: ${[...vistos].join(',')}`);
      expect('proceso todos los elementos', marcas.length === total, `proceso ${marcas.length} de ${total}`);
      expect('los proceso en orden', marcas.every((v, i) => v === i), `orden: ${marcas.join(',')}`);
    },
  },
  {
    nombre: 'W-RND-CD-02 la ColaDiferida corre la tarea critica antes que las demas',
    categoria: 'what',
    timeoutMs: 30000,
    async correr({ expect }) {
      const marcas: string[] = [];
      const cola = new ColaDiferida();
      cola.agregar(() => {
        marcas.push('reposo');
      }, 'reposo');
      cola.agregar(() => {
        marcas.push('visible');
      }, 'visible');
      cola.agregar(() => {
        marcas.push('critica');
      }, 'critica');
      expect('la tarea de reposo queda en espera', cola.enEspera === 1, `en espera: ${cola.enEspera}`);
      expect('nada corre de golpe al encolar', marcas.length === 0, `corrieron ya: ${marcas.join(',')}`);
      await cola.listo();
      expect('corrieron las tres tareas', marcas.length === 3, `corrieron ${marcas.length}`);
      expect('la tarea critica es la primera', marcas[0] === 'critica', `orden: ${marcas.join(',')}`);
    },
  },
  {
    nombre: 'W-RND-CD-03 la ColaDiferida corre la tarea visible antes que la de reposo',
    categoria: 'what',
    timeoutMs: 30000,
    async correr({ expect }) {
      const marcas: string[] = [];
      const cola = new ColaDiferida();
      cola.agregar(() => {
        marcas.push('reposo');
      }, 'reposo');
      cola.agregar(() => {
        marcas.push('visible');
      }, 'visible');
      cola.agregar(() => {
        marcas.push('critica');
      }, 'critica');
      await cola.listo();
      const visible = marcas.indexOf('visible');
      const reposo = marcas.indexOf('reposo');
      expect('la tarea visible corre antes que la de reposo', visible >= 0 && reposo >= 0 && visible < reposo, `orden: ${marcas.join(',')}`);
    },
  },
  {
    nombre: 'W-RND-CD-04 listo() resuelve solo cuando termino todo lo encolado',
    categoria: 'what',
    timeoutMs: 30000,
    async correr({ expect }) {
      const marcas: number[] = [];
      const cola = new ColaDiferida();
      for (let i = 0; i < 5; i++) {
        cola.agregar(() => {
          marcas.push(i);
        }, 'reposo');
      }
      await cola.listo();
      expect('corrieron las cinco tareas', marcas.length === 5, `corrieron ${marcas.length}`);
      expect('corrieron en el orden en que se encolaron', marcas.join(',') === '0,1,2,3,4', `orden: ${marcas.join(',')}`);
      expect('la cola ya no tiene nada en espera', cola.enEspera === 0, `en espera: ${cola.enEspera}`);
    },
  },
  {
    nombre: 'W-RND-CD-05 enReposo devuelve el valor de la funcion y las esperas del hilo resuelven',
    categoria: 'what',
    timeoutMs: 30000,
    async correr({ expect }) {
      const valor = await enReposo(() => 42);
      expect('enReposo devuelve el valor de la funcion', valor === 42, `valor: ${valor}`);
      const conTope = await enReposo((d) => d.didTimeout === false, { timeout: 100 });
      expect('enReposo pasa el contexto de reposo', conTope === true, `contexto: ${conTope}`);
      let cedido = false;
      let pintado = false;
      let cargado = false;
      await Promise.all([
        ceder().then(() => {
          cedido = true;
        }),
        trasPrimerPintado().then(() => {
          pintado = true;
        }),
        trasCarga().then(() => {
          cargado = true;
        }),
      ]);
      expect('ceder resuelve', cedido, 'ceder no resolvio');
      expect('trasPrimerPintado resuelve', pintado, 'trasPrimerPintado no resolvio');
      expect('trasCarga resuelve', cargado, 'trasCarga no resolvio');
    },
  },
]);
