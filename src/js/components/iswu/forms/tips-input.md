---
tag: iswc-tips-input
tags:
  - iswc-tips-input
category: forms
status: public
source: ./tips-input.ts
style: ./tips-input.scss
preview: ./tips-input.json
---
# `<iswc-tips-input>`

## Propósito

La propina de un cobro: por porcentaje sobre el consumo o por importe escrito, con los porcentajes sugeridos y el cálculo sobre el consumo.

Es un Web Component vanilla con Shadow DOM, construido sobre el chrome de formulario del kit (`IswcFormChrome`): etiqueta, ayuda, error, estados y foco.

## Cuándo usarlo

- El cobro de una mesa o de un pedido: la propina se calcula sobre el consumo.
- Cuando la propina se ofrece en porcentajes (10 %, 15 %, 20 %) o como un monto libre.

## Cuándo no usarlo

- Para el descuento: usa `<iswc-discount-control>` (que es de otra Ola del plan).
- Para el total de la cuenta: la hoja de cobro (`<iswc-checkout-sheet>`) lo compose.
- Para escribir un importe suelto: usa `<iswc-money-input>`.

## Importación

```js
import './tips-input.js';
```

## Ejemplo mínimo

```html
<iswc-tips-input label="Propina" base="85000" currency="COP" decimals="0" percent="10"></iswc-tips-input>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | number | El consumo sobre el que se calcula la propina. |
| `mode` | string | `percent` (por defecto) o `amount` (por monto). |
| `percent` | number | El porcentaje aplicado (0-100). Por defecto `10`. |
| `value` | number | El importe de la propina. |
| `suggestions` | string | Los porcentajes sugeridos, separados por comas. Por defecto `10,15,20`. |
| `currency` | string | Código de moneda ISO 4217. Por defecto `USD`. |
| `decimals` | number | Decimales del importe (0-6). Por defecto `2`. |
| `label` | string | Etiqueta del campo. |
| `hint` | string | Ayuda del campo. |
| `error` | boolean | Marca el error (sin texto). |
| `error-text` | string | Texto del error (sustituye a la ayuda). |
| `required` | boolean | La propina es obligatoria (sin propina, el campo no es válido). |
| `disabled` | boolean | Deshabilita el campo. |
| `readonly` | boolean | El campo se lee pero no se escribe. |
| `name` | string | Nombre en el formulario (lo aporta el control de formulario). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `base` | lectura/escritura | El consumo. |
| `mode` | lectura/escritura | El modo (`percent` o `amount`). |
| `percent` | lectura/escritura | El porcentaje vigente. |
| `value` | lectura/escritura | El importe vigente de la propina. |
| `amount` | solo lectura | El importe de la propina (igual que `value`). |
| `total` | solo lectura | El consumo con la propina. |
| `formatted` | solo lectura | La propina con su moneda ('$8.500,00'). |
| `suggestions` | lectura/escritura | Los porcentajes sugeridos. |
| `currency` | lectura/escritura | La moneda. |
| `decimals` | lectura/escritura | Los decimales del importe. |

### Slots

| Slot | Contenido |
| --- | --- |
| `label` | La etiqueta (si no, sale del atributo `label`). |
| `hint` | La ayuda (si no, sale del atributo `hint`). |
| `error-text` | El texto del error (si no, sale del atributo `error-text`). |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-tips-change` | `{ mode, percent, amount, base, total, currency, decimals, formatted }` | La propina cambió (al escribir, al elegir un porcentaje o al cambiar el consumo). |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `focus(options?)` | Manda el foco al campo. |
| `blur()` | Quita el foco del campo. |

### CSS parts

