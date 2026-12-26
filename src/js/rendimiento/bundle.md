# bundle — precargas e importaciones en reposo

Módulo transversal de rendimiento sin dependencias externas.
Código: [`src/js/rendimiento/bundle.ts`](bundle.ts).

## Propósito

El navegador decide qué descarga antes que el resto, y no siempre acierta: lo que discovers tarde (una fuente, un JSON, un módulo que solo se necesita tras un clic) se descarga tarde y en el peor momento.

Este módulo existe para que la página declare por adelantado lo que sí va a necesitar:

- `precargar` inserta un `<link rel="preload">` para un recurso crítico descubierto tarde.
- `precargarModulos` inserta los `<link rel="modulepreload">` del cierre de módulos de una ruta, para que el waterfall de importaciones sea plano.
- `importarEnReposo` trae el código de una parte NO crítica en un rato libre del hilo.
- `htmlPrecargas` devuelve el mismo bloque de precargas como texto, para escribirlo en el `<head>` durante el build.

Todo es idempotente: no se repite un `preload` ya puesto, ni en el DOM ni entre llamadas.

## API

| Export | Firma | Devuelve |
|---|---|---|
| `precargar` | `precargar(url: string, as: 'fetch' \| 'font' \| 'image' \| 'style' \| 'script', extra?: Record<string, string>): HTMLLinkElement \| null` | El `<link>` creado, o `null` si ya estaba. `fetch` y `font` van con `crossorigin="anonymous"`. |
| `precargarModulos` | `precargarModulos(urls: Iterable<string>): HTMLLinkElement[]` | Los `<link rel="modulepreload">` realmente añadidos (los repetidos no se cuentan). |
| `importarEnReposo` | `importarEnReposo<T>(cargar: () => Promise<T>, opciones?: OpcionesReposo): Promise<T>` | Promesa con el módulo importado, resuelto en un rato libre del hilo. |
| `htmlPrecargas` | `htmlPrecargas({ modulos?: string[]; recursos?: { href: string; as: string }[] }): string` | El bloque `<link>` como texto, listo para escribirlo en el `<head>`. |

### `precargar`

```ts
import { precargar } from './rendimiento/bundle.ts';

precargar('/api/datos.json', 'fetch');
```

### `precargarModulos`

```ts
import { precargarModulos } from './rendimiento/bundle.ts';

precargarModulos(['/js/ruta.js', '/js/detalle.js']);
```

### `importarEnReposo`

```ts
import { importarEnReposo } from './rendimiento/bundle.ts';

const { Panel } = await importarEnReposo(() => import('./panel.ts'));
```

### `htmlPrecargas`

```ts
import { htmlPrecargas } from './rendimiento/bundle.ts';

const head = htmlPrecargas({
  modulos: ['/js/ruta.js'],
  recursos: [{ href: '/api/datos.json', as: 'fetch' }],
});
```

## Ejemplos

Precargar el JSON de la vista antes de que el usuario navegue:

```ts
import { precargar } from './rendimiento/bundle.ts';

router.on('antes-de-navegar', (ruta) => {
  if (ruta === '/facturas') precargar('/api/facturas.json', 'fetch');
});
```

Cerrar el bundle de una ruta con `modulepreload` para aplanar el waterfall:

```ts
import { htmlPrecargas, precargarModulos } from './rendimiento/bundle.ts';

const bloque = htmlPrecargas({
  modulos: ['/js/vista/facturas.js', '/js/vista/facturas-tabla.js'],
  recursos: [{ href: '/api/facturas.json', as: 'fetch' }],
});
document.head.insertAdjacentHTML('beforeend', bloque);
precargarModulos(['/js/vista/facturas.js']);
```

Traer el editor pesado solo cuando hace falta:

```ts
import { importarEnReposo } from './rendimiento/bundle.ts';

async function abrirEditor() {
  const { Editor } = await importarEnReposo(() => import('./editor.ts'), { timeout: 3000 });
  return new Editor('#contenedor');
}
```

## Reglas para LLM

- Precarga solo lo que es crítico y se descubre tarde; precargar de más quita ancho de banda a lo que sí hace falta ya.
- `fetch` y `font` siempre con `crossorigin="anonymous"`: sin él, el navegador descarga el recurso dos veces (la precarga no se reutiliza) y la fuente puede no aplicarse.
- No precargues con `as="script"` un módulo: para módulos usa `precargarModulos` (`modulepreload`), que es lo que el navegador reutiliza al importar.
- La precarga no sustituye a la petición real: la petición debe seguir diciendo qué recurso quiere, o la precarga no sirve de nada.
- `importarEnReposo` es para código NO crítico: si el usuario espera ese módulo para ver lo que pidió, impórtalo directamente.
- Todo el módulo es idempotente: no hace falta llevar un registro propio de precargas ya hechas.
- `htmlPrecargas` escapa `&`, `"` y `<` de las URLs: úsalo en el build en lugar de concatenar HTML a mano.
- Si el HTML del build ya trae las precargas, no repitas la misma URL en runtime: el segundo `preload` se ignora, pero ocupa bytes.
- `importarEnReposo` hereda el comportamiento de [`enReposo`](carga-diferida.md): si el hilo nunca queda libre, la tarea corre al vencer `timeout`.

## Consumo por CDN con SHA pineado

Este repo (`iswc-ui-kit`) se consume siempre con el SHA del commit verificado, nunca con `@main` ni con `@latest`:

```html
<script type="module">
  import { precargar, precargarModulos } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/iswc-ui-kit@<sha>/dist/cdn/js/rendimiento/bundle.min.mjs';
  precargarModulos(['/js/ruta.js']);
  precargar('/api/datos.json', 'fetch');
</script>
```

`<sha>` es el SHA (40 hex) del commit de `iswc-ui-kit` donde se verificó el consumo; se sustituye por el valor real al publicar.
El pin del kit base (`is-webcomponents`) que usa esta lib es aparte y vive en `deno.json`:
`https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/`.

## Verificación y dependencias

- Depende de [`carga-diferida.ts`](carga-diferida.md): `importarEnReposo` usa `enReposo` y su tipo `OpcionesReposo`.
- No depende de más: el resto es DOM puro (`<link>` al `<head>`).
- Se verifica en el navegador: las precargas deben verse en la pestaña Network como peticiones iniciadas antes del resto, y el recurso no debe descargarse dos veces.
- El HTML que genera `htmlPrecargas` se puede volcar en el `<head>` del HTML de la vista durante el build, para que la precarga exista antes de que corra JavaScript.
- Los enlaces internos de esta espina: [carga-diferida.md](carga-diferida.md) e [imagen-perezosa.md](imagen-perezosa.md).
