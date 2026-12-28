---
tag: iswc-coupon-list
tags:
  - iswc-coupon-list
category: crm
status: public
source: ./coupon-list.ts
style: ./coupon-list.scss
preview: ./coupon-list.json
---
# `<iswc-coupon-list>`

## Propósito

La lista de cupones: la vigencia, el estado, los usos y el historial de canje de cada uno.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- La pantalla de fidelización: los cupones que hay, con lo que les queda de vigencia y cuánto se han canjeado.
- Cuando hay que saber si un cupón sigue vivo (vencido, agotado, pausado o activo) sin abrirlo.
- Cuando los cupones y sus canjes viven en la base de datos del navegador (motor de DER) y no en las propiedades.
- Cuando se quiere avisar a quien usa el componente de que se picó un cupón (para editarlo o para canjearlo).

## Cuándo no usarlo

- Para crear una promoción (la pieza que la diseña): usa `<iswc-promotion-builder>`.
- Para el descuento de una línea de la cuenta: usa `<iswc-discount-control>`.
- Para ver la ficha de un cliente con sus canjes: usa `<iswc-customer-profile>`.
- Para un listado tabular genérico con exportación: usa `<iswc-data-grid>` (la LIB de datos).

## Importación

```js
import './coupon-list.js';
```

## Ejemplo mínimo

