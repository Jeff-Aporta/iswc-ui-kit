---
tag: iswc-date-range-picker
tags:
  - iswc-date-range-picker
category: forms
status: internal
source: ./date-range-picker.ts
style: ./date-range-picker.scss
preview: ./date-range-picker.json
---
# `<iswc-date-range-picker>`

> Pieza interna de `<iswc-date-range-input>`: el calendario de rango. El tag sigue enrutando, pero no es un componente publico.

## Propósito

Rango de fechas en **UN scroll continuo**: los meses del rango acotado (`min`/`max`) van apilados en un solo recorrido, vertical (por defecto) u horizontal (`orientation="horizontal"`). El encabezado de cada mes queda fijo mientras el mes está a la vista y un separador (línea + año centrado) marca el cambio de año. El rango elegido se pinta continuo aunque cruce meses y años.

Cada mes es un `<iswc-date-picker mode="range">` sin marco, sin flechas y sin los selects de mes y año: el encabezado lo pone este componente. El rango vive aquí y se empuja a todos los meses, así que el segundo clic puede caer en cualquier mes.

El tinte del rango va **solo en las celdas de día** que están dentro del rango (nunca en el panel, ni en el encabezado del mes, ni en las celdas vacías del inicio y del final). La banda es continua entre días y se redondea solo donde el rango empieza, donde acaba y donde corta de semana.

El alto del recorrido es de dos meses completos por defecto (`--iswc-date-range-picker-height`) y, al abrir, el mes del ancla queda alineado arriba.

Este módulo registra `<iswc-date-range-picker>`.

## Cuándo usarlo

Captura, selección y validación de valores compatibles con formularios.

## Cuándo no usarlo

No duplicar validación, form association ni pickers shared.

## Importación

```js
import './date-range-picker.js';
```

## Ejemplo mínimo

```html
<iswc-date-range-picker></iswc-date-range-picker>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `value` | string | `inicio/fin` (ISO). |
| `min` | string | Fecha límite inferior (ISO). Por defecto, 12 meses atrás. |
| `max` | string | Fecha límite superior (ISO). Por defecto, 12 meses adelante. |
| `orientation` | string | `vertical` (por defecto) u `horizontal`. |
| `month` | string | Mes al que se desplaza el scroll (`yyyy-mm`). |
| `shortcuts` | string | `this-week last-week last-7-days current-month next-month this-year reset` o `none`. |
| `locale` | string | Idioma de los rótulos. |
| `first-day-of-week` | string | 0 = domingo … 6 = sábado. |
| `weekday-width` | string | `narrow`, `short` o `long`. |
| `show-outside-days` | boolean | Muestra los días del mes vecino. |
| `show-week-numbers` | boolean | Muestra la columna del número de semana. |
| `disable-past` | boolean | No deja elegir días pasados. |
| `disable-future` | boolean | No deja elegir días futuros. |
| `disabled-dates` | string | Días bloqueados: `2026-07-04 2026-07-05`. |
| `disabled-days` | string | Días de la semana bloqueados: `0 6`. |
| `disabled` | boolean | Deshabilita el componente. |
| `readonly` | boolean | El componente no cambia el valor. |

> `calendars` (el número de paneles en paralelo) ya no existe: el rango se ve en un solo scroll continuo.

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `value` | lectura/escritura | Declarada por clase. |
| `start` | solo lectura | Primer día del rango. |
| `end` | solo lectura | Último día del rango. |
| `min` | lectura/escritura | Límite inferior efectivo. |
| `max` | lectura/escritura | Límite superior efectivo. |
| `orientation` | lectura/escritura | `vertical` u `horizontal`. |
| `locale` | lectura/escritura | Declarada por clase. |
| `month` | lectura/escritura | Mes al que se desplaza el scroll. |
| `disabled` | lectura/escritura | Declarada por clase. |
| `readonly` | lectura/escritura | Declarada por clase. |

### Slots

| Slot | Uso |
| --- | --- |
| `shortcut` | Contenido proyectado (atajos propios con `data-range="inicio/fin"`). |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-change` | `{ start: string \| null; end: string \| null; source?: string }` | no |
| `iswc-month-change` | `{ month: string }` | no |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-change` | Emitido al confirmar el cambio de valor (escribe como `change` nativo). |
| `iswc-month-change` | Evento personalizado del componente (month change). |


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-date-range-picker');
el.addEventListener('iswc-change', (e) => {
  console.log('iswc-change', e.detail);
});
```

