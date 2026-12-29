---
tag: iswc-sticky-note
tags:
  - iswc-sticky-note
category: layout
status: public
source: ./sticky-note.ts
style: ./sticky-note.scss
preview: ./sticky-note.json
---
# `<iswc-sticky-note>`

## Propósito

Una nota adhesiva: papel de color, texto, autor y cuándo. Web Component con Shadow DOM que se edita en el sitio y no guarda nada: avisa.

## Cuándo usarlo

Para dejar una nota corta junto a algo: una persona, un pedido, una tarea.

## Cuándo no usarlo

- Para varias notas con orden, agregar y deshacer: [`<iswc-sticky-board>`](sticky-board.md).
- Para un aviso de la aplicación: [`<iswc-callout>`](callout.md).
- Para texto con formato: la nota es texto plano.

## Importación

```js
import './sticky-note.js';
```

## Ejemplo mínimo

```html
<iswc-sticky-note text="Prefiere que le escriban en la tarde." color="azul" author="Julián" when="2026-12-27T15:00:00Z"></iswc-sticky-note>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `text` | string | El texto. Un HTML se ve como texto. |
| `color` | `amarillo`, `azul`, `verde`, `rosa` | Por defecto, `amarillo`. Otro valor cae a ese. |
| `author` | string | Quién la escribió. |
| `when` | string | Cuándo, en ISO 8601. Se pinta relativo («ayer») y, pasada una semana, con la fecha. |
| `pinned` | boolean | Fijada: lo dice en lugar de la fecha. |
| `readonly` | boolean | Solo se lee: no se abre ni sale ninguna acción. |
| `saving` | boolean | Se está guardando: lo dice y pone `aria-busy`. |
| `error` | string | Por qué no se guardó. Muestra «Reintentar». |
| `maxlength` | number | Largo máximo. Por defecto, 500. |

#### Propiedades públicas

Las de la tabla, con lectura y escritura; `readonly` es `readOnly`. El shadow se lee tras `await el.actualizacionCompleta`.

### Slots

| Slot | Uso |
| --- | --- |
| `handle` | El asa para moverla, junto al autor. La pone el tablero; al editar no se ve. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-note-change` | `{ text?: string; color?: StickyColor; pinned?: boolean }` | no |
| `iswc-note-remove` | `undefined` | no |
| `iswc-note-retry` | `undefined` | no |
| `iswc-note-edit` | `{ editing: boolean }` | no |

<!-- /eventos -->

### Métodos y propiedades públicas

`edit()` abre la edición, `commit()` la cierra guardando y `cancel()` la cierra sin guardar.

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | El papel. |
| `text`, `field` | El texto, leído y editado. |
| `meta` | Autor y cuándo. |
| `tools`, `colors`, `pin`, `remove` | Las acciones que salen al editar. |
| `status`, `retry` | Lo que pasa al guardar y el botón de reintentar. |

### Custom states

| Estado | Uso |
| --- | --- |
| `editing`, `pinned`, `saving`, `error`, `readonly` | `iswc-sticky-note:state(error)` y compañía. |

### CSS custom properties

| Propiedad | Uso |
| --- | --- |
| `--iswc-sticky-yellow`, `--iswc-sticky-blue`, `--iswc-sticky-green`, `--iswc-sticky-pink` | El tono de cada color. Por defecto salen de las familias `warning` (girada a amarillo), `info`, `success` y `danger` del tema. |

## Comportamiento

- Tocar el texto abre la edición; salir de la nota la guarda. No hay botón de guardar.
- `Ctrl+Enter` guarda y `Escape` descarta; los dos devuelven el foco al texto. `Escape` no cierra el cajón donde esté la nota.
- El color y fijar avisan en el momento. Fijar guarda también el texto que se estaba escribiendo.
- Dejar en blanco una nota que tenía texto la deja como estaba: para quitarla está «Borrar».
- Si llega un texto nuevo mientras se edita, lo escrito no se pierde.

## Dependencias y componentes relacionados

- [`<iswc-sticky-board>`](sticky-board.md)

## Accesibilidad

- El texto es un botón que abre el campo; los colores son botones con nombre y `aria-pressed`, en un grupo.
- «Guardando…» y el error se anuncian con `role="status"`. Cada acción mide 44 px.
- La letra sale del fondo de cada papel (`superficie`): al menos 4,5:1 en claro, oscuro y panda, medido en navegador.

## Reglas para LLM

- El texto va en `text`, nunca como contenido de la etiqueta.
- El color es una clave del catálogo, nunca un hex.
- Quien la usa pone `saving` y `error`; la nota no llama a ninguna API.

## Fuentes

- `./sticky-note.ts` · `./sticky-note.scss` · `./schemas.ts`
- Preview: `./sticky-note.json`
