---
tag: iswc-slider
tags:
  - iswc-slider
category: forms
status: public
source: ./slider.ts
style: ./slider.scss
preview: ./slider.json
---
# `<iswc-slider>`

## Propósito

Control de rango form-associated con paridad funcional con el
Slider de MUI:
rango de dos thumbs, marks, escala no lineal, orientación vertical y track invertido.

Este módulo registra `<iswc-slider>`.

## Cuándo usarlo

Captura, selección y validación de valores compatibles con formularios.

## Cuándo no usarlo

No duplicar validación, form association ni pickers shared.

## Importación

```js
import './slider.js';
```

## Ejemplo mínimo

```html
<iswc-slider label="Volumen" value="30"></iswc-slider>
<iswc-slider value="30" disabled></iswc-slider>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `name` | string/según contrato | Fuente define default/restricción. |
| `value` | string/según contrato | Fuente define default/restricción. |
| `min` | string/según contrato | Fuente define default/restricción. |
| `max` | string/según contrato | Fuente define default/restricción. |
| `step` | string/según contrato | Fuente define default/restricción. |
| `shift-step` | string/según contrato | Fuente define default/restricción. |
| `marks` | boolean | Fuente define default/restricción. |
| `orientation` | string/según contrato | Fuente define default/restricción. |
| `track` | string/según contrato | Fuente define default/restricción. |
| `value-label` | string/según contrato | `off` (default) · `auto` · `on` · `hover-thumb`. |
| `with-tooltip` | string/según contrato | Alias de `value-label="auto"`. |
| `min-distance` | string/según contrato | Fuente define default/restricción. |
| `disable-swap` | boolean | Fuente define default/restricción. |
| `independent` | boolean | Mangos independientes: cada mango es un indicador propio (p. ej. «low» y «cota»); pueden cruzarse y no se reordenan ni se limitan entre sí. El orden de `value` es el de los mangos. |
| `range` | string/según contrato | Fuente define default/restricción. |
| `format` | string/según contrato | Fuente define default/restricción. |
| `level` | number | Nivel de fondo en la misma escala (sin él no se pinta). |
| `level-warn` | number | Desde qué nivel se tiñe de aviso (default 60). |
| `level-danger` | number | Desde qué nivel se tiñe de peligro (default 90). |
| `thumb-start-shape` | string | `circle` (default) · `arrow-down`. |
| `thumb-end-shape` | string | `circle` (default) · `arrow-down`. |
| `disabled` | boolean | Fuente define default/restricción. |
| `readonly` | boolean | Fuente define default/restricción. |
| `required` | boolean | Fuente define default/restricción. |
| `label` | string/según contrato | Fuente define default/restricción. |
| `hint` | string/según contrato | Fuente define default/restricción. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `value` | lectura/escritura | Declarada por clase. |
| `values` | lectura/escritura | Declarada por clase. |
| `min` | lectura/escritura | Declarada por clase. |
| `max` | lectura/escritura | Declarada por clase. |
| `step` | lectura/escritura | Declarada por clase. |
| `shiftStep` | lectura/escritura | Declarada por clase. |
| `marks` | lectura/escritura | Declarada por clase. |
| `orientation` | lectura/escritura | Declarada por clase. |
| `track` | lectura/escritura | Declarada por clase. |
| `valueLabel` | lectura/escritura | Declarada por clase. |
| `thumbStartShape` | lectura/escritura | Forma del mango de inicio. |
| `thumbEndShape` | lectura/escritura | Forma del mango de fin. |
| `minDistance` | lectura/escritura | Declarada por clase. |
| `disableSwap` | lectura/escritura | Declarada por clase. |
| `format` | lectura/escritura | Declarada por clase. |
| `scale` | lectura/escritura | Declarada por clase. |
| `valueLabelFormat` | lectura/escritura | Declarada por clase. |
| `getAriaValueText` | lectura/escritura | Declarada por clase. |
| `name` | lectura/escritura | Declarada por clase. |
| `disabled` | lectura/escritura | Declarada por clase. |
| `readonly` | lectura/escritura | Declarada por clase. |
| `required` | lectura/escritura | Declarada por clase. |
| `withTooltip` | lectura/escritura | Declarada por clase. |
| `label` | lectura/escritura | Declarada por clase. |
| `hint` | lectura/escritura | Declarada por clase. |
| `validity` | solo lectura | Declarada por clase. |
| `validationMessage` | solo lectura | Declarada por clase. |
| `willValidate` | solo lectura | Declarada por clase. |

### Slots

| Slot | Uso |
| --- | --- |
| `label` | Contenido proyectado. |
| `hint` | Contenido proyectado. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-invalid` | `{ message: string }` | no |
| `iswc-input` | `{ value: number \| number[]; values: number[] }` | no |
| `iswc-change` | `{ value: number \| number[]; values: number[] }` | no |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-input` | Emitido en cada cambio del valor (escribe como `input` nativo). |
| `iswc-change` | Emitido al confirmar el cambio de valor (escribe como `change` nativo). |


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-slider');
el.addEventListener('iswc-input', (e) => {
  console.log('iswc-input', e.detail);
});
```

