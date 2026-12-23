---
tag: iswc-angle-dial
tags:
  - iswc-angle-dial
category: forms
status: public
source: ./angle-dial.ts
style: ./angle-dial.scss
preview: ./angle-dial.json
---
# `<iswc-angle-dial>`

## Propósito

Spinner polar: un valor dentro de un rango (0 a 360, o −180 a 180) que se gira arrastrando alrededor de un anillo o con el teclado. La pista admite un degradado cónico que se le pase.

Este módulo registra `<iswc-angle-dial>`.

## Cuándo usarlo

Elegir un ángulo, una dirección o un tono (0 a 360°) donde un círculo comunica mejor que una barra.

## Cuándo no usarlo

Para un número suelto sin forma visual usar `<iswc-input type="number">`; para un rango con mangos, marcas y varios valores,
`<iswc-slider>`. El componente es genérico: no calcula colores ni conoce paletas.

## Importación

```js
import './angle-dial.js';
```

## Ejemplo mínimo

```html
<iswc-angle-dial value="90" label="Tono" track="conic-gradient(red, yellow, lime, cyan, blue, magenta, red)"></iswc-angle-dial>
```

## API

### Atributos y propiedades

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `value` | number | Valor dentro del rango, default `0`. |
| `min`, `max` | number | Rango, default `0` y `360` (con `-180` y `180` el cero queda arriba). |
| `step` | number | Paso, default `1`. |
| `shift-step` | number | Paso con Shift, PageUp y PageDown, default `15`. |
| `track` | string | Fondo CSS de la pista, p. ej. `conic-gradient(red, yellow, red)`. |
| `invert` | boolean | El valor crece en sentido antihorario. |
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
| `dial` | Contenedor con `role="slider"`. |
| `track` | Anillo coloreado. |
| `handle` | Mango que gira. |
| `value` | Texto del valor en el centro. |

### Custom states

`dragging`, `disabled`, `readonly`.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-control-bg`, `--iswc-control-border` | Fondo y borde de la pista. |
| `--iswc-brand` | Color del mango. |
| `--iswc-focus` | Anillo de foco. |
| `--iswc-angle-dial-size`, `--iswc-angle-dial-ring`, `--iswc-angle-dial-handle` | Tamaño, grosor del anillo y del mango. |

### Integración con formularios

Form-associated: entrega `String(value)` al `<form>` con su `name`; `formReset` vuelve al valor inicial.

## Comportamiento

- Flechas: ±`step`; con Shift, ±`shift-step`; PageUp y PageDown: ±`shift-step`; Home y End: `min` y `max`.
- El puntero fija el valor según el ángulo desde el centro (arriba = `min`, sentido horario).
- Táctil y ratón por Pointer Events (`touch-action: none`): arrastrar cambia el valor sin desplazar la página.
- `role="slider"` con `aria-valuemin`, `aria-valuemax` y `aria-valuenow`.

## Dependencias y componentes relacionados

Sin dependencias de otros `iswc-*`. Parientes: `<iswc-slider>` (rango general), `<iswc-time-range-dial>` y `<iswc-time-clock>`
(diales de hora, específicos del tiempo: no se abstrajeron porque su geometría y su valor son horarios).

Tags del módulo: `<iswc-angle-dial>`.

## Accesibilidad

Un solo elemento enfocable con `role="slider"`; el foco visible es un anillo; deshabilitado y solo lectura salen del orden de tabulación.

## Errores comunes

- Esperar que el componente calcule el color: lo pone quien lo usa (`track`, `from`/`to`).
- Olvidar `step` con decimales: el valor se ajusta al paso desde `min`.
- Usar el tag sin importar el módulo primero.

## Reglas para LLM

- Reusar este componente antes de dibujar un dial o un rango propio.
- Mantener nombres exactos de tags y API; los booleanos se activan por presencia.
