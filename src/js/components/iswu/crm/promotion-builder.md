---
tag: iswc-promotion-builder
tags:
  - iswc-promotion-builder
category: crm
status: public
source: ./promotion-builder.ts
style: ./promotion-builder.scss
preview: ./promotion-builder.json
---
# `<iswc-promotion-builder>`

## Propósito

El asistente de creación de una promoción: tres pasos (beneficio, audiencia y especificaciones), el resumen al lado y el guardado.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

Reusa el catálogo: el indicador de pasos es `<iswc-stepper>`, la audiencia es `<iswc-segment-picker>` y los importes son `<iswc-money-input>`.

## Cuándo usarlo

- Cuando hay que crear o editar una promoción (el nombre, el beneficio, a quién aplica y sus especificaciones).
- Cuando el resumen de la promoción tiene que estar a la vista mientras se escribe.
- Cuando la promoción se guarda en la base de datos del navegador (motor de DER).

## Cuándo no usarlo

- Para elegir solo la audiencia: usa `<iswc-segment-picker>` (es el paso de audiencia de este asistente).
- Para aplicar una promoción a una cuenta: usa `<iswc-discount-control>`.
- Para la lista de cupones de una promoción: usa `<iswc-coupon-list>`.
- Para la ficha del cliente: usa `<iswc-customer-profile>`.

## Importación

```js
import './promotion-builder.js';
```

## Ejemplo mínimo

