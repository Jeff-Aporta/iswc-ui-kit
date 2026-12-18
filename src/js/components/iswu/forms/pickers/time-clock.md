---
tag: iswc-time-clock
tags:
  - iswc-time-clock
category: forms
status: internal
source: ./time-clock.ts
style: ./time-clock.scss
preview: ./time-clock.json
---
# `<iswc-time-clock>`

## Propósito

> Pieza interna de `<iswc-time-input>`: el reloj que se abre en el panel. El tag sigue enrutando (su ficha y su demo se conservan), pero no es un componente publico.

El reloj es UNA pieza con dos modos: `mode="analog"` dibuja el disco (TimeClock de MUI X: arrastra la manecilla, haz clic o usa el teclado; al soltar avanza de horas a minutos) y `mode="digital"` dibuja la lista o las columnas (DigitalClock de MUI X).

`<iswc-digital-clock>` es su alias: el MISMO reloj con el modo `digital` ya fijado.

Este módulo registra `<iswc-time-clock>`.

## Cuándo usarlo

Captura, selección y validación de valores compatibles con formularios.

## Cuándo no usarlo

No duplicar validación, form association ni pickers shared.

## Importación

```js
import './time-clock.js';
```

## Ejemplo mínimo

```html
<iswc-time-clock></iswc-time-clock>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `value` | string/según contrato | Fuente define default/restricción. |
| `mode` | string/según contrato | `analog` (por defecto) o `digital`. |
| `view` | string/según contrato | Solo en modo analog. |
| `layout` | string/según contrato | Solo en modo digital: `list` (por defecto) o `sections`. |
| `step` | string/según contrato | Minutos entre opciones de la lista digital. |
| `ampm` | boolean | Fuente define default/restricción. |
| `hour24` | string/según contrato | Fuente define default/restricción. |
| `seconds` | boolean | Fuente define default/restricción. |
| `minutes-step` | string/según contrato | Fuente define default/restricción. |
| `skip-disabled` | boolean | Fuente define default/restricción. |
| `min-time` | string/según contrato | Fuente define default/restricción. |
| `max-time` | string/según contrato | Fuente define default/restricción. |
| `locale` | string/según contrato | Fuente define default/restricción. |
| `disabled` | boolean | Fuente define default/restricción. |
| `readonly` | boolean | Fuente define default/restricción. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `value` | lectura/escritura | Declarada por clase. |
| `mode` | lectura/escritura | Declarada por clase. |
| `view` | lectura/escritura | Declarada por clase. |
| `layout` | lectura/escritura | Declarada por clase. |
| `step` | lectura/escritura | Declarada por clase. |
| `skipDisabled` | lectura/escritura | Declarada por clase. |
| `ampm` | lectura/escritura | Declarada por clase. |
| `seconds` | lectura/escritura | Declarada por clase. |
| `minutesStep` | lectura/escritura | Declarada por clase. |
| `locale` | lectura/escritura | Declarada por clase. |
| `disabled` | lectura/escritura | Declarada por clase. |
| `readonly` | lectura/escritura | Declarada por clase. |
| `time` | solo lectura | Declarada por clase. |

### Slots

No expone.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-view-change` | `{ view: View }` | no |
| `iswc-change` | `{ value: string }` | no |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-view-change` | Evento personalizado del componente (view change). |
| `iswc-change` | Emitido al confirmar el cambio de valor (escribe como `change` nativo). |


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-time-clock');
el.addEventListener('iswc-view-change', (e) => {
  console.log('iswc-view-change', e.detail);
});
```

</details>

### Métodos y propiedades públicas

No expone.

Propiedades públicas aparecen en tabla anterior; APIs heredadas se verifican en dependencia base.

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | Personalizable con `::part(base)`. |
| `header` | Personalizable con `::part(header)`. |
| `hours` | Personalizable con `::part(hours)`. |
| `minutes` | Personalizable con `::part(minutes)`. |
| `seconds` | Personalizable con `::part(seconds)`. |
| `clock` | Personalizable con `::part(clock)`. |
| `hand` | Personalizable con `::part(hand)`. |
| `number` | Cada dígito numérico mostrado en el reloj. |
| `analog` | El disco (modo analog). |
| `digital` | La lista o las columnas (modo digital). |
| `option` | Cada opción de la lista o de las columnas. |

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--a` | Token leído o definido por componente. |
| `--iswc-clock-size` | Token leído o definido por componente. |
| `--iswc-clock-face` | Token leído o definido por componente. |
| `--iswc-clock-height` | Token leído o definido por componente. |
| `--iswc-control-bg` | Token leído o definido por componente. |
| `--iswc-sans` | Token leído o definido por componente. |
| `--iswc-text` | Token leído o definido por componente. |
| `--iswc-bg-elev` | Token leído o definido por componente. |
| `--iswc-border` | Token leído o definido por componente. |
| `--iswc-radius` | Token leído o definido por componente. |
| `--iswc-shadow` | Token leído o definido por componente. |
| `--iswc-text-dim` | Token leído o definido por componente. |
| `--iswc-radius-sm` | Token leído o definido por componente. |
| `--iswc-control-bg-hover` | Token leído o definido por componente. |
| `--iswc-accent` | Token leído o definido por componente. |
| `--iswc-accent-bg` | Token leído o definido por componente. |
| `--iswc-focus` | Token leído o definido por componente. |
| `--iswc-clock-inset` | Token leído o definido por componente. |
| `--iswc-on-brand` | Token leído o definido por componente. |
| `--iswc-hand-length` | Token leído o definido por componente. |
| `--iswc-color-brand-600` | Token leído o definido por componente. |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

Documentación de cabecera preservada desde fuente:

> <iswc-time-clock> — El reloj para elegir hora: UNA pieza con dos modos.
> `mode="analog"` dibuja el disco (MUI TimeClock): vistas encadenadas de horas, minutos y
> segundos, con la mano arrastrable. `mode="digital"` dibuja la lista o las columnas
> (MUI DigitalClock y MultiSectionDigitalClock).
> Atributos: value (HH:mm[:ss]), mode (analog|digital), view (hours|minutes|seconds),
>            layout (list|sections), ampm, hour24, seconds, minutes-step, step,
>            min-time, max-time, skip-disabled, locale, disabled, readonly
> Events: iswc-change { value } · iswc-view-change { view }

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)
- [`../_shared/date-utils.js`](./utils/date-utils.js)

Tags del módulo: `<iswc-time-clock>`, `<iswc-digital-clock>` (alias con `mode="digital"`).

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-label`, `aria-orientation`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`, `aria-disabled`.

## Ejemplo avanzado

```html
<iswc-time-clock></iswc-time-clock>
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

- [JavaScript](./time-clock.ts)
- [CSS](./time-clock.scss)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./time-clock.json)
