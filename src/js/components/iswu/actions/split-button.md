---
tag: iswc-split-button
tags:
  - iswc-split-button
category: actions
status: public
source: ./split-button.ts
style: ./split-button.scss
preview: ./split-button.json
---
# `<iswc-split-button>`

## Propósito

Una acción principal y, pegado a ella, el menú con sus variantes. Son dos botones, pero se leen como uno: comparten color, forma y
tamaño, y solo los separa una línea.

## Cuándo usarlo

Cuando una acción tiene una forma genérica y varias ya preparadas: «Mejorar» y sus tonos, «Explicar» y sus preguntas, «Guardar» y
«Guardar como…». Reemplaza a las filas de sugerencias debajo de un botón.

## Cuándo no usarlo

- Si no hay una acción principal: `<iswc-dropdown>` con su disparador.
- Si las acciones son del mismo rango: `<iswc-button-group>`.

## Importación

```js
import './split-button.js';
```

## Ejemplo mínimo

```html
<iswc-split-button color="brand" variant="outlined" menu-label="Cambios más usados">
  <iswc-icon slot="start" icon="mdi:creation"></iswc-icon>Mejorar
  <iswc-dropdown-item slot="menu" value="corto">Más corto</iswc-dropdown-item>
  <iswc-dropdown-item slot="menu" value="formal">Más formal</iswc-dropdown-item>
</iswc-split-button>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `variant`, `color`, `shape`, `size` | string | Los de `<iswc-button>`; valen para las dos mitades. |
| `disabled` | boolean | Apaga las dos mitades. |
| `loading` | boolean | La acción principal gira y el menú no se abre. |
| `menu-label` | string | Qué hay en el menú, para el lector de pantalla y al pasar el ratón. Por defecto, «Más opciones». |
| `menu-icon` | string | Icono del menú. Por defecto, `mdi:chevron-down`. |
| `placement` | string | Dónde se abre, como en `<iswc-dropdown>`. Por defecto, `auto`. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `disabled` | lectura/escritura |  |
| `loading` | lectura/escritura |  |
| `open` | lectura/escritura | Si el menú está abierto. |

### Slots

| Slot | Uso |
| --- | --- |
| default | El texto de la acción principal. |
| `start`, `end` | Un icono antes o después del texto. |
| `menu` | `<iswc-dropdown-item>`, `<iswc-divider>` y títulos. Vacío, queda solo la acción principal. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-click` | `{ originalEvent: Event }` | no |
| `iswc-select` | `{ item: DropdownItemEl }` | sí |
| `iswc-show` | `undefined` | sí |
| `iswc-hide` | `undefined` | sí |

<!-- /eventos -->

`iswc-click` es solo de la acción principal. El `click` nativo también llega desde los elementos del menú: usa `iswc-click`.

### Métodos y propiedades públicas

`show()`, `hide()` y `click()` (pulsa la acción principal, para un atajo de teclado).

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | La fila de las dos mitades. |
| `main`, `main-button` | La acción principal y su botón. |
| `trigger`, `trigger-button` | El que abre el menú y su botón. |
| `menu` | El `<iswc-dropdown>`. |

### Custom states

No expone.

### CSS custom properties

No expone.

### Integración con formularios

No es form-associated.

## Comportamiento

El menú se puede llenar al abrirse: `iswc-show` avisa antes. Elegir algo cierra el menú y avisa con `iswc-select`.

## Dependencias y componentes relacionados

- [`<iswc-button>`](button.md)
- [`<iswc-dropdown>`](dropdown.md) y [`<iswc-dropdown-item>`](dropdown-item.md)

## Accesibilidad

Son dos paradas de tabulación dentro de un `role="group"`. La flecha abajo abre el menú desde cualquiera de ellas y Escape lo cierra y
devuelve el foco.

## Reglas para LLM

- La acción principal tiene que servir sola; el menú son atajos de lo mismo, no acciones ajenas.
- `menu-label` siempre dice qué hay en el menú.

## Fuentes

- `./split-button.ts` · `./split-button.scss`
- Preview: `./split-button.json`
