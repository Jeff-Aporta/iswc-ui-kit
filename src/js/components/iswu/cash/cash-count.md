---
tag: iswc-cash-count
tags:
  - iswc-cash-count
category: cash
status: public
source: ./cash-count.ts
style: ./cash-count.scss
preview: ./cash-count.json
---
# `<iswc-cash-count>`

## Propósito

El conteo de efectivo por denominación: cuenta el dinero de la caja, muestra la diferencia con lo esperado y cierra el conteo SOLO cuando la diferencia está justificada.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- El arqueo de una caja al final del turno: se cuenta por denominación y sale la diferencia.
- Cuando la diferencia tiene que quedar JUSTIFICADA (una merma, un cambio dado de más): sin justificación el conteo no se cierra.
- Cuando el conteo cerrado tiene que quedar guardado (la base de datos del navegador, motor de DER).
- Cuando la diferencia puede ser de los dos lados (sobra o falta).

## Cuándo no usarlo

- Para abrir y cerrar el turno o el arqueo completo: eso es la sesión de caja (`iswc-cash-session`).
- Para repartir la cuenta entre comensales: usa `<iswc-split-bill>`.
- Para escribir un importe suelto: usa `<iswc-money-input>`.
- Para el total de una venta: usa `<iswc-checkout-sheet>`.

## Importación

```js
import './cash-count.js';
```

## Ejemplo mínimo

```html
<iswc-cash-count
  count="T-1"
  denominations='[{"value":50000,"expected":2},{"value":20000,"expected":5}]'
  base="iswc-demo-cash"
></iswc-cash-count>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `denominations` | json | Las denominaciones del conteo: `[{"value":50000,"expected":2,"label":"billete"}]`. `expected` es la cantidad esperada de esa denominación (opcional). |
| `expected` | number | El total esperado (el importe que debería haber) cuando las denominaciones no traen cantidad esperada. Por defecto `0`. |
| `count` | string | El conteo (el id del turno o de la caja que se cuenta). |
| `base` | string | La base de datos del navegador donde se guarda el conteo cerrado. Vacío = no se guarda nada. Por defecto `iswc-cash-count`. |
| `currency` | string | La moneda de los importes. Por defecto `USD`. |
| `decimals` | number | Los decimales de los importes. Por defecto `2`. |
| `justification` | string | La justificación de la diferencia (el texto que cierra un conteo que no cuadra). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `denominations` | lectura/escritura | Las denominaciones del conteo (en JSON). |
| `expected` | lectura/escritura | El total esperado. |
| `count` | lectura/escritura | El conteo. |
| `base` | lectura/escritura | La base de datos del navegador. |
| `currency` | lectura/escritura | La moneda de los importes. |
| `decimals` | lectura/escritura | Los decimales de los importes. |
| `justification` | lectura/escritura | La justificación de la diferencia. |
| `closed` | solo lectura | El conteo está cerrado. |
| `status` | solo lectura | Cómo está el conteo: `counting`, `blocked` o `closed`. |
| `lines` | solo lectura | Las líneas del conteo (una por denominación). |
| `totalCounted` | solo lectura | Lo que se ha contado. |
| `totalExpected` | solo lectura | Lo que se esperaba. |
| `difference` | solo lectura | La diferencia (positiva: hay más dinero del esperado). |
| `canClose` | solo lectura | Si el conteo se puede cerrar (la diferencia está justificada). |

### Slots

| Slot | Contenido |
| --- | --- |
| — | El componente no tiene slots (las denominaciones y las cantidades las pone). |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-cash-count` | `{ denomination, counted, total }` | Se contó una denominación. |
| `iswc-cash-closed` | `{ count, totalCounted, totalExpected, difference, justification }` | El conteo quedó cerrado. |
| `iswc-cash-blocked` | `{ count, difference, reason }` | El conteo NO se pudo cerrar (la diferencia no está justificada). |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `setCount(value, quantity)` | Cuenta una denominación (la cantidad escrita). |
| `close()` | Cierra el conteo (solo si la diferencia está justificada o si no hay diferencia). |
| `reset()` | Vacía el conteo (las cantidades y la justificación). |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La caja del conteo. |
| `table` | La tabla del conteo. |
| `table-caption` | El título de la tabla. |
| `row` | La fila de una denominación. |
| `denomination` | La celda de la denominación. |
| `expected` | La celda de lo esperado. |
| `counted` | La celda de lo contado. |
| `counted-field` | El campo donde se escribe la cantidad contada. |
| `subtotal` | La celda del subtotal contado. |
| `difference` | La celda de la diferencia. |
| `totals` | La fila de los totales. |
| `total-expected` | El total esperado. |
| `total-counted` | El total contado. |
| `total-difference` | La diferencia total. |
| `close` | La zona del cierre (la justificación y el botón). |
| `justification` | El campo de la justificación. |
| `close-button` | El botón que cierra el conteo. |
| `notice` | La línea del aviso (por qué el conteo está como está). |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `balanced` | El conteo cuadra (no hay diferencia) y todavía no está cerrado. |
| `difference` | Hay una diferencia y el conteo no está cerrado. |
| `closed` | El conteo está cerrado. |
| `saving` | Se está guardando el conteo cerrado. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-cash-bg` | `--iswc-bg` | El fondo de la caja. |
| `--iswc-cash-surface` | `--iswc-bg-elev` | El fondo de los campos. |
| `--iswc-cash-text` | `--iswc-text` | El texto. |
| `--iswc-cash-muted` | `--iswc-text-soft` | El texto del aviso y de las cabeceras. |
| `--iswc-cash-border` | `--iswc-border` | El borde de la caja y de la tabla. |
| `--iswc-cash-radius` | `--iswc-radius-sm` | El radio de la caja y de los campos. |
| `--iswc-cash-accent` | `--iswc-accent` | El color de acento (el botón y el foco). |
| `--iswc-cash-ok` | `--iswc-color-success` | El color del conteo cerrado. |
| `--iswc-cash-ko` | `--iswc-color-danger` | El color del error. |
| `--iswc-cash-warn` | `--iswc-color-warning` | El color de la diferencia sin justificar. |

### Integración con formularios

El componente NO es un control de formulario: el conteo se guarda en la base de datos del navegador (motor de DER), no en el `FormData` de la página.

## Comportamiento

1. **La tabla**: una fila por denominación (el valor, lo esperado, lo contado, el subtotal y la diferencia de la línea). Lo esperado sale de la cantidad esperada de la denominación; si la denominación no la trae, la celda sale con «—».
2. **El total esperado** es la suma de los subtotales esperados cuando alguna denominación trae cantidad esperada; si ninguna la trae, es el importe del atributo `expected`.
3. **La diferencia** es lo contado menos lo esperado (positiva: hay más dinero del esperado).
4. **El cierre**: el botón cierra el conteo. Si hay diferencia y NO hay justificación, el conteo NO se cierra: el estado pasa a `blocked`, el componente lo dice y suelta `iswc-cash-blocked` (con la diferencia y el motivo).
5. **Con diferencia justificada** (o sin diferencia) el conteo se cierra: los campos quedan deshabilitados y se suelta `iswc-cash-closed` (con los totales, la diferencia y la justificación).
6. **El guardado**: el conteo cerrado se guarda en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) en la entidad `conteo_caja` (la caja, los totales, la diferencia, la justificación, el detalle por denominación, el estado «cerrado» y la hora).
7. **Al abrir**, si el conteo ya estaba guardado como cerrado, el componente lo muestra cerrado (con sus cantidades y su justificación).
8. **La base de datos es opcional**: con `base` vacío el componente funciona igual (solo avisa con sus eventos).
9. **Los eventos**: `iswc-cash-count` en cada cantidad escrita (con la denominación, la cantidad y el total nuevo).

## Dependencias y componentes relacionados

- `<iswc-input>` — el campo de la justificación (se reusa).
- `iswc-money-input` — el campo de importe del catálogo (para el dinero que no se cuenta por denominación).
- `<iswc-status-pill>` — la pastilla de estado (cuadra / hay diferencia / cerrado).
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- El shadow delega el foco (`delegatesFocus`): el foco entra en el primer campo de la tabla.
- La tabla es una tabla de verdad: `<caption>`, `<thead>` con `<th scope="col">` y `<th scope="row">` en cada fila.
- Cada campo de cantidad tiene su `<label>` (oculto a la vista, pero no a los lectores de pantalla): «Billetes de $50.000».
- El aviso es una línea con `role="status"` y `aria-live="polite"`: el lector de pantalla oye si el conteo cuadra, si hay diferencia o si falta la justificación.
- El color no es el único que cuenta: el aviso dice lo que pasa («Hay una diferencia de $1.000: justifícala para cerrar el conteo»).
- El botón de cerrar se deshabilita cuando el conteo ya está cerrado (y no se puede volver atrás con el teclado).

## Ejemplo avanzado

```html
<iswc-cash-count
  id="conteo"
  count="T-42"
  currency="COP"
  decimals="0"
  denominations='[{"value":50000,"expected":2,"label":"billete de 50.000"},{"value":20000,"expected":5}]'
  base="iswc-demo-cash"
