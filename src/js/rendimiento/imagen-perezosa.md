# imagen-perezosa — imágenes responsivas y carga diferida

Módulo transversal de rendimiento sin dependencias.
Código: [`src/js/rendimiento/imagen-perezosa.ts`](imagen-perezosa.ts).

## Propósito

La imagen más grande de la pantalla es el LCP (Largest Contentful Paint) y decide cuándo la página parece lista.
Cargarla mal cuesta segundos: pesa de más, se descarga aunque nadie la vea o bloquea el resto de la carga.

Este módulo existe para resolver tres cosas a la vez:

- Declarar el tamaño de las imágenes por adelantado (`width`/`height` implícitos en el `srcset`) para que la página no salte al cargar.
- No pedir la imagen grande cuando se puede pedir una miniatura: `srcset` con variantes de 160, 320 y 640 px.
- Separar la imagen del LCP del resto: la del LCP carga ya (`eager`) y con prioridad alta (`fetchpriority="high"`); las demás, perezosas (`lazy`) y decodificadas sin bloquear (`decoding="async"`).

Además cubre lo que no es una `<img>` nativa (fondos, `<iswc-figure>` dentro de shadow): `observarPerezosas` pasa los `data-src`/`data-srcset` a los atributos reales cuando el nodo se acerca al viewport.

## API

| Export | Firma | Devuelve |
|---|---|---|
| `ANCHOS` | `const ANCHOS: readonly [160, 320, 640]` | Anchos por defecto de las variantes, en px. |
| `nombreVariante` | `nombreVariante(src: string, ancho: number, formato = 'webp'): string` | Nombre de la variante: `a/b.webp` → `a/b-320.webp` (conserva `?query` y `#hash`). |
| `srcsetDe` | `srcsetDe(src: string, anchos = ANCHOS, formato = 'webp'): string` | Cadena `srcset`: `a-160.webp 160w, a-320.webp 320w, a-640.webp 640w`. |
| `OpcionesImagen` | `type OpcionesImagen = { lcp?: boolean; sizes?: string; anchos?: readonly number[]; formato?: string }` | Opciones de carga de una imagen: `lcp`, `sizes`, `anchos` (con `[]` no hay `srcset`) y `formato`. |
| `atributosImagen` | `atributosImagen(src: string, opciones?: OpcionesImagen): Record<string, string>` | Mapa de atributos (`src`, `srcset`, `sizes`, `loading`, `decoding`, `fetchpriority`) listo para aplicar. |
| `aplicarImagen` | `aplicarImagen(el: Element, src: string, opciones?: OpcionesImagen): Element` | El mismo elemento, con los atributos ya puestos. |
| `observarPerezosas` | `observarPerezosas(raiz = document, { margen = '200px', selector = '[data-src],[data-srcset]' }?): () => void` | Función que deja de observar (desconecta el `IntersectionObserver`). |

### `nombreVariante`

```ts
import { nombreVariante } from './rendimiento/imagen-perezosa.ts';

nombreVariante('img/foto.webp', 320); // "img/foto-320.webp"
```

### `srcsetDe`

```ts
import { srcsetDe } from './rendimiento/imagen-perezosa.ts';

srcsetDe('img/foto.webp'); // "img/foto-160.webp 160w, img/foto-320.webp 320w, img/foto-640.webp 640w"
```

### `atributosImagen`

```ts
import { atributosImagen } from './rendimiento/imagen-perezosa.ts';

atributosImagen('img/foto.webp', { lcp: true });
// { src, loading: "eager", decoding: "sync", srcset, sizes, fetchpriority: "high" }
```

### `aplicarImagen`

```ts
import { aplicarImagen } from './rendimiento/imagen-perezosa.ts';

aplicarImagen(document.querySelector('img'), 'img/foto.webp', { lcp: true });
```

### `observarPerezosas`

```ts
import { observarPerezosas } from './rendimiento/imagen-perezosa.ts';

const parar = observarPerezosas(document, { margen: '300px' });
parar();
```

