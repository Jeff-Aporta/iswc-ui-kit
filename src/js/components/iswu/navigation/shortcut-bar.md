---
tag: iswc-shortcut-bar
tags:
  - iswc-shortcut-bar
category: navigation
status: public
source: ./shortcut-bar.ts
style: ./shortcut-bar.scss
preview: ./shortcut-bar.json
---
# `<iswc-shortcut-bar>`

## Propósito

Una barra de accesos que se ordena, se recorta y se edita sola: lateral en pantallas anchas e inferior en el teléfono. Web Component con Shadow DOM que recibe `items`, `pinned`, `locked` y `max`, y avisa de lo que cambia.

## Cuándo usarlo

Para la navegación principal de una app donde cada empresa o cada persona elige sus accesos.

## Cuándo no usarlo

- Para pestañas de una sola pantalla: [`<iswc-tab-group>`](tab-group.md).
- Para una navegación fija que nadie ajusta: [`<iswc-app-nav>`](app-nav.md).

## Importación

```js
import './shortcut-bar.js';
```

## Ejemplo mínimo

```html
<iswc-shortcut-bar
  items='[{"key":"chat","title":"Conversaciones","icon":"forum-outline","badge":3},{"key":"panel","title":"Panel","icon":"poll"}]'
  pinned='["chat"]'
  locked='["chat"]'
  current="chat"></iswc-shortcut-bar>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `items` | json | Lo que se puede fijar: `{ key, title, icon, description, badge, href }[]`. Solo `key` es obligatorio. `icon` sin prefijo es de `mdi:`. `badge`: un número o texto se escribe; `true` es un punto. |
| `pinned` | json | Las claves fijadas, en su orden. |
| `locked` | json | Las claves que van siempre, primero, y no se quitan ni se mueven. |
| `max` | number | Cuántos accesos caben, los fijos incluidos. Por defecto, 12. |
| `current` | string | La clave del acceso de la pantalla abierta (`aria-current="page"`). |
| `label` | string | El nombre para el lector de pantalla. Por defecto, «Accesos directos». |
| `mode` | `auto` \| `side` \| `bottom` | `auto` pasa a `bottom` con la ventana de 40rem o menos. Por defecto, `auto`. |
| `bottom-slots` | number | Puestos de la barra inferior, «Más» incluido. Por defecto, 5. |
| `readonly` | boolean | Sin menú de edición: la barra solo se usa. |
| `concealed` | boolean | La esconde sin quitarla (en el teléfono, dentro de un chat). |
| `can-company` | boolean | El editor ofrece «Para mí» y «Para toda la empresa». |
| `show-reset` | boolean | El editor ofrece «Volver a los de la empresa». |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `items`, `pinned`, `locked`, `max`, `current`, `label`, `mode`, `bottomSlots`, `readOnly`, `concealed`, `canCompany`, `showReset` | lectura/escritura | Las de los atributos. Las listas no se reflejan. |
| `layout` | lectura | `side` o `bottom`, ya resuelto. |

### Slots

| Slot | Uso |
| --- | --- |
| `footer` | El pie de la barra lateral (notificaciones, cuenta). No cuenta en el tope y no se muestra en la barra inferior: ahí lo pone quien la usa. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-shortcut-open` | `{ key: string; href: string }` | no |
| `iswc-pin-change` | `{ pinned: string[]; key: string; action: ShortcutAction; scope: ShortcutScope }` | no |
| `iswc-shortcut-layout` | `{ mode: 'side' \| 'bottom'; shown: string[]; hidden: string[] }` | no |

<!-- /eventos -->

`iswc-pin-change` trae la lista entera: lo que la barra no ve (sin permiso o módulo apagado) se conserva al final. También llega el que emite el editor, con `action` `add`, `remove`, `move` o `undo`, y `iswc-pin-reset` e `iswc-scope-change`.

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `edit()` | Abre el editor de accesos. |
| `closeEditor()` | Lo cierra. |

### CSS parts

