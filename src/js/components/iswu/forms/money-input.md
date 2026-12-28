---
tag: iswc-money-input
tags:
  - iswc-money-input
category: forms
status: public
source: ./money-input.ts
style: ./money-input.scss
preview: ./money-input.json
---
# `<iswc-money-input>`

## Propósito

Campo de importe con su moneda y sus decimales: normaliza lo que se escribe, muestra el importe con su moneda y avisa del valor ya normalizado.

Es un Web Component vanilla con Shadow DOM, construido sobre `<iswc-input>` (de ahí vienen la etiqueta, la ayuda, el error, las variantes y el foco).

## Cuándo usarlo

- Campos de dinero: cobro, compras, caja, precios, propinas y descuentos.
- Cuando el valor que se maneja es un importe con moneda y número de decimales fijo.

## Cuándo no usarlo

- Para texto que no es un número: usa `<iswc-input>`.
- Para una lista de precios o un resumen de totales: usa `<iswc-data-grid>` o `<iswc-card>`.
- Para elegir la moneda: un `<iswc-select>` con los códigos ISO y `currency` en este campo.

## Importación

```js
import './money-input.js';
```

## Ejemplo mínimo

```html
<iswc-money-input label="Importe" currency="COP" decimals="2" value="12500.5"></iswc-money-input>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `value` | string/number | Importe inicial (atributo) o importe normalizado (propiedad). |
| `currency` | string | Código de moneda ISO 4217. Por defecto `USD`. |
| `decimals` | number | Decimales del importe (0-6). Por defecto `2`. |
| `locale` | string | Locale del formato ( BCP 47). Por defecto, el del documento. |
| `min` | number | Límite inferior del importe (opcional). |
| `max` | number | Límite superior del importe (opcional). |
| `align` | string | `start` o `end`. Por defecto `end` (las cifras a la derecha). |
| `label` | string | Etiqueta del campo. |
| `hint` | string | Ayuda del campo. Sin ayuda, el campo muestra el importe con su moneda. |
| `error` | boolean | Marca el error (sin texto). |
| `error-text` | string | Texto del error (sustituye a la ayuda). |
| `placeholder` | string | Texto de ejemplo. |
| `variant` | string | `outlined` (por defecto), `filled` o `underlined`. |
| `label-placement` | string | `top` (por defecto), `start` o `float`. |
| `full-width` | boolean | El campo ocupa todo el ancho. |
| `clearable` | boolean | Botón para limpiar el campo. |
| `disabled` | boolean | Deshabilita el campo. |
| `readonly` | boolean | El campo se lee pero no se escribe. |
| `required` | boolean | El campo es obligatorio. |
| `autocomplete` | string | Autocompletado del navegador. Por defecto `off`. |
| `name` | string | Nombre en el formulario (lo aporta el control de formulario). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `value` | lectura/escritura | El importe normalizado (número). Al escribirlo, el campo se repinta con sus decimales fijos. |
| `text` | solo lectura | El texto que hay en el campo. |
| `currency` | lectura/escritura | El código de la moneda. |
| `decimals` | lectura/escritura | Los decimales del importe. |
| `min` | lectura/escritura | El límite inferior (`null` si no hay). |
| `max` | lectura/escritura | El límite superior (`null` si no hay). |
| `formatted` | solo lectura | El importe con su moneda ('$1.234,50'). |
| `symbol` | solo lectura | El símbolo de la moneda ('$', '€'…). Si la moneda no tiene símbolo propio (COP, MXN…), `Intl` devuelve el código: el adorno de delante queda vacío para que el código no se repita. |
| `label` | lectura/escritura | La etiqueta (del chrome del formulario). |
| `hint` | lectura/escritura | La ayuda (del chrome del formulario). |
| `error` | lectura/escritura | La marca de error (del chrome del formulario). |
| `errorText` | lectura/escritura | El texto del error (del chrome del formulario). |
| `disabled` | lectura/escritura | El estado deshabilitado. |
| `readonly` | lectura/escritura | El estado de solo lectura. |
| `required` | lectura/escritura | Si el campo es obligatorio. |
| `name` | lectura/escritura | El nombre en el formulario. |

### Slots

| Slot | Uso |
| --- | --- |
| `label` | Etiqueta del campo (si no viene en el atributo `label`). |
| `hint` | Ayuda del campo (si no viene en el atributo `hint`). |
| `start` | Adorno a la izquierda. |
| `end` | Adorno a la derecha. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-money-change` | `{ value: number; currency: string; decimals: number; formatted: string }` | no |

<!-- /eventos -->

El evento se dispara con cada tecla (y al confirmar): `value` es el importe ya normalizado.

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `focus(options?)` | Pone el foco en el campo. |
| `blur()` | Quita el foco del campo. |
| `checkValidity()` | Comprueba la validez sin marcar la interacción. |
| `reportValidity()` | Comprueba la validez y la muestra. |
| `reset()` | Restaura el importe inicial (lo llama `formResetCallback`). |

