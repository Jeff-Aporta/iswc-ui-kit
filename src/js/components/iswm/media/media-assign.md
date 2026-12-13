---
tag: iswc-media-assign
tags:
  - iswc-media-assign
category: media
status: public
source: ./media-assign.ts
style: ./media-assign.scss
preview: ./media-assign.json
---
# `<iswc-media-assign>`

## Propósito

La imagen de cada producto (o de cada nodo de la jerarquía): la galería de imágenes, la vista previa
del resultado y el guardado de lo que se asigna.

Es un Web Component (vanilla, con Shadow DOM) sobre el molde reactivo del kit.

## Cuándo usarlo

El catálogo de una carta o de una tienda: elegir la foto de cada producto, o la foto de una sección
que heredan sus productos.

## Cuándo no usarlo

Para subir o recortar imágenes (usar `<iswc-image-editor>`). Para un mosaico de imágenes sin
asignación (usar `<iswc-carousel>` o `<iswc-parallax-collage>`).

## Importación

```js
import './media-assign.js';
```

## Ejemplo mínimo

```html
<iswc-media-assign></iswc-media-assign>
```

```js
const el = document.querySelector('iswc-media-assign');
el.imagenes = [{ id: 'i1', url: '/img/bandeja.png', titulo: 'Bandeja' }];
el.productos = [{ id: 'p1', nombre: 'Bandeja', categoria: 'c1' }];
el.jerarquia = [{ id: 'c1', nombre: 'Entrantes' }];
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `modo` | string | `producto` \| `jerarquia`. Default `producto`. |
| `base` | string | La base de datos del navegador (el motor de DER). Default `iswc-media-assign`. |
| `seleccion` | string | El id del objetivo seleccionado (vacío: el primero). |
| `etiqueta-galeria` | string | El título de la galería (vacío: el texto del idioma). |
| `etiqueta-objetivos` | string | El título de la lista de objetivos (vacío: el texto del idioma). |
| `etiqueta-previa` | string | El título de la vista previa (vacío: el texto del idioma). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `imagenes` | lectura/escritura | Las imágenes de la galería (`MediaImagen[]`). No es un atributo: es JSON. |
| `productos` | lectura/escritura | Los productos y su categoría (`MediaProducto[]`). No es un atributo: es JSON. |
| `jerarquia` | lectura/escritura | Los nodos de la jerarquía y su padre (`MediaNodo[]`). No es un atributo: es JSON. |
| `asignaciones` | lectura | Las asignaciones guardadas (las leídas de la base de datos del navegador). |
| `asignacionActual` | lectura | La imagen que tiene el objetivo seleccionado: `{ imagen, propia, origen }` o `null`. |

### Slots

| Slot | Uso |
| --- | --- |
| — | No expone slots: la galería, los objetivos y la vista previa se generan desde las propiedades. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-media-assign-change` | `{ objetivo: string, imagen: string, modo: 'producto' \| 'jerarquia', propia: boolean }` | no |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-media-assign-change` | Emitido cuando a un objetivo se le asigna (o se le quita) una imagen. |

<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-media-assign');
el.addEventListener('iswc-media-assign-change', (e) => {
  console.log('imagen de', e.detail.objetivo, '->', e.detail.imagen);
});
```

</details>

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `asignar(imagen)` | Asigna una imagen al objetivo seleccionado (la guarda en la base de datos del navegador). |
| `quitar()` | Quita la asignación propia del objetivo seleccionado (la heredada sigue igual). |
| `recargar()` | Relee las asignaciones de la base de datos del navegador y repinta. |
| `asignacionActual` | La imagen que tiene el objetivo seleccionado y de dónde viene. |

### CSS parts

| Part | Uso |
| --- | --- |
| `root` | La caja de las tres zonas (`::part(root)`). |
| `objetivos` | La zona de los objetivos. |
| `lista-objetivos` | La lista de objetivos (los productos o los nodos). |
| `objetivo` | Cada objetivo de la lista. |
| `galeria` | La zona de la galería. |
| `rejilla` | La rejilla de imágenes. |
| `imagen` | Cada imagen de la galería. |
| `previa` | La zona de la vista previa. |
| `previa-imagen` | La imagen de la vista previa. |
| `pie` | El pie de la vista previa («Asignada» o «Heredada de …»). |
| `quitar` | El botón que quita la asignación propia. |
| `vacio-galeria` | El aviso de que no hay imágenes. |
| `vacio-objetivos` | El aviso de que no hay objetivos. |