```html
<iswc-coupon-list base="iswc-demo-crm" currency="COP" decimals="0"></iswc-coupon-list>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | La base de datos del navegador de la que se leen los cupones y los canjes. Vacío = solo las propiedades. Por defecto `iswc-coupon-list`. |
| `coupons` | JSON | Los cupones (la semilla cuando la base está vacía): `id`, `codigo`, `nombre`, `tipoDescuento`, `valor`, `vigenciaDesde`, `vigenciaHasta`, `maxUsos`, `usos`, `estado` y `clienteId`. |
| `redemptions` | JSON | Los canjes (la semilla cuando la base está vacía): `id`, `cupon`, `clienteId`, `fecha`, `valor` y `estado`. |
| `estado` | string | El estado que se ve (vacío = todos). |
| `busqueda` | string | Lo que se busca en el código o en el nombre (vacío = todos). |
| `currency` | string | La moneda (código ISO 4217). Por defecto `USD`. |
| `decimals` | number | Los decimales de los importes (0-6). Por defecto `2`. |
| `selectable` | boolean | Si los cupones se pueden picar. Por defecto, sí. |
| `filters` | boolean | Si se ve la barra de filtros. Por defecto, sí. |
| `historial` | boolean | Si se ve el historial de canje de cada cupón. Por defecto, sí. |
| `hoy` | string | El día de referencia del estado (`YYYY-MM-DD`; vacío = hoy). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `coupons` | lectura/escritura | Los cupones (la semilla cuando la base está vacía). |
| `redemptions` | lectura/escritura | Los canjes (la semilla cuando la base está vacía). |
| `base` | lectura/escritura | La base de datos del navegador. |
| `filtroEstado` | lectura/escritura | El estado que se ve (el atributo es `estado`). |
| `busqueda` | lectura/escritura | Lo que se busca en el código o en el nombre. |
| `currency` | lectura/escritura | La moneda. |
| `decimals` | lectura/escritura | Los decimales de los importes. |
| `selectable` | lectura/escritura | Si los cupones se pueden picar. |
| `filters` | lectura/escritura | Si se ve la barra de filtros. |
| `historial` | lectura/escritura | Si se ve el historial de canje. |
| `hoy` | lectura/escritura | El día de referencia del estado. |
| `cupones` | solo lectura | Los cupones que se ven (con los filtros aplicados). |
| `todos` | solo lectura | Todos los cupones (sin filtros). |
| `filtros` | solo lectura | Los filtros que hay puestos. |
| `estados` | solo lectura | Los estados que hay en la lista. |
| `vacio` | solo lectura | Si no hay ningún cupón que ver. |
| `totalCanjes` | solo lectura | Los canjes de los cupones que se ven. |

### Slots

| Slot | Contenido |
| --- | --- |
| `empty` | Lo que se pinta cuando no hay cupones que ver. |
| `filters` | Lo que se pinta en vez de la barra de filtros (los filtros de la app). |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-coupon-list-load` | `{ total, visibles, canjes }` | Se cargaron los cupones (de la base de datos o de las propiedades). |
| `iswc-coupon-list-filter` | `{ estado, busqueda, visibles }` | Se aplicaron los filtros (el estado y la búsqueda). |
| `iswc-coupon-select` | `{ id, codigo, estado, usos, maxUsos }` | Se seleccionó un cupón de la lista. |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `reload()` | Vuelve a leer los cupones de la base de datos. |
| `limpiar()` | Quita los filtros (el estado y la búsqueda). |
| `seleccionar(id)` | Pica un cupón de la lista (avisa con `iswc-coupon-select`). |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La pieza (todo). |
| `cabecera` | La cabecera (el título y el resumen). |
| `titulo` | El título de la lista. |
| `resumen` | El resumen (cuántos cupones hay y cuántos se ven). |
| `filtros` | La barra de filtros. |
| `filtro` | Un filtro (la etiqueta y su control). |
| `filtro-etiqueta` | La etiqueta del filtro. |
| `filtro-control` | El control del filtro (la lista o el buscador). |
| `limpiar` | El botón de limpiar los filtros. |
| `lista` | La lista de cupones. |
| `cupon` | Un cupón de la lista. |
| `cupon-cabecera` | La cabecera del cupón (el código, el nombre y el estado). |
| `codigo` | El código del cupón (cuando no se puede picar). |
| `codigo-boton` | El botón del código (el cupón se puede picar). |
| `nombre` | El nombre del cupón. |
| `pastilla` | La pastilla del estado. |
| `datos` | Los datos del cupón (la vigencia, los usos y el beneficio). |
| `dato` | Un dato (su etiqueta y su valor). |
| `dato-etiqueta` | La etiqueta del dato. |
| `dato-valor` | El valor del dato. |
| `vigencia` | El valor de la vigencia. |
| `usos` | El valor de los usos. |
| `beneficio` | El valor del beneficio. |
| `canjes` | El historial de canje (el desplegable). |
| `canjes-titulo` | El resumen del historial (la línea que se abre). |
| `canje-lista` | La lista de canjes. |
| `canje` | Un canje del historial. |
| `canje-fecha` | La fecha del canje. |
| `canje-cliente` | El cliente del canje. |
| `canje-valor` | El valor del canje. |
| `canje-estado` | El estado del canje. |
| `vacio` | El aviso de que no hay cupones que ver. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Se está leyendo la base de datos del navegador. |
| `empty` | No hay ningún cupón que ver. |
| `filtered` | Hay filtros puestos (el estado o la búsqueda). |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-coupon-list-bg` | `--iswc-bg` | El fondo de la pieza. |
| `--iswc-coupon-list-surface` | `--iswc-bg-elev` | El fondo de la barra de filtros y de los cupones. |
| `--iswc-coupon-list-text` | `--iswc-text` | El texto. |
| `--iswc-coupon-list-muted` | `--iswc-text-soft` | El texto secundario (las etiquetas). |
| `--iswc-coupon-list-border` | `--iswc-border` | Los bordes de la pieza, de los cupones y de la pastilla del estado. |
| `--iswc-coupon-list-radius` | `--iswc-radius-sm` | El radio de la pieza y de los controles. |
| `--iswc-coupon-list-accent` | `--iswc-accent` | El anillo de foco y el código. |
| `--iswc-coupon-list-danger` | `--iswc-danger-text` | El texto del estado vencido, agotado o cancelado. |
| `--iswc-coupon-list-ok` | `--iswc-color-success` | El texto del estado activo. |

## Comportamiento

1. **La base de datos manda**: si la base del navegador tiene cupones, se ven esos; si no, se ven los de la propiedad `coupons`.
2. **El estado se calcula**: el que declara la fila manda cuando es `pausado` o `cancelado`; si no, se deduce de la vigencia y de los usos (`vencido`, `agotado`, `programado` o `activo`).
3. **La vigencia va por día**: un cupón que termina el `2026-12-31` sigue siendo válido ese día (aún no ha vencido).
4. **Los usos**: salen de la columna `usos`; si el cupón no declara ninguno, se cuentan los canjes que cuentan (los anulados no).
5. **Sin límite de usos**: `maxUsos = 0` significa que no hay límite (no sale agotado nunca).
6. **El historial es de ese cupón**: los canjes lo nombran por su código o por su id; van del más reciente al más viejo.
7. **El filtro de estado no distingue mayúsculas**: el filtro `activo` encuentra `Activo`.
8. **La búsqueda mira en el código y en el nombre** (contiene, no distingue mayúsculas).
9. **La lista va por código** (de la A a la Z); los cupones sin código se quedan al final.
10. **El código se pica**: avisa con `iswc-coupon-select` (para editar el cupón o para canjearlo).
11. La lectura de la base de datos es asíncrona: hasta que llega, el componente avisa con el estado `loading` y la lista va con `aria-busy`.

## Dependencias y componentes relacionados

- `<iswc-promotion-builder>` — el asistente de creación de una promoción (la que genera los cupones).
- `<iswc-customer-profile>` — la ficha del cliente con sus canjes.
- `<iswc-discount-control>` — el descuento de una línea de la cuenta.
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- La lista es una lista de cupones (`ul`/`li`): el lector de pantalla anuncia cuántas hay.
- El estado de cada cupón va en la pastilla y en el atributo `data-estado` (se puede mirar con CSS).
- El historial de canje es un `details`/`summary` nativo: se abre y se cierra con el teclado (Enter y Espacio) y el foco se queda en el resumen.
- El código es un botón nativo cuando la lista es seleccionable: el cupón se abre con `Enter` y con `Space` (y el shadow delega el foco).
- Los filtros son controles nativos con su etiqueta (`Estado`, `Codigo o nombre`): se recorren con el tabulador.
- El buscador devuelve el foco después de repintar (el filtro se aplica en cada pulsación).
- El botón de limpiar filtros se deshabilita cuando no hay ningún filtro puesto (así se sabe que no hace falta).
- El resumen y el aviso de lista vacía van con `role="status"`: se anuncian sin sacar el foco.

## Ejemplo avanzado

```html
<iswc-coupon-list
  id="cupones"
  base="iswc-demo-crm"
  currency="COP"
  decimals="0"
  hoy="2026-12-13"
