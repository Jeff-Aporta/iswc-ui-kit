---
tag: iswc-shift-prices
tags:
  - iswc-shift-prices
category: cash
status: public
source: ./shift-prices.ts
style: ./shift-prices.scss
preview: ./shift-prices.json
---
# `<iswc-shift-prices>`

## Propósito

Las reglas de precio por turno o franja: las lista, deja aplicar una (con el total que queda) y avisa de las que se solapan.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- La pantalla de precios por franja horaria (el happy hour, el precio de consumo del turno).
- Cuando hay que ver de un vistazo qué reglas hay, cuál aplica al turno y a la hora que se están cobrando y cuáles se pisan entre sí.
- Cuando se aplica una regla a un importe y hace falta saber el total que queda (y avisar de que hay otras reglas que también aplicarían).
- Cuando las reglas viven en la base de datos del navegador (motor de DER) y no en las propiedades.

## Cuándo no usarlo

- Para los descuentos y las promociones de un importe concreto: usa `<iswc-discount-control>` (las listas y las aplica a un total).
- Para el cobro completo (la forma de pago, la propina y el resumen): usa `<iswc-checkout-sheet>`.
- Para la apertura y el cierre de turno: usa `<iswc-cash-session>` (aún no está en el kit).
- Para el catálogo con los precios de cada producto: usa `<iswc-catalog-grid>`.

## Importación

```js
import './shift-prices.js';
```

## Ejemplo mínimo

```html
<iswc-shift-prices base="iswc-demo-precios" amount="50000" shift="T1" time="17:30"></iswc-shift-prices>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | La base de datos del navegador de la que se leen las reglas. Vacío = solo la propiedad. Por defecto `iswc-shift-prices`. |
| `rules` | JSON | Las reglas: `id`, `name`, `scope` (`shift` o `band`), `shift`, `start`, `end`, `mode` (`discount` o `price`), `value` y `active`. |
| `amount` | number | El importe al que se aplica la regla (0). |
| `currency` | string | La moneda (código ISO 4217). Por defecto `USD`. |
| `decimals` | number | Los decimales del importe (0-6). Por defecto `2`. |
| `shift` | string | El turno que se está cobrando (vacío = ninguno). |
| `time` | string | La hora que se está cobrando (`HH:MM`; vacía = ninguna). |
| `applied` | string | El identificador de la regla aplicada (vacío = ninguna). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `rules` | lectura/escritura | Las reglas (la semilla cuando la base está vacía). |
| `base` | lectura/escritura | La base de datos del navegador. |
| `amount` | lectura/escritura | El importe al que se aplica la regla. |
| `currency` | lectura/escritura | La moneda. |
| `decimals` | lectura/escritura | Los decimales del importe. |
| `shift` | lectura/escritura | El turno que se está cobrando. |
| `time` | lectura/escritura | La hora que se está cobrando. |
| `applied` | lectura/escritura | El identificador de la regla aplicada. |
| `ruleList` | solo lectura | Las reglas que se ven (una copia). |
| `appliedId` | solo lectura | El identificador de la regla aplicada. |
| `appliedRule` | solo lectura | La regla aplicada (o `null`). |
| `appliedTotal` | solo lectura | El total después de aplicar la regla. |
| `overlaps` | solo lectura | Los pares de reglas que se solapan. |
| `hasOverlap` | solo lectura | Si hay reglas que se solapan. |

### Slots

| Slot | Contenido |
| --- | --- |
| `empty` | Lo que se pinta cuando no hay reglas. |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-shift-price-load` | `{ rules, overlaps }` | Se cargaron las reglas (de la base de datos o de la propiedad). |
| `iswc-shift-price-apply` | `{ id, name, mode, value, base, total, currency }` | Se aplicó una regla (el total ya sale calculado). |
| `iswc-shift-price-remove` | `{ base, total, currency }` | Se quitó la regla aplicada. |
| `iswc-shift-price-overlap` | `{ overlaps }` | Hay reglas que se solapan. |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `apply(id)` | Aplica una regla (si está vigente): deja el total calculado y avisa con `iswc-shift-price-apply`. |
| `removeRule()` | Quita la regla aplicada (y avisa con `iswc-shift-price-remove`). |
| `rulesFor(shift, time)` | Las reglas que aplican a ese turno y a esa hora. |
| `ruleById(id)` | La regla con ese identificador (o `null`). |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La pieza (todo). |
| `titulo` | El título. |
| `aviso` | El aviso (la región `aria-live`). |
| `lista` | La lista de reglas. |
| `fila` | Una fila de la lista. |
| `regla` | El botón de la regla. |
| `nombre` | El nombre de la regla. |
| `ambito` | La ambito de la regla (el turno o la franja). |
| `valor` | El valor de la regla (el porcentaje o el precio). |
| `estado` | La etiqueta de estado (no vigente, aplica ahora). |
| `solape` | La etiqueta que avisa del solape. |
| `resumen` | El resumen (importe, regla y total). |
| `quitar` | El botón que quita la regla aplicada. |
| `vacio` | El aviso de lista vacía. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Se está leyendo la base de datos del navegador. |
| `empty` | No hay reglas. |
| `applied` | Hay una regla aplicada. |
| `overlap` | Hay reglas que se solapan. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-shift-bg` | `--iswc-bg` | El fondo de las reglas. |
| `--iswc-shift-surface` | `--iswc-bg-elev` | El fondo del resumen y de la regla aplicada. |
| `--iswc-shift-text` | `--iswc-text` | El texto. |
| `--iswc-shift-muted` | `--iswc-text-soft` | El texto secundario (la ambito, el valor, el aviso). |
| `--iswc-shift-border` | `--iswc-border` | El borde de las reglas y del resumen. |
| `--iswc-shift-radius` | `--iswc-radius-sm` | El radio de las reglas y del resumen. |
| `--iswc-shift-accent` | `--iswc-accent` | El borde de la regla aplicada y el anillo de foco. |
| `--iswc-shift-warning` | `--iswc-warning-text` | El texto de la etiqueta de solape. |
| `--iswc-shift-warning-soft` | `--iswc-warning-soft` | El fondo de la etiqueta de solape. |

## Comportamiento

1. **La base de datos manda**: si la base del navegador tiene reglas, sus datos mandan sobre la propiedad `rules`; si no hay nada, se usa la propiedad.
2. **La lista** trae cada regla con su nombre, su ambito (el turno o la franja) y su valor (el porcentaje del descuento o el precio fijo).
3. **El contexto decide qué aplica**: con `shift` y `time` puestos, las reglas que apliquen a ese turno y a esa hora se marcan con la etiqueta «Aplica ahora».
4. **El solape se avisa**: dos reglas del mismo turno, dos franjas que se tocan (o un turno y una franja que aplican los dos) se marcan con la etiqueta «Se solapa», el estado `overlap` queda activo y el componente avisa con `iswc-shift-price-overlap`.
5. **Aplicar una regla** pone su identificador en `applied`, calcula el total (el descuento resta el porcentaje del importe; el precio fijo lo sustituye) y avisa con `iswc-shift-price-apply`.
6. **Quitar la regla** deja el importe como estaba y avisa con `iswc-shift-price-remove`.
7. Una regla que no está vigente (`active` a `false`) no se puede aplicar y lo dice en su etiqueta.
8. La lectura de la base de datos es asíncrona: hasta que llega, el componente avisa con el estado `loading`.

## Dependencias y componentes relacionados

- `<iswc-discount-control>` — los descuentos y las promociones que aplican a un importe.
- `<iswc-money-input>` — el campo de importe (la moneda y los decimales).
- `<iswc-checkout-sheet>` — la hoja de cobro (donde se aplica el precio).
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- Cada regla es un `button` nativo con `aria-pressed` (la que está aplicada), así que se activan con `Enter` y `Space` y el lector de pantalla dice cuál está puesta.
- El `aria-label` de la regla lleva el nombre y el valor (el porcentaje o el precio).
- El aviso es `role="status"` con `aria-live="polite"`: la regla aplicada y el solape se anuncian sin sacar el foco.
- La etiqueta de solape no es solo un color: dice «Se solapa» en texto.
- El shadow delega el foco (`delegatesFocus`) y el botón de quitar usa `disabled` cuando no hay regla aplicada.

## Ejemplo avanzado

```html
<iswc-shift-prices
  id="precios"
  base="iswc-demo-precios"
  amount="50000"
  currency="COP"
  shift="T1"
  time="17:30"
