---
tag: iswc-adaptive-menu
tags:
  - iswc-adaptive-menu
category: navigation
status: public
source: ./adaptive-menu.ts
style: ./adaptive-menu.scss
preview: ./adaptive-menu.json
---
# `<iswc-adaptive-menu>`

## Propósito

Menú de navegación que se adapta al TIPO DE PUNTERO del dispositivo, no al ancho de la ventana: con ratón muestra una fila de enlaces y lleva los que no caben al desplegable «Más ▾»; con pantalla táctil muestra una fila que se desplaza con el dedo.

Este módulo registra `<iswc-adaptive-menu>`.

## Cuándo usarlo

- Barra de navegación principal con muchos enlaces y un ancho de pantalla variable.
- La misma barra debe servir en escritorio (ratón) y en móvil (dedo), sin dos versiones de markup.
- Enlaces que no caben deben regrouparse en un desplegable accesible con teclado, no desaparecer.

## Cuándo no usarlo

- Si la navegación cabe siempre: usa una fila de enlaces normal, sin desplegable.
- Si el contenido debe pasar a una pantalla aparte: usa `<iswc-tab-group>` o `<iswc-pagination>` según el patrón.
- Si el menú es de acciones (no de navegación): usa `<iswc-dropdown>` o `<iswc-context-menu>`.

## Importación

```js
import './adaptive-menu.js';
```

## Ejemplo mínimo

```html
<iswc-adaptive-menu label="Principal">
<a href="#inicio">Inicio</a>
<a href="#catalogo">Catálogo</a>
<a href="#pedidos">Pedidos</a>
<a href="#clientes">Clientes</a>
<a href="#facturas">Facturas</a>
<a href="#reportes">Reportes</a>
</iswc-adaptive-menu>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `label` | string | Texto accesible del `<nav>`; si falta, se usa «Navegación». |
| `more-label` | string | Texto del botón «Más»; si falta, se usa «Más». |
| `mode` | `auto` \| `pointer` \| `touch` | `auto` (defecto) decide por el tipo de puntero; `pointer` fuerza la fila con desplegable; `touch` fuerza la fila desplazable. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `label` | lectura/escritura | Refleja el atributo `label`. |
| `moreLabel` | lectura/escritura | Refleja el atributo `more-label`. |
| `mode` | lectura/escritura | Refleja el atributo `mode`; acepta `auto`, `pointer` o `touch`. |
| `modoActual` | solo lectura | Modo efectivo ya decidido: `pointer` o `touch`. |
| `items` | solo lectura | Los hijos directos del host, estén en la fila o dentro de «Más». |
| `desbordados` | solo lectura | Los elementos que están ahora dentro de «Más». |

### Slots

| Slot | Uso |
| --- | --- |
| `default` | Los enlaces o botones del menú; el componente los reparte entre la fila y «Más». |
| `mas` | Lo usa el propio componente para los elementos que no caben; no lo asignes a mano. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-adaptive-mode` | `{ mode: AdaptiveMenuModo }` | no |

<!-- /eventos -->

Se emite cuando el modo efectivo se decide o cambia: `detail.mode` vale `pointer` o `touch`.

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `abrir(foco)` | Abre «Más»; con `'primero'` enfoca el primer elemento y con `'ultimo'` el último. |
| `cerrar(devolverFoco)` | Cierra «Más»; con `true` el foco vuelve al botón «Más». |
| `redistribuir()` | Vuelve a repartir los elementos entre la fila y «Más» (tras cambiar el contenido o `aria-current`). |

Los getters `modoActual`, `items` y `desbordados` están en la tabla de propiedades públicas.

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | El `<nav>` que envuelve la fila y el desplegable. |
| `list` | La fila de la lista (la que se desplaza en modo táctil). |
| `more` | El contenedor del desplegable «Más». |
| `more-button` | El botón que abre y cierra «Más». |
| `menu` | El panel desplegable con los elementos que no caben. |

### Custom states