```html
<iswc-promotion-builder base="iswc-demo-promociones"></iswc-promotion-builder>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | La base de datos del navegador donde se lee y se guarda. Vacío = solo memoria. Por defecto `iswc-promotion-builder`. |
| `promotion` | string | El id de la promoción que se edita (vacío = una promoción nueva). |
| `name` | string | El nombre de la promoción. |
| `discount-type` | string | El tipo de beneficio: `porcentaje` o `monto`. Por defecto `porcentaje`. |
| `discount-value` | number | El valor del beneficio. Por defecto `0`. |
| `audience-type` | string | El tipo de audiencia: `grupo`, `segmento` o `no-inclusivo`. Por defecto `grupo`. |
| `audience-id` | string | El id del grupo o del segmento elegido. |
| `valid-from` | string | La fecha desde la que vale (YYYY-MM-DD). |
| `valid-to` | string | La fecha hasta la que vale (YYYY-MM-DD). |
| `max-uses` | number | Los usos máximos (0 = sin límite). |
| `min-amount` | number | El consumo mínimo (0 = sin mínimo). |
| `one-per-customer` | bool | Un uso por cliente. |
| `currency` | string | La moneda de los importes. Por defecto `USD`. |
| `groups` | json | Los grupos (la semilla cuando la base de datos está vacía): `[{"id":"G-1","name":"…"}]`. |
| `segments` | json | Los segmentos (la semilla cuando la base de datos está vacía): `[{"id":"S-1","name":"…"}]`. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `base` | lectura/escritura | La base de datos del navegador. |
| `promotion` | lectura/escritura | El id de la promoción que se edita. |
| `name` | lectura/escritura | El nombre de la promoción. |
| `discountType` | lectura/escritura | El tipo de beneficio. |
| `discountValue` | lectura/escritura | El valor del beneficio. |
| `audienceType` | lectura/escritura | El tipo de audiencia. |
| `audienceId` | lectura/escritura | El id de la audiencia elegida. |
| `validFrom` | lectura/escritura | La fecha desde la que vale. |
| `validTo` | lectura/escritura | La fecha hasta la que vale. |
| `maxUses` | lectura/escritura | Los usos máximos. |
| `minAmount` | lectura/escritura | El consumo mínimo. |
| `onePerCustomer` | lectura/escritura | Un uso por cliente. |
| `currency` | lectura/escritura | La moneda de los importes. |
| `groups` | lectura/escritura | Los grupos (la semilla). |
| `segments` | lectura/escritura | Los segmentos (la semilla). |
| `step` | lectura/escritura | El paso que está a la vista (1, 2 o 3). |
| `draft` | solo lectura | El borrador que hay en el formulario. |
| `summary` | solo lectura | El resumen que se ve al lado (`{ id, name, benefit, audience, specs, steps, stepsDone, canSave }`). |
| `canSave` | solo lectura | Si la promoción se puede guardar. |
| `saved` | solo lectura | Si la promoción está guardada. |

### Slots

| Slot | Contenido |
| --- | --- |
| — | El componente no tiene slots (los datos los pone la base de datos o las propiedades). |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-promotion-load` | `{ promotions, id }` | Los datos se cargaron (cuántas promociones hay en la base). |
| `iswc-promotion-step` | `{ from, to, step }` | Cambió el paso del asistente. |
| `iswc-promotion-change` | `{ id, step, field }` | Cambió un dato de la promoción. |
| `iswc-promotion-save` | `{ id, name, discountType, discountValue, audienceType, audienceId, validFrom, validTo, maxUses, minAmount, onePerCustomer }` | La promoción se guardó. |
| `iswc-promotion-invalid` | `{ reason, step }` | No se pudo guardar (falta el beneficio o la audiencia). |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `goToStep(step)` | Va al paso 1, 2 o 3. |
| `nextStep()` | Pasa al paso siguiente (solo si el paso actual está listo). |
| `previousStep()` | Pasa al paso anterior. |
| `save()` | Guarda la promoción en la base de datos (devuelve `false` si falta algo). |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La caja del asistente. |
| `header` | La cabecera (el indicador de pasos y la línea del paso). |
| `stepper` | El indicador de pasos (`<iswc-stepper>`). |
| `step-status` | La línea que dice el paso que está a la vista. |
| `body` | El cuerpo (los pasos y el resumen). |
| `steps` | La columna de los pasos. |
| `panel` | El panel de un paso. |
| `panel-title` | El título del panel. |
| `field` | Un campo del paso. |
| `label` | La etiqueta de un campo. |
| `input` | El campo de entrada. |
| `options` | El grupo de los tipos de beneficio. |
| `option` | Un tipo de beneficio. |
| `audience` | El selector de audiencia (`<iswc-segment-picker>`). |
| `summary` | La caja del resumen lateral. |
| `summary-title` | El título del resumen. |
| `summary-list` | La lista de datos del resumen. |
| `summary-key` | La clave de una fila del resumen. |
| `summary-value` | El valor de una fila del resumen. |
| `steps-list` | La lista de los tres pasos (con su estado). |
| `step-item` | Un paso de la lista. |
| `actions` | La fila de los botones. |
| `action` | Un botón (anterior, siguiente, guardar). |
| `status` | La línea del estado (la promoción guardada). |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Está leyendo la base de datos del navegador. |
| `saved` | La promoción está guardada. |
| `invalid` | El último intento de guardado no valía. |
| `complete` | Los tres pasos están listos. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-promotion-bg` | `--iswc-bg` | El fondo de la caja y de los campos. |
| `--iswc-promotion-surface` | `--iswc-bg-elev` | El fondo de los paneles y del resumen. |
| `--iswc-promotion-text` | `--iswc-text` | El texto. |
| `--iswc-promotion-muted` | `--iswc-text-soft` | El texto de las etiquetas y de los avisos. |
| `--iswc-promotion-border` | `--iswc-border` | El borde de la caja, de los paneles y de los campos. |
| `--iswc-promotion-radius` | `--iswc-radius-sm` | El radio de la caja, de los paneles y de los campos. |
| `--iswc-promotion-accent` | `--iswc-accent` | El color de acento (el foco y el botón de guardar). |

### Integración con formularios

La pieza no es un control de formulario: entrega la promoción con el evento `iswc-promotion-save` (con todos los datos) y la deja guardada en la base de datos del navegador.

## Comportamiento

1. **Los tres pasos**: beneficio (el nombre, el tipo de descuento y su valor), audiencia (a quién aplica) y especificaciones (la vigencia, los usos y las restricciones). El indicador de pasos es `<iswc-stepper>` del catálogo.
2. **El resumen lateral** se actualiza con cada cambio: el beneficio, la audiencia, la vigencia, los usos y el consumo mínimo, y debajo los tres pasos con su estado (listo o pendiente).
3. **Avanzar**: el botón «Siguiente» está deshabilitado mientras el paso actual no esté listo (con el nombre y el valor, con la audiencia elegida, con la vigencia bien puesta).
4. **La audiencia** es `<iswc-segment-picker>`: un grupo, un segmento o la audiencia que no incluye a nadie. La pieza no reimplementa la elección.
5. **Los importes** son `<iswc-money-input>`: el monto del beneficio (cuando el tipo es «monto») y el consumo mínimo. La pieza no reimplementa el campo.
6. **Guardar**: la promoción se escribe en la tabla `promocion` de la base de datos del navegador (con su nombre, el beneficio, la audiencia, la vigencia, los usos y las restricciones) y se avisa con `iswc-promotion-save`.
7. **Sin guardar**: si falta el nombre, el valor del beneficio o la audiencia, el botón «Guardar» no está disponible; si se llama a `save()`, la pieza avisa con `iswc-promotion-invalid` y deja a la vista el paso que falta.
8. **Editar**: con `promotion` (el id) la pieza lee esa promoción de la base de datos y la pone en el formulario al arrancar.

## Dependencias y componentes relacionados

- `<iswc-stepper>` — el indicador de pasos del catálogo (aquí no se reimplementa).
- `<iswc-segment-picker>` — el selector de audiencia del catálogo (el paso de audiencia).
- `<iswc-money-input>` — el campo de importe del catálogo (el monto del beneficio y el consumo mínimo).
- `<iswc-discount-control>` — aplica una promoción a una cuenta.
- `<iswc-coupon-list>` — los cupones de una promoción.
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- El shadow delega el foco (`delegatesFocus`): el foco entra en el primer campo.
- Cada paso es una `section` con su título (`aria-labelledby`) y los paneles que no están a la vista están ocultos.
- Los tipos de beneficio son radios nativos dentro de un `fieldset` con su `legend`.
- La línea del paso y la del estado se anuncian con `role="status"` y `aria-live="polite"`.
- El paso que está a la vista se marca con `aria-current="step"` en el resumen.
- El resumen lateral dice el estado de cada paso con TEXTO («listo» / «pendiente»), no solo con color.
- Los botones se recorren con el teclado y se deshabilitan (no se esconden) cuando no toca.

## Ejemplo avanzado

```html
<iswc-promotion-builder id="asistente" base="iswc-demo-promociones"></iswc-promotion-builder>
<script>
  document.getElementById('asistente').addEventListener('iswc-promotion-save', (e) => {
    console.log('Promoción guardada', e.detail.id, e.detail.name, e.detail.discountValue);
  });
  document.getElementById('asistente').addEventListener('iswc-promotion-invalid', (e) => {
    console.log('Falta', e.detail.step, e.detail.reason);
  });