</details>

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `focus()` | Método público declarado. |
| `blur()` | Método público declarado. |
| `stepUp()` | Método público declarado. |
| `stepDown()` | Método público declarado. |
| `checkValidity()` | Método público declarado. |
| `reportValidity()` | Método público declarado. |
| `setCustomValidity()` | Método público declarado. |

Propiedades públicas aparecen en tabla anterior; APIs heredadas se verifican en dependencia base.

### CSS parts

| Part | Uso |
| --- | --- |
| `form-control` | Personalizable con `::part(form-control)`. |
| `label` | Personalizable con `::part(label)`. |
| `base` | Personalizable con `::part(base)`. |
| `rail` | Personalizable con `::part(rail)`. |
| `track` | Personalizable con `::part(track)`. |
| `hint` | Personalizable con `::part(hint)`. |
| `thumb` | Personalizable con `::part(thumb)`. |
| `thumb-start` | El mango de inicio del rango (o el único mango). |
| `thumb-end` | El mango de fin del rango. |
| `value-label` | Personalizable con `::part(value-label)`. |
| `mark` | Pastilla con el color de la paleta activa. |
| `mark-label` | Etiqueta de la marca bajo el thumb. |
| `level` | Nivel de fondo (consumo real) bajo el control. |

### Custom states

| Estado | Uso |
| --- | --- |
| `:state(dragging)` | Estado usado por implementación/CSS. |
| `:state(focused)` | Estado usado por implementación/CSS. |
| `:state(disabled)` | Estado usado por implementación/CSS. |
| `:state(readonly)` | Estado usado por implementación/CSS. |

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--pos` | Token leído o definido por componente. |
| `--iswc-slider-track-size` | Token leído o definido por componente. |
| `--iswc-slider-thumb-size` | Token leído o definido por componente. |
| `--iswc-slider-length` | Token leído o definido por componente. |
| `--iswc-slider-rail` | Token leído o definido por componente. |
| `--iswc-control-bg-active` | Token leído o definido por componente. |
| `--iswc-slider-fill` | Token leído o definido por componente. |
| `--iswc-accent` | Token leído o definido por componente. |
| `--iswc-slider-thumb-bg` | Token leído o definido por componente. |
| `--iswc-slider-focus` | Token leído o definido por componente. |
| `--iswc-focus` | Token leído o definido por componente. |
| `--iswc-sans` | Token leído o definido por componente. |
| `--iswc-text` | Token leído o definido por componente. |
| `--iswc-control-border` | Token leído o definido por componente. |
| `--iswc-color-success-500` | Token leído o definido por componente. |
| `--iswc-color-warning-500` | Token leído o definido por componente. |
| `--iswc-color-danger-500` | Token leído o definido por componente. |
| `--iswc-text-soft` | Token leído o definido por componente. |
| `--iswc-text-dim` | Token leído o definido por componente. |
| `--iswc-on-brand` | Token leído o definido por componente. |
| `--iswc-bg-elev` | Token leído o definido por componente. |
| `--iswc-radius-sm` | Token leído o definido por componente. |

### Integración con formularios

Participa mediante ElementInternals/helpers form-associated; respetar name, value, disabled, reset, restore y validación.

## Forma del mango (por thumb)

La forma del mango se configura **por mango**, con dos atributos:

- `thumb-start-shape`: el mango de inicio del rango (el primero, o el único si el slider tiene un solo valor).
- `thumb-end-shape`: el mango de fin del rango (el último).

Valores: `circle` (por defecto) y `arrow-down` (triángulo que apunta hacia abajo, con la **punta sobre la pista**).

```html
<!-- rango: el primero círculo, el último flecha -->
<iswc-slider range value="20,80" thumb-start-shape="circle" thumb-end-shape="arrow-down"></iswc-slider>