### CSS parts

| Part | Uso |
| --- | --- |
| `field` | El `<iswc-input>` de dentro (con sus partes exportadas: `form-control`, `label`, `base`, `input`, `prefix`, `suffix`, `hint`, `error-text`). |

### Custom states

| Estado | Uso |
| --- | --- |
| `blank` | `:state(blank)` — el campo está vacío. |
| `negative` | `:state(negative)` — el importe es negativo. |

Los estados del formulario (`user-invalid`, `user-valid`, `required`, `optional`, `disabled`, `readonly`) los pone el control de formulario.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-field-width` | El ancho del campo. |

El resto de colores, espacios y radios vienen de los tokens `--iswc-*` del kit (los usa `<iswc-input>`).

### Integración con formularios

El campo es form-associated: entra en el `FormData` con su `name` y entrega el importe normalizado con punto decimal ('1234.50'), o nada si está vacío. `required` y los límites `min`/`max` forman parte de la validez.

## Comportamiento

- **Normaliza lo que se escribe**: solo pasan dígitos, un separador decimal y el signo menos. Las letras y los demás caracteres se descartan al escribirlos (el texto del campo se corrige y el cursor queda al final).
- **El separador decimal**: el último separador es el decimal si detrás caben los decimales del campo (o si detrás hay más de tres cifras: un millar no lleva más de tres); si no, es de millar y se quita. Con los dos separadores, el último es el decimal y los demás son de millar.
- **Recorta los decimales de más**: nunca hay más decimales de los que dice `decimals`.
- **Al confirmar**: el importe queda con sus decimales fijos ('1234.50').
- **Muestra el importe con su moneda** en la línea de ayuda (si el consumidor no pone una ayuda).
- **Emite `iswc-money-change`** con el valor normalizado en cada tecla.
- **Teclado**: se escribe con el teclado normal; `Tab` recorre el campo, `Escape` no borra (usa el botón de limpiar).

## Dependencias y componentes relacionados

- [`<iswc-input>`](./input.md) — el campo de texto que sostiene este componente.
- [`<iswc-select>`](./select.md) — para elegir la moneda.
- `<iswc-data-grid>` (plugin de datos del kit) — para listas de precios y totales.

## Accesibilidad

- El campo de dentro es un `<input>` nativo con etiqueta, ayuda y error (`aria-describedby`), dentro de un shadow con `delegatesFocus`: el foco llega al campo con un solo `Tab`.
- El `inputmode` es `decimal` (teclado numérico en el móvil) y el tipo es texto: el importe se escribe con su separador y su signo.
- El estado `user-invalid` (y `aria-invalid` tras interactuar) lo pone el control de formulario cuando el importe está vacío con `required` o fuera de `min`/`max`.
- El importe con su moneda se anuncia en la ayuda del campo.

## Ejemplo avanzado

```html
<form id="cobro">
  <iswc-money-input
    name="total"
    label="Total a cobrar"
    currency="COP"
    decimals="0"
    min="0"
    required
    value="12500"></iswc-money-input>
  <iswc-money-input name="pago" label="Pago recibido" currency="COP" decimals="0"></iswc-money-input>
</form>
<script type="module">
  document.querySelector('#cobro').addEventListener('iswc-money-change', (e) => {
    console.log(e.detail.value, e.detail.formatted);
  });
</script>
```

## Errores comunes

- Escribir `attr="false"`: los booleanos se activan por presencia (`required`, `disabled`, `clearable`…).
- Poner el símbolo de la moneda a mano en el `value`: el campo pone el símbolo solo (en el adorno) y el `value` es el número.
- Esperar el código de la moneda en los dos adornos: el código va en UN solo adorno (el de detrás) y el símbolo, si lo hay, en el de delante.
- Esperar un `value` con el separador del locale: `value` es siempre un número (el texto es `text`).
- Usar `decimals="2"` y esperar que el backend reciba '1.234,50': al formulario va '1234.50' (con punto).

## Reglas para LLM

- El importe se maneja como número: nunca se parsea a mano lo que escribe la persona (el componente ya lo normaliza).
- `iswc-money-change` trae el valor normalizado: úsalo tal cual (no vuelvas a formatearlo).
- La moneda es un código ISO 4217 en mayúsculas ('COP', 'USD', 'EUR').
- Los decimales son del campo (0-6): si el negocio necesita más, se cambia `decimals`, no la aritmética.
- No reimplementar el formateo con `toLocaleString` en el consumidor: el componente ya trae `formatted`.

## Fuentes

- [JavaScript](./money-input.ts)
- [Aritmética del importe](./utils/money.ts)
- [CSS](./money-input.scss)
- [Preview](./money-input.json)
