---
tag: iswc-sticky-board
tags:
  - iswc-sticky-board
category: layout
status: public
source: ./sticky-board.ts
style: ./sticky-board.scss
preview: ./sticky-board.json
---
# `<iswc-sticky-board>`

## Propósito

Un tablero de notas adhesivas: agregar, ordenar, borrar y deshacer. Web Component con Shadow DOM que recibe datos y avisa de lo que cambia.

## Cuándo usarlo

Para las notas que un equipo deja sobre algo, en un cajón o en una página.

## Cuándo no usarlo

- Para una nota suelta: [`<iswc-sticky-note>`](sticky-note.md).
- Para tareas con estados y columnas: un tablero de tareas.

## Importación

```js
import './sticky-board.js';
```

## Ejemplo mínimo

```html
<iswc-sticky-board notes='[{"id":"1","text":"Alérgico al maní.","pinned":true,"author":"Tatiana"}]'></iswc-sticky-board>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `notes` | json | `{ id, text, color, pinned, author, when, readonly, saving, error }[]`. Solo `id` es obligatorio. |
| `label` | string | El título. Por defecto, «Notas». |
| `readonly` | boolean | Solo se leen: ni agregar, ni mover, ni editar. |
| `max` | number | Cuántas notas caben. Por defecto, 50. |
| `new-color` | string | El color con el que nace una nota. Por defecto, `amarillo`. |
| `undo-time` | number | Milisegundos para deshacer un borrado. Por defecto, 10000. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `notes`, `label`, `readOnly`, `max`, `newColor`, `undoTime` | lectura/escritura | Las de los atributos. `notes` no se refleja. |
| `items` | lectura | Las notas como se ven ahora, con lo que la persona ya cambió. |

### Slots

No tiene.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-board-add` | `{ id: string; text: string; color: StickyColor; pinned: boolean }` | no |
| `iswc-board-change` | `{ id: string; changes: StickyNoteChanges }` | no |
| `iswc-board-order` | `{ id: string; ids: string[] }` | no |
| `iswc-board-remove` | `{ id: string }` | no |
| `iswc-board-restore` | `{ id: string }` | no |
| `iswc-board-retry` | `{ id: string; note: StickyNoteData; isNew: boolean }` | no |

<!-- /eventos -->

En `iswc-board-order`, `ids` trae el orden entero, sin las notas nuevas que aún no se guardaron.

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `patchNote(id, cambios)` | Responde a un aviso: `{ saving: true }`, `{ error: '…' }` o, al guardar una nueva, su `id` de verdad. |
| `add()` | Pone una nota nueva y la abre. |
| `undo()` | Devuelve la última borrada. |

### CSS parts

| Part | Uso |
| --- | --- |
| `base`, `header`, `label`, `add` | El tablero, su cabecera, el título y «Agregar nota». |
| `grid`, `cell`, `note`, `handle` | La rejilla, el puesto, el papel de cada nota y su asa. |
| `hint`, `empty`, `undo` | El aviso del máximo, el de sin notas y la barra de deshacer. |

### Custom states

| Estado | Uso |
| --- | --- |
| `empty`, `readonly`, `dragging` | `iswc-sticky-board:state(dragging)` y compañía. |

### CSS custom properties

Las de [`<iswc-sticky-note>`](sticky-note.md).

## Comportamiento

- Las fijadas van primero. Una nota se mueve dentro de su grupo: fijadas con fijadas.
- Se ordena arrastrando el asa, con ratón o dedo; `Escape` suelta sin mover. Con el asa enfocada, las flechas la mueven un puesto e `Inicio` y `Fin` la llevan al borde.
- Una nota nueva avisa con `iswc-board-add` cuando tiene texto. Si se deja en blanco, desaparece sin avisar.
- Borrar avisa enseguida. Durante `undo-time`, «Deshacer» la devuelve a su puesto y avisa con `iswc-board-restore`; el tiempo se detiene mientras la barra tiene el foco o el puntero.
- Al llegar `notes` mandan los datos nuevos, salvo la nota recién borrada y las nuevas sin guardar, que se conservan.

## Dependencias y componentes relacionados

- [`<iswc-sticky-note>`](sticky-note.md)

## Accesibilidad

- Es una sección con nombre y una lista. El asa dice el puesto y cómo moverla; cada movimiento se anuncia.
- Al mover, el foco se queda en el asa; al borrar pasa a «Deshacer» y al deshacer vuelve a la nota.

## Ejemplo avanzado

```js
board.addEventListener('iswc-board-add', async (e) => {
  const { id, ...note } = e.detail;
  board.patchNote(id, { saving: true, error: '' });
  try {
    const saved = await createNote(note);
    board.patchNote(id, { id: saved.id, saving: false });
  } catch {
    board.patchNote(id, { saving: false, error: 'No se guardó. Revisa la conexión.' });
  }
});
```

## Errores comunes

- No responder a `iswc-board-add` con el `id` de verdad: la nota sigue siendo provisional.
- Escuchar los sucesos de la nota (`iswc-note-*`) desde fuera del tablero: no salen de él.

## Reglas para LLM

- El tablero no sabe de quién son las notas: el dueño lo sabe quien lo usa.
- Guardar, reintentar y avisar en vivo son de quien lo usa, con `patchNote()` y `notes`.
- No le pongas `max-height` con scroll propio: la página ya se desplaza.

## Fuentes

- `./sticky-board.ts` · `./sticky-board.scss` · `./schemas.ts`
- Preview: `./sticky-board.json`