<!-- un solo valor: el mango es el de inicio -->
<iswc-slider value="40" thumb-start-shape="arrow-down"></iswc-slider>
```

Reglas:

- con **un solo mango** manda `thumb-start-shape`; si no está declarado, se usa `thumb-end-shape`;
- con **tres o más valores** los mangos intermedios son círculos;
- el CSS se apoya en el atributo `data-shape` del mango (`circle` | `arrow-down`) y en las parts
  `thumb-start` y `thumb-end` (además de `thumb`), para poder estilizar cada uno desde fuera.

## Etiqueta de valor solo sobre el mango

`value-label="hover-thumb"` muestra la burbuja **únicamente** cuando se pasa el cursor por encima del
propio mango (`:hover`) o cuando ese mango tiene el foco de teclado (`:focus-visible`). Al pasar el
cursor por el resto del control **no** aparece: cada mango enseña la suya.

Los modos anteriores no cambian: `off` (por defecto) no pinta burbuja, `auto` la muestra al enfocar,
arrastrar o pasar por encima del control, y `on` la deja siempre visible.

```html
<iswc-slider value="40" value-label="hover-thumb"></iswc-slider>
```

## Nivel de fondo (cota sobre un consumo)

Con `level` el slider pinta, detrás del control, un **nivel** en la misma escala. Ese nivel no es interactivo. Sirve, por ejemplo, para fijar la **cota** de uso de una llave sobre su **consumo real**. El mango es la cota y la barra de color es lo ya gastado.

- `level`: el nivel actual. Sin él no se pinta nada.
- `level-warn` (60) y `level-danger` (90): desde qué nivel se tiñe de aviso o de peligro. Por debajo usa el color de éxito.
- Tokens: `--iswc-slider-level`, `--iswc-slider-level-warning` y `--iswc-slider-level-danger`. Part: `level`.

El teclado, el foco, el arrastre y los eventos son los de siempre: un clic da foco, las flechas mueven un `step` y Shift o PageUp/PageDown mueven `shift-step`. `iswc-input` se emite mientras se mueve y `iswc-change` al soltar.

```html
<iswc-slider label="Límite de 5 horas" min="0" max="100" step="5"
  value="20" level="72" track="none" value-label="auto"></iswc-slider>
<script type="module">
  const s = document.querySelector('iswc-slider');
  s.valueLabelFormat = (v) => (v >= 100 ? 'sin tope' : v + ' %');
  s.addEventListener('iswc-change', () => guardarCota(s.value));
</script>
```

## Comportamiento

Documentación de cabecera preservada desde fuente:

> <iswc-slider> — Control de rango form-associated (vanilla + Shadow DOM).
> Atributos
>   name, label, hint, color (brand|neutral|success|warning|danger)
>   value          number | "20,37" (rango con dos o más thumbs)
>   min (0), max (100), step (1)  — step="null" restringe a los marks
>   shift-step     salto con Shift+flechas y PageUp/PageDown (default step × 10)
>   marks          boolean (uno por step) | "0:0°C, 20:20°C" | "0,20,37"
>   orientation    horizontal (default) | vertical
>   track          normal (default) | none | inverted
>   value-label    off (default) | auto | on | hover-thumb
>   min-distance   separación mínima entre thumbs de un rango
>   format         plantilla de la burbuja, ej. "{v}°C"
>   range, disable-swap, disabled, readonly, required   (boolean)
>   level          nivel de fondo en la misma escala (p. ej. el consumo real detrás de una cota). Sin él no se pinta.
>   level-warn     desde qué nivel se tiñe de aviso (default 60) · level-danger: de peligro (default 90)
>   thumb-start-shape  forma del mango de inicio: circle (default) | arrow-down
>   thumb-end-shape    forma del mango de fin: circle (default) | arrow-down
> Propiedades
>   value              number | number[]
>   values             number[]
>   marks              boolean | Array<{ value, label? }>
>   scale              (v) => any — valor mostrado (escala no lineal)
>   valueLabelFormat   (v, index) => string
>   getAriaValueText   (v, index) => string
>   thumbStartShape    circle | arrow-down
>   thumbEndShape      circle | arrow-down
> Slots: label, hint
> Parts: form-control, label, base, rail, level, track, mark, mark-label, thumb,
>        thumb-start, thumb-end, value-label, hint
> Custom states: disabled, readonly, dragging, focused
> Eventos: iswc-input (arrastre/tecla), iswc-change (al confirmar)

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)
- [`../_shared/form-associated.js`](../../core/form-associated.js)

Tags del módulo: `<iswc-slider>`.

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-hidden`, `aria-disabled`, `aria-readonly`, `aria-orientation`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`, `aria-label`.

## Ejemplo avanzado

```html
<iswc-slider style="font-size:0.8em" value="70" value-label="auto"></iswc-slider>
<iswc-slider value="50" value-label="auto"></iswc-slider>
```

## Errores comunes

- Usar tag sin importar módulo primero.
- Inventar API por similitud con otro componente.
- Pasar objeto complejo por atributo cuando API exige propiedad/payload.
- Copiar preview contra fuente actual; JS/CSS prevalecen.
- Crear size color; usar font-size contextual y em.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"` salvo contrato explícito.
- Leer callers/shared antes de cambiar; corregir raíz común.
- No modificar API basándose solo en preview.

## Fuentes

- [JavaScript](./slider.ts)
- [CSS](./slider.scss)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./slider.json)