| Part | Uso |
| --- | --- |
| `base`, `items`, `footer` | La barra, la zona de accesos y el pie. |
| `item`, `label`, `badge`, `more` | Cada acceso, su nombre, su marca de aviso y «Más». |
| `menu`, `sheet`, `grid`, `tile`, `edit` | El menú contextual, el cajón inferior, su rejilla, cada acceso en él y su botón de editar. |
| `editor` | El cajón del editor. |

### Custom states

| Estado | Uso |
| --- | --- |
| `side`, `bottom` | El lado en que está. También el atributo `data-layout`. |
| `editing`, `concealed` | El editor abierto; la barra escondida. |

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-shortcut-bar-position` | `position` en la barra inferior. Por defecto, `fixed`; `absolute` para mostrarla dentro de un marco. |
| `--iswc-shortcut-bar-width` | Ancho de la barra lateral. Por defecto, `3.5em`. |
| `--iswc-z-shortcut-bar` | Capa de la barra inferior. Por defecto, 20. |

## Comportamiento

- Lateral: los accesos arriba y el pie abajo. «Más» sale si hay algo sin fijar o lo fijado no cabe a lo alto; la barra no se desplaza. Necesita altura: su host mide el 100 % de su contenedor.
- Inferior: los cuatro primeros y «Más», que abre un cajón inferior con el resto y «Editar». Si todo cabe en `bottom-slots`, salen todos y «Más» no aparece. Respeta el área segura y se esconde con el teclado abierto o con `concealed`.
- Clic derecho en un acceso: «Quitar de la barra» y, debajo de una raya y con el color de la marca, «Editar»; en un fijo o en una zona libre, solo «Editar». En «Más» también va aparte: no es un acceso.
- Toque sostenido (500 ms; se cancela si el dedo se mueve más de 10 px): el mismo menú, sin disparar el enlace ni el menú del navegador.
- Teclado: la tecla de menú o `Mayús+F10` abren el menú del acceso enfocado; las flechas, `Inicio` y `Fin` pasean por la barra.
- Quitar un acceso lo anuncia y no cierra la pantalla abierta. Un acceso con aviso en «Más» marca a «Más».
- Un acceso que no está en `items` no se ve, pero su sitio se conserva en la lista que se emite.

## Dependencias y componentes relacionados

- [`<iswc-shortcut-editor>`](shortcut-editor.md), [`<iswc-context-menu>`](../actions/context-menu.md), [`<iswc-drawer>`](../layout/drawer.md), `<iswc-icon>`.
- [`iswc-base`](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md)

## Accesibilidad

- Es una `nav` con nombre. Cada acceso es un `button` o un `a` con su nombre y, si tiene aviso, lo dice; el de la pantalla abierta lleva `aria-current="page"`.
- Todo lo del ratón y del dedo se puede hacer con teclado: menú, quitar, editar y «Más». Con el dedo, los toques miden 44 px o más; con el ratón el menú es compacto y el foco se ve.
- Quitar un acceso se anuncia por una región `status`. Respeta `prefers-reduced-motion`.

## Ejemplo avanzado

```js
bar.addEventListener('iswc-pin-change', (e) => save(e.detail.scope, e.detail.pinned));
bar.addEventListener('iswc-shortcut-open', (e) => go(e.detail.key));
```

## Errores comunes

- Meter el pie en la barra inferior: no se muestra; ponlo en otro sitio con `iswc-shortcut-layout`.
- Dar la barra lateral a un contenedor sin altura: no puede saber cuántos accesos caben.
- Guardar solo la parte visible de `pinned`: se pierde lo que la persona no puede ver ahora.

## Reglas para LLM

- La barra no da permisos ni sabe de qué app es: `items` ya viene filtrado por quien la usa.
- Guardar y avisar en vivo son de quien la usa, con `iswc-pin-change` y `pinned`.
- Los textos salen de `t()`; no pongas rótulos fijos.

## Fuentes

- `./shortcut-bar.ts` · `./shortcut-bar.scss` · `./schemas.ts` · `./utils/shortcuts.ts`
- Preview: `./shortcut-bar.json`
