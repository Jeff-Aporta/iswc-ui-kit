---
tag: iswc-qrcode
tags:
  - iswc-qrcode
category: media
status: public
source: ./qrcode.ts
style: ./qrcode.scss
preview: ./qrcode.json
---
# `<iswc-qrcode>`

## Propósito

QR en SVG con su enlace y su caducidad: el QR de una mesa o de una caja caduca solo y caduca
antes cuando se revoca.

Es un Web Component (vanilla, con Shadow DOM) sobre el molde reactivo del kit.

## Cuándo usarlo

La carta digital de una mesa, el QR de pick up de una caja, el enlace de descarga, el correo o el
wifi: cualquier carga que deba leerse con la cámara de un teléfono.

## Cuándo no usarlo

Para códigos lineales de etiqueta usar `<iswc-barcode>`. Sin salida a internet el generador no
carga (ver «Dependencias»).

## Importación

```js
import './qrcode.js';
```

## Ejemplo mínimo

```html
<iswc-qrcode value="https://acme.com"></iswc-qrcode>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `value` | string | Texto a codificar (modo `libre`). |
| `level` | string | `L` \| `M` \| `Q` \| `H`. Corrección de errores. Default `L`. |
| `cell` | number | Tamaño del módulo del SVG (en píxeles del SVG). Default `4`. |
| `margin` | number | Módulos de zona de silencio. Default `2`. |
| `fg` | string | Color de los módulos. Vacío = `currentColor`. |
| `bg` | string | Color de fondo. Vacío = transparente. |
| `modo` | string | `libre` \| `mesa` \| `caja`. Default `libre`. |
| `codigo` | string | El código de la mesa o de la caja (la fila de la base de datos del navegador). |
| `url` | string | El enlace del QR (cuando no hay fila en la base de datos). |
| `caduca` | string | La caducidad: ISO 8601 o epoch en milisegundos. Vacío = sin caducidad. |
| `revocado` | boolean | El QR está revocado (caduca a propósito). |
| `base` | string | La base de datos del navegador (el motor de DER). Default `iswc-qrcode`. |
| `etiqueta` | string | El nombre visible de la mesa o de la caja. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `contenido` | lectura | El texto que codifica el QR (el de la fila de la base de datos o el que le pasan). |
| `estadoQr` | lectura | `activo` \| `caducado` \| `revocado` \| `vacio`. |
| `registro` | lectura | La fila de la mesa o de la caja en la base de datos (o `null`). |
| `svg` | lectura | Nodo `<svg>` generado, o `null` si no hay QR (pasa el shadow, no es un atributo). |

### Slots

| Slot | Uso |
| --- | --- |
| — | No expone slots: el contenido se genera desde `value`, `url` o de la fila de la base de datos. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-render` | `{ svg: SVGElement }` | no |
| `iswc-qrcode-estado` | `{ estado: 'activo' \| 'caducado' \| 'revocado' \| 'vacio', modo: string, codigo: string, contenido: string, caduca: number \| null }` | no |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-render` | Emitido al pintar el QR (lleva el nodo `<svg>`). |
| `iswc-qrcode-estado` | Emitido cuando el estado del QR cambia (caduca solo, se revoca o vuelve a la vida). |


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-qrcode');
el.addEventListener('iswc-qrcode-estado', (e) => {
  console.log('estado del QR', e.detail.estado);
});
```

</details>

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `dataURL(type = 'image/png')` | Promise con el dataURL del QR rasterizado (o `null` si no hay QR). |
| `recargar()` | Relee la fila de la base de datos y repinta. |
| `revocar()` | Revoca el QR: deja de ser válido (la fila queda revocada en la base de datos). |
| `restaurar()` | Devuelve el QR a la vida (la fila deja de estar revocada). |

### CSS parts

| Part | Uso |
| --- | --- |
| `root` | La caja del QR (`::part(root)`). |
| `etiqueta` | El nombre visible de la mesa o de la caja. |
| `canvas` | El contenedor del `<svg>`. |
| `aviso` | El aviso (región viva): «QR caducado» o «QR revocado». |
| `caducidad` | La fecha de caducidad y lo que queda. |
| `enlace` | La fila del enlace; `enlace-texto` es el `<a>`. |
| `status` | `<output>` con el estado de carga o el error del generador. |

