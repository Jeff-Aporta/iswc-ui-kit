---
tag: iswc-ticket-item-row
tags:
  - iswc-ticket-item-row
category: kds
status: public
source: ./ticket-item-row.ts
style: ./ticket-item-row.scss
preview: ./ticket-item-row.json
---
# `<iswc-ticket-item-row>`

## Propósito

La línea de comanda: el plato, la cantidad, la nota de cocción (en rojo) y el estado de preparación.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- El detalle de un pedido en cocina: cada línea con su estado de preparación.
- Cuando la línea se lea de la base de datos del navegador (motor de DER) y no de las propiedades.
- Cuando la cocina marque la línea como «preparando» o «listo» desde la propia fila.

## Cuándo no usarlo

- Para el papel de la comanda que ve el comensal: usa `<iswc-ticket-preview>`.
- Para el tablero completo de la cocina: usa `<iswc-kds-board>` (este es UNA línea de su interior).
- Para el pedido en curso de la venta: usa `<iswc-cart>`.

## Importación

```js
import './ticket-item-row.js';
```

## Ejemplo mínimo

```html
<iswc-ticket-item-row base="iswc-demo-kds" item-id="i1"></iswc-ticket-item-row>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `item` | JSON | La línea completa: `{ id, comandaId, nombre, cantidad, nota, estado }`. |
| `item-id` | string | La línea que se lee de la base de datos (vacío = solo los atributos). |
| `base` | string | La base de datos del navegador de la que se lee la línea. Vacío = solo los atributos. Por defecto `iswc-ticket-item-row`. |
| `plato` | string | El nombre del plato (cuando no hay línea en la base). |
| `cantidad` | number | Cuántas unidades hay (por defecto 1). |
| `nota` | string | La nota de cocción (se pinta en rojo). |
| `estado` | `pendiente` \| `preparando` \| `listo` | El estado de preparación (por defecto `pendiente`). |
| `editable` | boolean | Si el estado se puede cambiar desde la línea (por defecto, sí; se apaga con la propiedad). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `item` | lectura/escritura | La línea que se ve. |
| `base` | lectura/escritura | La base de datos del navegador. |
| `itemId` | lectura/escritura | La línea que se lee de la base. |
| `plato` | lectura/escritura | El nombre del plato. |
| `cantidad` | lectura/escritura | Las unidades. |
| `nota` | lectura/escritura | La nota de cocción. |
| `estadoItem` | lectura/escritura | El estado de preparación (el atributo es `estado`). |
| `editable` | lectura/escritura | Si la línea deja cambiar el estado. |
| `lineaActual` | solo lectura | La línea tal como se ve. |

### Slots

| Slot | Contenido |
| --- | --- |
| `estado` | Lo que se pinta en lugar de la pastilla del estado. |
| `nota` | Lo que se pinta en lugar de la nota de cocción. |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-ticket-item-load` | `{ id, estado }` | Se cargó la línea (de la base de datos o de los atributos). |
| `iswc-ticket-item-state` | `{ id, estado }` | Cambió el estado de preparación. |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `lineaActual` | La línea que se ve (una copia). |

### CSS parts

| Part | Elemento |
| --- | --- |
| `base` | El contenedor. |
| `fila` | La fila de la comanda. |
| `cantidad` | Las unidades. |
| `plato` | El nombre del plato. |
| `nota` | La nota de cocción (en rojo). |
| `estado` | La pastilla del estado de preparación. |
| `acciones` | La fila de acciones. |
| `boton` | Un botón de estado. |
| `boton-listo` | El botón de «listo». |
| `boton-volver` | El botón de «pendiente». |
| `vacio` | El aviso de línea vacía. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Se está leyendo la base de datos. |
| `vacio` | No hay línea que pintar. |
| `pendiente` | La línea está pendiente. |
| `preparando` | La línea se está preparando. |
| `listo` | La línea está lista. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-ticket-item-bg` | `--iswc-bg-elev` | El fondo de la fila. |
| `--iswc-ticket-item-text` | `--iswc-text` | El texto de la línea. |
| `--iswc-ticket-item-muted` | `--iswc-text-soft` | El texto secundario (la cantidad). |
| `--iswc-ticket-item-border` | `--iswc-border` | El borde de la fila. |
| `--iswc-ticket-item-radius` | `--iswc-radius-sm` | El radio de la fila. |
| `--iswc-ticket-item-danger` | `--iswc-danger-text` | El color de la nota de cocción (rojo). |
| `--iswc-ticket-item-success` | `--iswc-success-text` | El color del estado «listo». |
| `--iswc-ticket-item-warning` | `--iswc-warning-text` | El color del estado «preparando». |

## Comportamiento

1. **La base de datos manda**: si la base del navegador tiene la línea (`item-id`), sus datos mandan sobre los atributos; si no hay nada, se usan los atributos.
2. **La nota de cocción va en rojo**: es el aviso de la cocina (lo que cambia el plato); el resto de la línea va en los colores del tema.
3. **El estado de preparación** tiene tres pasos: `pendiente`, `preparando` y `listo`. Los botones cambian el estado y avisan con `iswc-ticket-item-state`.
4. **El estado se guarda**: si la línea viene de la base de datos, el estado nuevo se guarda en `comanda_items` (la misma tabla que usa el tablero de la cocina).
5. La lectura de la base de datos es asíncrona: hasta que llega, el componente avisa con el estado `loading`.

## Dependencias y componentes relacionados

- `<iswc-kds-board>` — el tablero de la cocina (esta línea es una de las suyas).
- `<iswc-ticket-preview>` — el papel de la comanda (lo que ve el comensal).
- `<iswc-tag>` — la etiqueta de un estado genérico.
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- La fila es un `div` con `data-estado`: el estado también se dice con texto (la pastilla) y con la etiqueta `aria-label` («Estado: preparar»).
- La cantidad tiene su propia etiqueta («2 unidades»): no se lee solo el número.
- La nota de cocción no depende solo del color: es texto, en negrita, y con el texto «nota de cocción» en la etiqueta accesible de la fila.
- Los botones son `button` nativos: se activan con `Enter` y `Space`, y el anillo de foco se ve (`foco-visible`).
- El botón del estado actual queda deshabilitado: no se repite una acción ya hecha.

## Ejemplo avanzado

```html
<iswc-ticket-item-row base="iswc-demo-kds" item-id="i1"></iswc-ticket-item-row>
<script>
  document.querySelector('iswc-ticket-item-row').addEventListener('iswc-ticket-item-state', (e) => {
    console.log('La línea', e.detail.id, 'pasó a', e.detail.estado);
  });
</script>
```

## Errores comunes

- Poner `item-id` sin sembrar la base: la línea sale vacía (los atributos no bastan si hay un `item-id`).
- Esperar que la línea se pinte de golpe: la lectura de la base es asíncrona (el estado `loading` avisa).
- Cambiar `estado` por la propiedad `estadoItem`: `estado` es el método de los custom states del kit.

## Reglas para LLM

- Los datos vienen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado); la base manda sobre los atributos.
- La línea se guarda en `comanda_items`: la MISMA tabla que usa `<iswc-kds-board>` (el esquema vive en `utils/comanda.ts`).
- Los tres estados son `pendiente`, `preparando` y `listo` (el tablero guarda `listo`).
- La nota de cocción va en rojo (`--iswc-danger-text`).

## Fuentes

- [JavaScript](./ticket-item-row.ts)
- [Reglas de la comanda](./utils/comanda.ts)
- [CSS](./ticket-item-row.scss)
- [Preview](./ticket-item-row.json)
