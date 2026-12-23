---
tag: iswc-color-range
tags:
  - iswc-color-range
category: forms
status: public
source: ./color-range.ts
style: ./color-range.scss
preview: ./color-range.json
---
# `<iswc-color-range>`

## Propósito

Rango lineal cuya superficie muestra el color resultante en cada punto (el centro es el color original), con el sentido invertible.

Este módulo registra `<iswc-color-range>`.

## Cuándo usarlo

Ajustar un valor relativo (brillo, saturación, tono) viendo el color que dará cada posición.

## Cuándo no usarlo

Para un número suelto sin forma visual usar `<iswc-input type="number">`; para un rango con mangos, marcas y varios valores,
`<iswc-slider>`. El componente es genérico: no calcula colores ni conoce paletas.

## Importación

```js
import './color-range.js';
```

## Ejemplo mínimo

```html
<iswc-color-range value="0" label="Luminosidad" from="#000" to="#fff"></iswc-color-range>
```

## API

### Atributos y propiedades

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `value` | number | Valor dentro del rango, default `0`. |
| `min`, `max` | number | Rango, default `-100` y `100`. |
| `step` | number | Paso, default `1`. |
| `shift-step` | number | Paso con Shift, PageUp y PageDown, default `10`. |
| `from`, `to` | string | Colores CSS de los extremos (degradado). |
| `track` | string | Fondo CSS propio; gana sobre `from`/`to`. |
| `invert` | boolean | Invierte el sentido: el valor menor queda a la derecha (también el degradado y las flechas). |
| `label` | string | Nombre accesible (`aria-label`). |
| `name`, `disabled`, `readonly`, `required` | | De formulario (form-associated). |

Propiedad `value` (lectura/escritura, número) y método `fijar(v, confirmar)`: acota, ajusta al paso y emite `iswc-input`
(y `iswc-change` si `confirmar`).

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-input` | `{ value: number }` | no |
| `iswc-change` | `{ value: number }` | no |

<!-- /eventos -->

`iswc-input` sale durante el arrastre o cada tecla; `iswc-change`, al soltar el puntero o con cada tecla.

### CSS parts

| Part | Uso |
| --- | --- |
| `range` | Contenedor con `role="slider"`. |
| `track` | Superficie coloreada. |
| `thumb` | Mango. |

### Custom states

`dragging`, `disabled`, `readonly`, `inverted`.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-control-bg`, `--iswc-control-border` | Fondo y borde de la pista. |
| `--iswc-brand` | Color del mango. |
| `--iswc-focus` | Anillo de foco. |
| `--iswc-color-range-height`, `--iswc-color-range-thumb` | Alto de la superficie y tamaño del mango. |

### Integración con formularios

Form-associated: entrega `String(value)` al `<form>` con su `name`; `formReset` vuelve al valor inicial.

## Comportamiento

- Flechas: ±`step` (con `invert`, la flecha derecha resta); Shift y PageUp/PageDown: ±`shift-step`; Home y End: `min` y `max`.
- El puntero fija el valor según la posición horizontal sobre la superficie.
- Táctil y ratón por Pointer Events (`touch-action: none`): arrastrar cambia el valor sin desplazar la página.
- `role="slider"` con `aria-valuemin`, `aria-valuemax` y `aria-valuenow`.

## Dependencias y componentes relacionados

Sin dependencias de otros `iswc-*`. Parientes: `<iswc-slider>` (rango general), `<iswc-time-range-dial>` y `<iswc-time-clock>`
(diales de hora, específicos del tiempo: no se abstrajeron porque su geometría y su valor son horarios).

Tags del módulo: `<iswc-color-range>`.

## Accesibilidad

Un solo elemento enfocable con `role="slider"`; el foco visible es un anillo; deshabilitado y solo lectura salen del orden de tabulación.

## Errores comunes

- Esperar que el componente calcule el color: lo pone quien lo usa (`track`, `from`/`to`).
- Olvidar `step` con decimales: el valor se ajusta al paso desde `min`.
- Usar el tag sin importar el módulo primero.

## Reglas para LLM

- Reusar este componente antes de dibujar un dial o un rango propio.
- Mantener nombres exactos de tags y API; los booleanos se activan por presencia.