></iswc-shift-prices>
<script>
  const precios = document.getElementById('precios');
  precios.addEventListener('iswc-shift-price-apply', (e) => {
    console.log('Regla', e.detail.id, 'total', e.detail.total);
  });
  precios.addEventListener('iswc-shift-price-overlap', (e) => {
    console.log('Reglas que se solapan:', e.detail.overlaps);
  });
</script>
```

## Errores comunes

- Poner la regla sin `id`: no sale en la lista (sin identificador no hay regla).
- Poner la franja con horas que no se entienden (`"17h30"`): la regla no sale (la franja necesita `HH:MM`).
- Poner `scope: 'band'` sin `start` y `end`: la regla se descarta (una franja sin horas no es una franja).
- Esperar que las reglas se ordenen: salen en el orden en que llegan (la base manda).
- Poner la hora sin el turno (`time` sin `shift`): las reglas de turno no se marcan (no hay turno que mirar).
- Poner `value` como texto (`"20 %"`): el valor se lee como número (`20`).

## Reglas para LLM

- Los datos vienen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado); la base manda sobre la propiedad `rules`.
- La entidad de la base es `precio_turno` (id, nombre, ambito, turno_id, inicio, fin, modo, valor, activo).
- En la base, la ambito se escribe `turno` o `franja` y el modo `descuento` o `precio`; en la propiedad, `shift` o `band` y `discount` o `price` (las dos se entienden).
- En la base: `ambito` es `turno` o `franja` y `modo` es `descuento` (el valor es el porcentaje que se resta) o `precio` (el valor es el precio fijo que queda).
- La franja es de `inicio` a `fin` (`HH:MM`) y puede cruzar la medianoche (de 22:00 a 02:00).
- El componente NO escribe: la regla aplicada se elige con `apply(id)` o con el atributo `applied`, y quien la guarda es el consumidor.
- El aviso del solape sale de las reglas que apliquen a la vez: mismo turno, franjas que se tocan o un turno y una franja que aplican los dos.

## Fuentes

- [JavaScript](./shift-prices.ts)
- [Reglas de las reglas de precio](./utils/shift-prices.ts)
- [CSS](./shift-prices.scss)
- [Preview](./shift-prices.json)