### Custom states

| Estado | Uso |
| --- | --- |
| `activo` | `:state(activo)`: el QR es válido. |
| `caducado` | `:state(caducado)`: pasó la fecha de caducidad. |
| `revocado` | `:state(revocado)`: el QR se revocó (caduca a propósito). |
| `vacio` | `:state(vacio)`: no hay contenido que codificar. |

### CSS custom properties

| Propiedad | Default | Uso |
| --- | --- | --- |
| `--iswc-qrcode-size` | `10em` | El tamaño del QR (el SVG se escala con CSS). |

El resto son tokens del tema (`--iswc-*`).

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

- **Modo `libre`**: el QR codifica `value`.
- **Modo `mesa` o `caja`**: el QR codifica el enlace de la fila de la base de datos del navegador
  (la tabla `mesas` o la tabla `cajas` de la base `base`); si no hay fila, usa `url` y `value`.
- **Caducidad**: el componente revisa la fecha de caducidad cada segundo. Cuando llega, el QR
  deja de pintarse y el componente queda en estado `caducado` (avisa con `iswc-qrcode-estado`).
- **Revocación**: `revocar()` marca la fila como revocada en la base de datos (y el atributo
  `revocado` si no hay base de datos). El QR deja de pintarse y el estado pasa a `revocado`.
  `restaurar()` lo devuelve a la vida.
- **Los datos**: la mesa o la caja se guardan en la base de datos del navegador con el motor de DER
  (IndexedDB con `localStorage` como respaldo), importado por CDN con el SHA pinado. El motor se
  carga de forma perezosa: un QR de contenido libre no lo pide.

## Dependencias y componentes relacionados

- Motor de DER (navegador): `https://cdn.jsdelivr.net/gh/Jeff-Aporta/DER@7f340386ca8403af57b48c5a9724cfc3f61a5b4f/src/02-controllers/navegador/navegador.js` (alias `@der/navegador`).
- Generador de QR (Kazuhiko Arase, MIT), por CDN con la versión fijada:
  `https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm` (respaldo: `https://esm.sh/qrcode-generator@1.4.4`).
- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)

Tags del módulo: `<iswc-qrcode>`.

## Accesibilidad

El `<svg>` lleva `role="img"` y una etiqueta con el nombre de la mesa o de la caja. El aviso
(«QR caducado», «QR revocado») va en una región viva (`role="status"`), así que el lector de
pantalla lo anuncia. El enlace del QR es un `<a>` de verdad (se abre en otra pestaña). El reloj de
la caducidad no molesta al lector de pantalla (no es una región viva).

## Ejemplo avanzado

```html
<!-- La mesa 7 de la carta: su enlace y su caducidad viven en la base de datos del navegador. -->
<iswc-qrcode
  modo="mesa"
  codigo="mesa-7"
  base="carta-demo"
  etiqueta="Mesa 7"
></iswc-qrcode>

<!-- Sin fila: la app le pasa el enlace y la fecha. -->
<iswc-qrcode
  modo="caja"
  url="https://acme.com/pickup/9f3"
  caduca="2026-12-31T23:59:00Z"
  etiqueta="Caja 1"
></iswc-qrcode>
```

```js
// La mesa caduca: el botón la revoca y el QR deja de servir.
await document.querySelector('iswc-qrcode').revocar();
```

## Errores comunes

- Usar el tag sin importar el módulo primero.
- Asumir que funciona sin salida a internet (el generador se pide por CDN).
- Llamar `dataURL()` de forma síncrona: devuelve una Promise.
- Esperar `value` en el modo `mesa`: el enlace viene de la fila de la base de datos.
- Confundir `caduca` (la fecha) con `revocado` (la revocación): la fecha caduca sola, la revocación
  la hace el autor.
- Poner el mismo `codigo` en dos mesas: la fila es la clave.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"`.
- Los datos del QR (enlace, caducidad, revocación) se guardan con el motor de DER del navegador,
  nunca en `localStorage` a mano.
- La caducidad se comprueba contra la fecha del navegador (el reloj del componente), no contra el
  servidor.
- No modificar API basándose solo en preview.

## Fuentes

- [JavaScript](./qrcode.ts)
- [CSS](./qrcode.scss)
- [Índice de categoría](../../../agents/specs/componentes.md)