### Custom states

| Estado | Uso |
| --- | --- |
| `vacio` | `:state(vacio)`: la galería no tiene imágenes. |
| `sin-objetivos` | `:state(sin-objetivos)`: no hay productos ni nodos que asignar. |
| `heredada` | `:state(heredada)`: la imagen de la vista previa la hereda el objetivo de un ancestro. |

### CSS custom properties

| Propiedad | Default | Uso |
| --- | --- | --- |
| — | — | No declara propiedades propias: usa los tokens del tema (`--iswc-*`). |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

- La lista de objetivos es la de los productos (modo `producto`) o la de los nodos de la jerarquía
  (modo `jerarquia`, con la sangría de su nivel).
- La imagen que tiene un objetivo es la suya propia o, si no tiene, la del ancestro más cercano
  (su categoría y los ancestros de la categoría). La vista previa dice de dónde viene.
- En la galería, la imagen que tiene el objetivo aparece marcada (la propia y la heredada).
- Pulsar una imagen de la galería la asigna al objetivo seleccionado y la guarda en la base de datos
  del navegador (una fila por objetivo).
- «Quitar la asignación» borra la fila del objetivo seleccionado: la heredada sigue igual.
- Las asignaciones se releen cuando cambia la base de datos y al conectar el componente.

## Dependencias y componentes relacionados

- [`../iswu/forms/tenant-selector.ts`](../iswu/forms/tenant-selector.ts): el selector del cliente
  activo (la jerarquía de clientes y su alcance de datos).
- [`../iswu/navigation/tree.ts`](../iswu/navigation/tree.ts): la jerarquía de la carta.
- [`./figure.ts`](./figure.ts) y [`./theme-img.ts`](./theme-img.ts): la imagen con su pie.

## Accesibilidad

- Cada objetivo y cada imagen de la galería son botones: se llegan con el tabulador y se activan con
  Enter o Espacio.
- En la galería, las flechas mueven el foco entre imágenes (roving tabindex) y `Home`/`End` van a la
  primera y a la última.
- El botón de la imagen activa lleva `aria-pressed`: dice si esa imagen es la del objetivo.
- La vista previa es una `<figure>` con su pie: el texto alternativo de la imagen es su título.
- El objetivo seleccionado se marca con `aria-pressed="true"`.

## Ejemplo avanzado

```html
<iswc-media-assign id="asignar" modo="jerarquia"></iswc-media-assign>
```

```js
const el = document.querySelector('#asignar');
el.base = 'iswc-carta';
el.jerarquia = [
  { id: 'c1', nombre: 'Entrantes' },
  { id: 'c2', nombre: 'Platos', padreId: 'c1' },
];
el.imagenes = [{ id: 'i1', url: '/img/entrantes.png', titulo: 'Entrantes' }];
el.addEventListener('iswc-media-assign-change', (e) => {
  console.log(e.detail.objetivo, e.detail.imagen, e.detail.propia);
});
```

## Errores comunes

- Poner las imágenes en el atributo: son JSON y van como propiedad (`el.imagenes = [...]`).
- Guardar la asignación a un producto en vez de a su categoría: en el modo `jerarquia` el objetivo es
  un nodo, y sus descendientes heredan.
- Esperar que la imagen heredada se pueda quitar desde el producto: solo se quita la propia.

## Reglas para LLM

- Reusar el componente y sus dependencias antes de implementación paralela.
- Mantener los nombres exactos de los tags y de la API.
- Booleano se activa por presencia; no usar `attr="false"`.
- Leer callers/shared antes de cambiar; corregir raíz común.
- No modificar la API basándose solo en el preview.

## Fuentes

- [`./media-assign.ts`](./media-assign.ts) — la implementación.
- [`./schemas/media-assign.schemas.ts`](./schemas/media-assign.schemas.ts) — los tipos de las props y del evento.
- [`./utils/media-assign-db.ts`](./utils/media-assign-db.ts) — las asignaciones en la base de datos del navegador.