</script>
```

## Errores comunes

- Dejar `base` con el nombre de otra base que use otras tablas: el motor de DER del navegador no admite dos conexiones con tablas distintas en la misma base.
- Poner en `groups` o en `segments` un JSON que no es un array: la audiencia sale vacía.
- Escribir una fecha que no es `YYYY-MM-DD`: la vigencia no está lista y el paso 3 no avanza.
- Confundir «no inclusivo» con «sin elegir»: «no inclusivo» ES una audiencia elegida (la que no incluye a nadie).
- Cambiar el tipo de beneficio con un valor puesto: el valor del tipo anterior se guarda aparte y el del tipo nuevo es el que se ve.

## Reglas para LLM

- Los datos vienen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) o de las propiedades `groups` y `segments`; la base manda.
- Los eventos son `iswc-promotion-load`, `iswc-promotion-step`, `iswc-promotion-change`, `iswc-promotion-save` y `iswc-promotion-invalid`.
- La promoción se guarda en la tabla `promocion` (columnas: `nombre`, `tipo_descuento`, `valor`, `audiencia_tipo`, `audiencia_id`, `vigencia_desde`, `vigencia_hasta`, `max_usos`, `minimo_consumo`, `uno_por_cliente`).
- La pieza REUSA el catálogo: el indicador de pasos, la audiencia y los importes son componentes del kit, no HTML suelto.
- La pieza guarda (a diferencia del selector de audiencia, que solo lee).

## Fuentes

- [JavaScript](./promotion-builder.ts)
- [Reglas del asistente](./utils/promotion-builder.ts)
- [CSS](./promotion-builder.scss)
- [Preview](./promotion-builder.json)