</details>

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `clear()` | Vacía el rango. |
| `scrollToMonth(iso)` | Desplaza el scroll hasta el mes de una fecha. |

Propiedades públicas aparecen en tabla anterior; APIs heredadas se verifican en dependencia base.

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | Personalizable con `::part(base)`. |
| `shortcuts` | Personalizable con `::part(shortcuts)`. |
| `scroll` | Personalizable con `::part(scroll)`. |
| `months` | Personalizable con `::part(months)`. |
| `month` | Personalizable con `::part(month)`. |
| `month-header` | Personalizable con `::part(month-header)`. |
| `year-separator` | Personalizable con `::part(year-separator)`. |

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-daterange-border` | Token leído o definido por componente. |
| `--iswc-border` | Token leído o definido por componente. |
| `--iswc-daterange-bg` | Token leído o definido por componente. |
| `--iswc-bg-elev` | Token leído o definido por componente. |
| `--iswc-daterange-month` | Ancho de un mes. |
| `--iswc-date-range-picker-height` | Alto del scroll (por defecto, dos meses completos). |
| `--iswc-month-h` | Alto de un mes (se mide al montarlo). |
| `--iswc-sans` | Token leído o definido por componente. |
| `--iswc-text` | Token leído o definido por componente. |
| `--iswc-radius` | Token leído o definido por componente. |
| `--iswc-shadow` | Token leído o definido por componente. |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

Documentación de cabecera preservada desde fuente:

> <iswc-date-range-picker> — Rango de fechas en UN scroll continuo.
> Los meses del rango visible (min/max) se apilan en un solo contenedor que se
> desplaza en vertical (por defecto) o en horizontal (orientation="horizontal").
> Cada mes es un <iswc-date-picker mode="range"> sin marco, sin flechas y sin
> los selects de mes y año: el encabezado lo pone este componente, fijo
> (sticky), y un separador marca el cambio de año.
> El rango vive aquí y se empuja a todos los meses, así que el segundo clic
> puede caer en cualquier mes y la banda se pinta continua aunque el rango
> cruce meses y años.
> Atributos: value ("inicio/fin"), min, max (ISO; por defecto 12 meses atrás
>            y 12 adelante), orientation (vertical|horizontal), month (ancla
>            yyyy-mm), shortcuts ("this-week last-7-days …" | "none"), locale,
>            first-day-of-week, weekday-width, show-outside-days,
>            show-week-numbers, disable-past, disable-future, disabled-dates,
>            disabled-days, disabled, readonly
> Slots: shortcut (atajos propios con data-range="inicio/fin")
> Events: iswc-change { start, end } · iswc-month-change { month }

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)
- [`../_shared/date-utils.js`](./utils/date-utils.js)
- [`../actions/button.js`](../actions/button.js)
- [`./date-picker.js`](./date-picker.js)

Tags del módulo: `<iswc-date-range-picker>`.

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-label`.

## Ejemplo avanzado

```html
<!-- Vertical: el rango acotado, con el separador de año al cambiar de año. -->
<iswc-date-range-picker locale="es" min="2026-11-01" max="2027-04-30" value="2026-12-20/2027-03-05"></iswc-date-range-picker>

<!-- Horizontal: los meses en fila. -->
<iswc-date-range-picker orientation="horizontal" locale="es" min="2026-01-01" max="2026-09-30"></iswc-date-range-picker>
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

- [JavaScript](./date-range-picker.ts)
- [CSS](./date-range-picker.scss)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./date-range-picker.json)
