# carga-diferida — programador de carga escalonada

Módulo transversal de rendimiento sin dependencias.
Código: [`src/js/rendimiento/carga-diferida.ts`](carga-diferida.ts).

## Propósito

Una página web no se dibuja entera de golpe: se pinta lo que el usuario ve y el resto llega después.
Este módulo programa ese "después" de forma explícita y medible.

Existe porque el trabajo que se ejecuta durante el primer pintado retrasa la primera pintura útil y genera tareas largas que bloquean la entrada del usuario.
Sus tres piezas son:

- `enReposo` ejecuta una tarea en un rato libre del hilo principal.
- `ceder` devuelve el hilo al navegador un instante para que pueda pintar y atender la entrada.
- `porTrozos` parte un trabajo largo en trozos que nunca pasan del presupuesto de milisegundos.

Sobre ellas se apoya `ColaDiferida`, que ordena tareas por prioridad: lo crítico corre ya, lo visible tras el primer pintado y lo accesorio en ratos libres.

Todas las funciones devuelven una `Promise`, y todas degradan con elegancia donde la API moderna no existe (`requestIdleCallback`, `scheduler.yield`, `requestAnimationFrame`).

## API

| Export | Firma | Devuelve |
|---|---|---|
| `OpcionesReposo` | `type OpcionesReposo = { timeout?: number }` | Opciones de una tarea diferida: `timeout` es el tope de espera en ms antes de ejecutar igual. |
| `enReposo` | `enReposo<T>(fn: (d: Deadline) => T, { timeout = 2000 }?): Promise<T>` | Promesa con el resultado de `fn`, ejecutada en un rato libre o al vencer `timeout`. |
| `ceder` | `ceder(): Promise<void>` | Promesa que resuelve tras devolver el hilo al navegador. |
| `trasPrimerPintado` | `trasPrimerPintado(): Promise<void>` | Promesa que resuelve tras el primer pintado del documento. |
| `trasCarga` | `trasCarga(): Promise<void>` | Promesa que resuelve cuando el documento terminó de cargar (o ya de inmediato). |
| `porTrozos` | `porTrozos<T>(items: Iterable<T>, fn: (item: T, i: number) => void, { presupuesto = 8 }?): Promise<void>` | Promesa que resuelve cuando se recorrió la colección por completo. |
| `Prioridad` | `type Prioridad = 'critica' \| 'visible' \| 'reposo'` | Nivel de urgencia de una tarea de la cola. |
| `ColaDiferida` | `new ColaDiferida(opciones?: OpcionesReposo)` | Cola de tareas escalonadas. |
| `ColaDiferida.agregar` | `agregar<T>(fn: () => T \| Promise<T>, prioridad?: Prioridad): Promise<T>` | Promesa con el resultado de la tarea encolada. |
| `ColaDiferida.enEspera` | `get enEspera(): number` | Número de tareas esperando un rato libre. |
| `ColaDiferida.listo` | `listo(): Promise<void>` | Promesa que resuelve cuando todo lo encolado terminó, aunque alguna tarea haya fallado. |

### `enReposo`

```ts
import { enReposo } from './rendimiento/carga-diferida.ts';

await enReposo(() => precalcularTotales(), { timeout: 2000 });
```

### `ceder`

```ts
import { ceder } from './rendimiento/carga-diferida.ts';

pintarFila(fila);
await ceder();
```

### `trasPrimerPintado`

```ts
import { trasPrimerPintado } from './rendimiento/carga-diferida.ts';

await trasPrimerPintado();
montarBanner();
```

### `trasCarga`

```ts
import { trasCarga } from './rendimiento/carga-diferida.ts';

await trasCarga();
telemetria('pagina-lista');
```

### `porTrozos`

```ts
import { porTrozos } from './rendimiento/carga-diferida.ts';

await porTrozos(filas, (fila, i) => renderFila(fila, i), { presupuesto: 8 });
```

### `ColaDiferida`