></iswc-coupon-list>
<script>
  const cupones = document.getElementById('cupones');
  cupones.addEventListener('iswc-coupon-list-filter', (e) => {
    console.log('Filtros', e.detail.estado, e.detail.busqueda, e.detail.visibles);
  });
  cupones.addEventListener('iswc-coupon-select', (e) => {
    console.log('Se seleccionó', e.detail.codigo, e.detail.estado, e.detail.usos);
  });
</script>
```

## Errores comunes

- Esperar que el componente guarde los cupones: es una vista; el que guarda es el consumidor.
- Poner la vigencia con la hora (`2026-12-31 23:59`): la comparación va por día (`2026-12-31`).
- Esperar que el cupón salga `agotado` con `maxUsos = 0`: el cero significa que no hay límite.
- Poner el canje con el id del cupón cuando el cupón no tiene id: el historial no lo encuentra (el canje lo nombra por su código).
- Filtrar por un estado que no hay: el filtro de estado solo ofrece los estados que hay en la lista.

## Reglas para LLM

- Los cupones salen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado): las entidades son `cupon` (id, codigo, nombre, tipo_descuento, valor, vigencia_desde, vigencia_hasta, max_usos, usos, estado, cliente_id) y `canje` (id, clienteId, cupon, fecha, valor, estado).
- Las entidades viven en `utils/cupones.ts`: las usa también la ficha del cliente (`<iswc-customer-profile>`), así que NO se copian.
- En la base los campos van con guion bajo (`vigencia_desde`); en las propiedades, en camelCase (`vigenciaDesde`).
- La base manda SOLO si tiene cupones; si está vacía, se ven los de la propiedad `coupons`.
- El componente NO escribe: solo avisa (`iswc-coupon-list-filter` y `iswc-coupon-select`).
- El filtro por estado es la propiedad `filtroEstado` (atributo `estado`): el `estado` es un método de la base (`this.estado(...)`), así que la propiedad se llama `filtroEstado`.
- El estado que se ve es el CALCULADO (no el que declara la fila): el que declara la fila solo manda cuando es `pausado` o `cancelado`.
- El buscador repinta la lista en cada pulsación: el componente devuelve el foco al buscador después de pintar.

## Fuentes

- [JavaScript](./coupon-list.ts)
- [Reglas de los cupones](./utils/coupon-list.ts)
- [Entidades de los cupones](./utils/cupones.ts)
- [CSS](./coupon-list.scss)
- [Preview](./coupon-list.json)