| Estado | Uso |
| --- | --- |
| `pointer` | `:state(pointer)` — el modo efectivo es `pointer` (fila con desplegable «Más»). |
| `touch` | `:state(touch)` — el modo efectivo es `touch` (fila desplazable con el dedo). |
| `overflowing` | `:state(overflowing)` — hay elementos que no caben y se han movido a «Más». |
| `open` | `:state(open)` — el desplegable «Más» está abierto. |
| `more-active` | `:state(more-active)` — alguno de los elementos dentro de «Más» está marcado como actual (`aria-current`). |

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-adaptive-menu-gap` | Separación entre los elementos de la fila. |
| `--iswc-adaptive-menu-menu-bg` | Fondo del desplegable «Más». |
| `--iswc-adaptive-menu-menu-border` | Borde del desplegable «Más» y del botón. |
| `--iswc-adaptive-menu-radius` | Radio de esquina del desplegable «Más». |
| `--iswc-adaptive-menu-shadow` | Sombra del desplegable «Más». |
| `--iswc-adaptive-menu-more-bg` | Fondo del botón «Más» (por defecto `--iswc-control-bg`). |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

- Detecta el tipo de puntero con `matchMedia`: usa `(hover: hover) and (pointer: fine)` y `(any-pointer: coarse)`.
- El modo es `pointer` solo si el ratón fino está presente y no hay ningún puntero grueso; en cualquier otro caso es `touch`.
- Escucha el `change` de esas media queries: si se conecta o desconecta un ratón, el menú cambia solo y emite `iswc-adaptive-mode`.
- En modo `pointer` mide el ancho de la fila: los elementos que no caben pasan al desplegable «Más ▾» y reciben `role="menuitem"`.
- En modo `touch` la fila se desplaza con el dedo (`overflow-x: auto`, sin barra visible) y no hay desplegable.
- El reparto se recalcula con `ResizeObserver` y cuando cambia el contenido del slot.
- `mode="auto"` es el defecto; `mode="pointer"` o `mode="touch"` fuerzan el comportamiento.

## Dependencias y componentes relacionados

- `<iswc-scroller>`: desplazamiento horizontal con botones, cuando el elemento adaptativo no basta.
- `<iswc-dropdown>`: acciones en desplegable, cuando el contenido no es navegación.
- Skill del kit: [`../iswc-base/SKILL.md`](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md)

Tags del módulo: `<iswc-adaptive-menu>`.

## Accesibilidad

- El contenedor es un `<nav>` con `aria-label` (el atributo `label`, o «Navegación» por defecto).
- Teclado en el botón «Más»: `Enter`, `Espacio` y `ArrowDown` abren el desplegable y enfocan el primer elemento; `ArrowUp` abre y enfoca el último.
- Teclado dentro del desplegable: `ArrowDown` y `ArrowUp` mueven el foco, `Home` va al primero y `End` al último; `Tab` lo cierra.
- `Escape` cierra el desplegable y devuelve el foco al botón «Más`.
- El botón «Más» lleva `aria-haspopup="menu"` y `aria-expanded` (`true`/`false` según esté abierto o no).
- Los elementos que están dentro de «Más» reciben `role="menuitem"`; los de la fila no.
- El desplegable es un `popover` (`role="menu"`) y se cierra con `Escape` o al pulsar fuera.

## Ejemplo avanzado

```html
<iswc-adaptive-menu label="Principal" more-label="Ver más">
<a href="#inicio">Inicio</a>
<a href="#catalogo">Catálogo</a>
<a href="#pedidos">Pedidos</a>
<a href="#clientes">Clientes</a>
<a href="#facturas">Facturas</a>
<a href="#reportes">Reportes</a>
<a href="#ajustes" aria-current="page">Ajustes</a>
</iswc-adaptive-menu>
```

```js
const menu = document.querySelector('iswc-adaptive-menu');
menu.addEventListener('iswc-adaptive-mode', (e) => {
  console.log('modo', e.detail.mode);
});
```

## Errores comunes

- Asignar a mano `slot="mas"`: el componente reparte los elementos y borra ese `slot`.
- Usar `mode="touch"` en un escritorio con ratón esperando el desplegable «Más»: en `touch` nunca hay desplegable.
- Cambiar el contenido y esperar el reparto al instante: llama a `redistribuir()` si hace falta de inmediato.
- Anclar el contenido a `#menu` esperando que exista antes de conectar el componente.

## Reglas para LLM

- El menú decide por TIPO DE PUNTERO, no por ancho: no calcules el reparto a mano, lo hace el componente.
- No asignes `slot="mas"` ni `role="menuitem"`: el componente los pone y los quita.
- `mode` solo admite `auto`, `pointer` o `touch`; cualquier otro valor cae en `auto`.
- Los elementos que entran en «Más» quedan con `tabindex="-1"` porque se recorren con las flechas, no con `Tab`.
- El desplegable se cierra con `Escape`, con `Tab` y al pulsar fuera; no añadas listeners globales propios.
- Los textos visibles («Más», «Navegación») salen de `t()`; para cambiarlos usa `more-label` y `label`.

## Fuentes

- [JavaScript](./adaptive-menu.ts)
- [CSS](./adaptive-menu.scss)
- [Tipos](./schemas.ts)
- [Índice de categoría](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/componentes.md)
- [Preview](./adaptive-menu.json)