```ts
import { ColaDiferida } from './rendimiento/carga-diferida.ts';

const cola = new ColaDiferida();
cola.agregar(() => pintarEncabezado(), 'critica');
cola.agregar(() => montarModulo(1), 'visible');
cola.agregar(() => precalcular(), 'reposo');
await cola.listo();
```

## Ejemplos

Hidratar una lista larga sin bloquear la entrada:

```ts
import { porTrozos } from './rendimiento/carga-diferida.ts';

const filas = await api.listar();
await porTrozos(filas, (fila, i) => {
  const li = document.createElement('li');
  li.textContent = fila.nombre;
  lista.appendChild(li);
  if (i === 0) lista.dataset.primera = 'ok';
}, { presupuesto: 8 });
```

Cargar el módulo de un panel que todavía no se ve:

```ts
import { ColaDiferida } from './rendimiento/carga-diferida.ts';

const cola = new ColaDiferida({ timeout: 3000 });

export async function abrirPanelAvanzado() {
  cola.agregar(() => import('./panel-avanzado.ts'), 'visible');
  return cola.listo();
}
```

Separar el trabajo de arranque en fases medibles:

```ts
import { trasPrimerPintado, trasCarga } from './rendimiento/carga-diferida.ts';
import { importarEnReposo } from './rendimiento/bundle.ts';

await trasPrimerPintado();
await trasCarga();
await importarEnReposo(() => import('./telemetria.ts'));
```

## Reglas para LLM

- Usa `enReposo` para trabajo NO crítico que no bloquea la interacción: analítica, reindexado, cálculos de métricas, warming de cachés.
- Usa `ceder` dentro de un bucle o un manejador de evento cuando la siguiente iteración no depende de inmediato del usuario; ceder no programa para más tarde, solo devuelve el hilo.
- Usa `porTrozos` para listas largas o para hidratar muchas piezas: mantén el presupuesto en 8 ms o menos para no generar tareas largas (TBT).
- Usa `trasPrimerPintado` para lo que el usuario ve en pantalla pero no estaba en el primer HTML (el banner, el breadcrumb, el contador).
- No pongas trabajo crítico en `reposo`: si la pantalla no puede estar útil sin ese dato, va como `critica` o `visible`.
- `ColaDiferida.agregar` devuelve la promesa del resultado: úsala cuando quien encola necesita el valor; si no, basta con el efecto secundario.
- No anides `enReposo` dentro de `enReposo`: la cola interna nunca se drena porque el hilo está ocupado esperando.
- `enReposo` tiene un tope (`timeout`, 2000 ms por defecto): si la tarea no debe esperar tanto, bajarlo; si puede ser infinita, subirse.
- `trasCarga` resuelve de inmediato si el documento ya cargó: no hace falta comprobar `readyState` antes.
- El módulo no depende de nada: se puede importar suelto en cualquier vista o componente.

## Consumo por CDN con SHA pineado

Este repo (`iswc-ui-kit`) se consume siempre con el SHA del commit verificado, nunca con `@main` ni con `@latest`:

```html
<script type="module">
  import { enReposo, ceder } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/iswc-ui-kit@<sha>/dist/cdn/js/rendimiento/carga-diferida.min.mjs';
  await enReposo(() => prepararModulo());
</script>
```

`<sha>` es el SHA (40 hex) del commit de `iswc-ui-kit` donde se verificó el consumo; se sustituye por el valor real al publicar.
El pin del kit base (`is-webcomponents`) que usa esta lib es aparte y vive en `deno.json`:
`https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@a095db1a22a16a8ceaa0e77010f886449c66ce33/dist/cdn/`.

## Verificación y dependencias

- No depende de ningún otro módulo del kit: es código plano del navegador.
- No necesita transpilación ni bundle propio: el build lo publica como `dist/cdn/js/rendimiento/carga-diferida.min.mjs`.
- Se verifica en el navegador: en un entorno sin `requestIdleCallback` (o sin `scheduler.yield`) el respaldo por `setTimeout` mantiene el mismo contrato.
- Los enlaces internos de esta espina: [imagen-perezosa.md](imagen-perezosa.md) y [bundle.md](bundle.md).