></iswc-cash-count>
<script>
  document.getElementById('conteo').addEventListener('iswc-cash-blocked', (e) => {
    console.log('Falta justificar la diferencia de', e.detail.difference);
  });
  document.getElementById('conteo').addEventListener('iswc-cash-closed', (e) => {
    console.log('Conteo cerrado', e.detail.totalCounted, '· diferencia', e.detail.difference);
  });
</script>
```

## Errores comunes

- Poner en `denominations` un JSON que no es un array: el componente se queda sin denominaciones (y lo dice en el aviso).
- Confundir la cantidad esperada con el importe esperado: `expected` de una denominación es la CANTIDAD (2 billetes de 50.000), no el importe.
- Esperar que el conteo se cierre solo porque la diferencia es pequeña: la diferencia se cierra con la justificación, no por el importe.
- Dejar `base` con el nombre de otra base que use otras tablas: el motor de DER del navegador no admite dos conexiones con tablas distintas en la misma base.
- Usar este componente para el arqueo completo del turno: eso es la sesión de caja (`iswc-cash-session`).

## Reglas para LLM

- Las denominaciones van en el atributo `denominations` (JSON): `value`, `expected` (cantidad) y `label`.
- El conteo se cierra SOLO con la diferencia justificada: nunca se cierre por el botón a pelo cuando hay diferencia.
- Los eventos son `iswc-cash-count`, `iswc-cash-closed` y `iswc-cash-blocked`.
- El conteo cerrado se guarda en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado), en la entidad `conteo_caja`.
- El componente NO manda vídeos ni avisos de la cadena: solo pinta y avisa con sus eventos.

## Fuentes

- [JavaScript](./cash-count.ts)
- [Reglas del conteo](./utils/cash-count.ts)
- [CSS](./cash-count.scss)
- [Preview](./cash-count.json)