## Ejemplos

Imagen principal (la del LCP) en la cabecera, con prioridad alta:

```ts
import { aplicarImagen } from './rendimiento/imagen-perezosa.ts';

const hero = document.querySelector('#hero img');
aplicarImagen(hero, 'img/hero.webp', { lcp: true, sizes: '100vw' });
```

Rejilla de miniaturas con variantes y carga perezosa:

```ts
import { aplicarImagen, srcsetDe } from './rendimiento/imagen-perezosa.ts';

for (const foto of fotos) {
  const img = document.createElement('img');
  img.alt = foto.titulo;
  aplicarImagen(img, foto.ruta, { sizes: '(min-width: 900px) 30vw, 100vw' });
  rejilla.appendChild(img);
}
```

Fondos y componentes que no son `<img>` nativa, diferidos con `data-src`:

```ts
import { observarPerezosas } from './rendimiento/imagen-perezosa.ts';

document.querySelectorAll('.panel-fondo').forEach((n) => {
  n.setAttribute('data-src', n.getAttribute('data-fondo'));
});
observarPerezosas(document, { margen: '200px' });
```

## Reglas para LLM

- La imagen del LCP va siempre `eager` + `fetchpriority="high"`; el resto, `lazy` + `decoding="async"`.
- Marca como LCP una sola imagen por pantalla: si marcas varias, el navegador no sabe cuál priorizar y ninguna lo es.
- No inventes anchos: usa `ANCHOS` (160, 320, 640) para que las variantes existan en disco.
- La convención de nombres es el contrato entre este módulo y el generador: `foto.webp` → `foto-320.webp`.
- Si cambias la convención, cambia a la vez `nombreVariante` en este módulo y `variante` en [`agents/scripts/rendimiento/thumbs.ts`](../../agents/scripts/rendimiento/thumbs.ts), o el `srcset` apuntará a archivos que no existen.
- `anchos: []` desactiva el `srcset`: úsalo cuando no hay miniaturas en disco y solo hay la original.
- `sizes` debe describir el ancho real de la imagen en pantalla; sin `sizes` el navegador asume `100vw` y puede descargar la variante equivocada.
- No amplíes la original: si el ancho pedido es mayor que la imagen, `ffmpeg` recorta el ancho a `min(iw, ancho)` y no deforma ni agranda.
- Para lo que no es `<img>` nativa, usa `data-src`/`data-srcset` y `observarPerezosas`; no pongas `loading="lazy"` en un div.
- No uses `loading="lazy"` en la imagen del LCP: retrasa justo lo que se quiere medir primero.

## Consumo por CDN con SHA pineado

Este repo (`iswc-ui-kit`) se consume siempre con el SHA del commit verificado, nunca con `@main` ni con `@latest`:

```html
<script type="module">
  import { aplicarImagen } from 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/iswc-ui-kit@<sha>/dist/cdn/js/rendimiento/imagen-perezosa.min.mjs';
  aplicarImagen(document.querySelector('#hero img'), 'img/hero.webp', { lcp: true });
</script>
```

`<sha>` es el SHA (40 hex) del commit de `iswc-ui-kit` donde se verificó el consumo; se sustituye por el valor real al publicar.
El pin del kit base (`is-webcomponents`) que usa esta lib es aparte y vive en `deno.json`:
`https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@f50d0523c680e52d29be8ceb1c6b2c0a260ff03a/dist/cdn/`.

## Verificación y dependencias

- No depende de ningún otro módulo del kit: es código plano del navegador.
- Comparte la convención de nombres de variantes con [`agents/scripts/rendimiento/thumbs.ts`](../../agents/scripts/rendimiento/thumbs.ts), que genera los archivos que este `srcset` referencia.
- Se verifica comprobando que cada URL del `srcset` responde 200 y que la imagen del LCP pide su recurso antes que las demás.
- Los enlaces internos de esta espina: [carga-diferida.md](carga-diferida.md) y [bundle.md](bundle.md).
