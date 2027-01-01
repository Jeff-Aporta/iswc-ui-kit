---
tag: iswc-shortcut-editor
tags:
  - iswc-shortcut-editor
category: navigation
status: public
source: ./shortcut-editor.ts
style: ./shortcut-editor.scss
preview: ./shortcut-editor.json
---
# `<iswc-shortcut-editor>`

## Propósito

Dos zonas, «En la barra» y «Sin fijar», para elegir y ordenar los accesos de [`<iswc-shortcut-bar>`](shortcut-bar.md). Web Component con Shadow DOM que cambia lo que se ve y avisa; no guarda nada.

## Cuándo usarlo

Dentro de un cajón o una pantalla, para que cada persona ajuste su barra.

## Cuándo no usarlo

Para reordenar una lista que no tiene dos zonas: [`<iswc-sticky-board>`](../layout/sticky-board.md) o una lista propia.

## Importación

```js
import './shortcut-editor.js';
```

## Ejemplo mínimo

```html
<iswc-shortcut-editor
  items='[{"key":"chat","title":"Conversaciones","icon":"forum-outline"},{"key":"panel","title":"Panel","icon":"poll"}]'
  pinned='["chat"]'
  locked='["chat"]'></iswc-shortcut-editor>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `items` | json | Lo que se puede fijar: `{ key, title, icon, description, badge, href }[]`. |
| `pinned` | json | Las claves fijadas, en su orden. |
| `locked` | json | Las que van siempre, primero, sin quitar ni mover. |
| `max` | number | Cuántas caben, los fijos incluidos. Por defecto, 12. |
| `can-company` | boolean | Ofrece «Para mí» y «Para toda la empresa». |
| `scope` | `me` \| `company` | Para quién se edita. Por defecto, `me`. |
| `show-reset` | boolean | Ofrece «Volver a los de la empresa». |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `items`, `pinned`, `locked`, `max`, `canCompany`, `scope`, `showReset` | lectura/escritura | Las de los atributos. Las listas no se reflejan. |

### Slots

No tiene.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-pin-change` | `{ pinned: string[]; key: string; action: ShortcutAction; scope: ShortcutScope }` | no |
| `iswc-pin-reset` | `{ scope: ShortcutScope }` | no |
| `iswc-scope-change` | `{ scope: ShortcutScope }` | no |
| `iswc-editor-close` | `Record<string, never>` | no |

<!-- /eventos -->

`pinned` trae la lista entera: lo que la persona no ve (sin permiso o módulo apagado) se conserva al final y gasta puestos del tope.

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `toggle(key, at?)` | Fija o quita un acceso, como el botón de la esquina. |
| `undo()` | Devuelve la lista a como estaba antes del último cambio. |

### CSS parts

| Part | Uso |
| --- | --- |
| `base`, `scope`, `foot` | El editor, el selector de para quién y el pie, que se queda abajo mientras la lista se desplaza. |
| `zone-bar`, `zone-free`, `grid-bar`, `grid-free`, `count` | Las dos zonas, sus rejillas y la cuenta. |
| `cell`, `tile`, `name`, `corner` | Cada puesto, su acceso, su nombre y su botón de la esquina. |
| `hint`, `empty`, `undo`, `reset`, `done` | Los avisos y los botones. |

### CSS custom properties

| Propiedad | Uso |
| --- | --- |
| `--iswc-shortcut-editor-bleed` | Cuánto sale el pie por cada lado para llegar al borde de su contenedor; por defecto `0em`. |

### Custom states

| Estado | Uso |
| --- | --- |
| `full`, `dragging` | La barra llegó al tope; se está arrastrando un acceso. |

### CSS custom properties

Usa los tokens `--iswc-*` del tema; no define propios.

## Comportamiento

- Se arrastra con el ratón (al mover unos píxeles) o con el dedo (tras sostener un instante, así el dedo sigue sirviendo para desplazar). Soltar sobre un acceso de la barra lo pone en su puesto; sobre «Sin fijar», lo quita; sobre «En la barra», lo manda al final. `Escape` suelta sin mover.
- Tocar un acceso o su botón de la esquina lo fija o lo quita. Con el tope alcanzado los de agregar se apagan y el editor dice por qué.
- Teclado: las flechas, `Inicio` y `Fin` pasean por los accesos; `Intro` o `Espacio` fijan o quitan; `Alt` con las flechas, `Inicio` o `Fin` mueven el acceso dentro de la barra y se anuncia su puesto.
- Los fijos (`locked`) van primero, no se arrastran ni se quitan y nadie pasa por delante.
- Cada cambio avisa enseguida; «Deshacer» devuelve el último.

## Dependencias y componentes relacionados

- [`<iswc-shortcut-bar>`](shortcut-bar.md) lo abre en un cajón: a la derecha en escritorio y a pantalla completa en el teléfono.
- `<iswc-icon>`.

## Accesibilidad

- Cada zona es un grupo con nombre. Cada acceso dice si fija o quita, y su puesto y cómo moverlo; cada cambio se anuncia por una región `status`.
- El foco se queda en el acceso aunque cambie de zona. Los toques miden 44 px o más y se respeta `prefers-reduced-motion`.

## Ejemplo avanzado

```js
editor.addEventListener('iswc-pin-change', (e) => api.put(e.detail.scope, e.detail.pinned));
editor.addEventListener('iswc-pin-reset', () => api.delete());
```

## Errores comunes

- Guardar solo lo que se ve de `pinned`: se pierde lo que la persona no puede ver ahora.
- No devolver la lista guardada en `pinned` si el servidor la corrige: el editor sigue mostrando la suya.

## Reglas para LLM

- El editor no sabe de la app: `items` ya viene filtrado por permisos.
- Guardar y deshacer en el servidor son de quien lo usa.
- Los textos salen de `t()`; no pongas rótulos fijos.

## Fuentes

- `./shortcut-editor.ts` · `./shortcut-editor.scss` · `./schemas.ts` · `./utils/shortcuts.ts`
- Preview: `./shortcut-editor.json`