| Part | Qué es |
| --- | --- |
| `form-control` | El contenedor del campo. |
| `label` | La etiqueta. |
| `modos` | El grupo de los dos modos. |
| `modo` | Cada botón de modo. |
| `sugerencias` | La fila de los porcentajes sugeridos. |
| `sugerencia` | Cada botón de sugerencia. |
| `campo` | La caja del campo. |
| `input` | El input donde se escribe. |
| `sufijo` | El símbolo de la moneda (en modo monto). |
| `resumen` | La línea con la propina y el total. |
| `hint` | La ayuda. |
| `error-text` | El texto del error. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `blank` | No hay propina (importe cero). |
| `percent` | El modo es porcentaje. |
| `amount` | El modo es monto. |
| `disabled` | El campo está deshabilitado. |
| `readonly` | El campo es de solo lectura. |
| `required` | La propina es obligatoria. |
| `user-invalid` | Tras interactuar, el campo no es válido. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-field-width` | el del kit | El ancho del campo. |
| `--iswc-tips-border` | `--iswc-control-border` | El borde de la caja y de las sugerencias. |
| `--iswc-tips-bg` | `--iswc-control-bg` | El fondo de la caja. |
| `--iswc-tips-text` | `--iswc-control-text` | El texto del campo. |
| `--iswc-tips-focus` | `--iswc-focus` | El anillo de foco. |
| `--iswc-tips-accent` | `--iswc-accent` | La sugerencia elegida. |
| `--iswc-tips-radius` | `--iswc-radius-sm` | El radio de las esquinas. |

### Integración con formularios

El control es form-associated: entrega al `<form>` el importe de la propina con punto decimal (`8500.00`), o nada si no hay propina. Con `required`, el campo no es válido si la propina es cero.

## Comportamiento

1. **El consumo manda**: `base` es la base del cálculo. Al cambiarlo, la propina se recalcula.
2. **En modo porcentaje** mandan los porcentajes sugeridos (los botones rápidos) y lo que se escribe en el campo; la propina es `base × porcentaje`.
3. **En modo monto** manda lo que se escribe; el porcentaje sale de `importe ÷ base`.
4. **El resumen** dice la propina y el total con la moneda.
5. **Cambiar de modo** conserva el valor: al pasar a monto, el importe es el que ya salía del porcentaje; al pasar a porcentaje, el porcentaje es el que ya salía del importe.

## Dependencias y componentes relacionados

- `<iswc-money-input>` — el campo de importe suelto (aquí vive la aritmética del dinero).
- `<iswc-radio-group>` — el grupo de radios (aquí los dos modos son un grupo propio, con `role="radiogroup"`).

## Accesibilidad

- Los dos modos son un `radiogroup` con `role="radio"` y `aria-checked`; las flechas mueven el modo.
- El campo es un `input` con `inputmode="decimal"` y su etiqueta ligada por `for`.
- El resumen es `aria-live="polite"`: el cambio de la propina se anuncia.
- La ayuda y el error se anuncian con `aria-describedby`.
- Los porcentajes sugeridos son botones con `aria-pressed`.

## Ejemplo avanzado

```html
<iswc-tips-input
  id="propina"
  label="Propina"
  hint="El 10 % va a la mesa"
  base="85000"
  currency="COP"
  decimals="0"
  suggestions="10,15,20"
></iswc-tips-input>
<script>
  document.getElementById('propina').addEventListener('iswc-tips-change', (e) => {
    console.log(e.detail.amount, e.detail.total);
  });
</script>
```

## Errores comunes

- Confundir `base` (el consumo) con `value` (la propina): la base es lo que se paga.
- Esperar que `value` sea el importe al escribir el porcentaje: en modo porcentaje, `value` es el importe DERIVADO.
- Usar `amount` en vez de `value`: `amount` es de solo lectura (el espejo de `value`).
- No poner `decimals="0"` con una moneda sin decimales: el importe sale con decimales de más.

## Reglas para LLM

- La propina se calcula sobre el consumo: no la calcules a mano en el consumidor (el componente ya lo hace).
- `iswc-tips-change` trae `amount` (la propina) y `total` (el consumo con la propina): usa esos valores.
- El porcentaje es un número entre 0 y 100 (el componente acota lo que se escribe).
- La moneda es un código ISO 4217 en mayúsculas ('COP', 'USD', 'EUR').

## Fuentes

- [JavaScript](./tips-input.ts)
- [Aritmética de la propina](./utils/tips.ts)
- [CSS](./tips-input.scss)
- [Preview](./tips-input.json)
