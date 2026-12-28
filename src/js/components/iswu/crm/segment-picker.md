---
tag: iswc-segment-picker
tags:
  - iswc-segment-picker
category: crm
status: public
source: ./segment-picker.ts
style: ./segment-picker.scss
preview: ./segment-picker.json
---
# `<iswc-segment-picker>`

## Propósito

Elige la audiencia de una promoción: un grupo de clientes, un segmento (con su criterio a la vista) o nadie.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcFormControl`): estados, foco, validez y eventos tipados.

## Cuándo usarlo

- Cuando hay que elegir a quién aplica una promoción: un grupo, un segmento o a nadie.
- Cuando el criterio de la audiencia tiene que estar a la vista (el del segmento elegido, la descripción del grupo).
- Cuando la audiencia se guarda en el `FormData` de la página (el control entrega el id de la audiencia elegida).
- Cuando los grupos y los segmentos viven en la MISMA base de datos del resto de la app (motor de DER del navegador).

## Cuándo no usarlo

- Para la ficha de un cliente: usa `<iswc-customer-profile>`.
- Para el asistente que crea la promoción: usa `<iswc-promotion-builder>` (este componente es su paso de audiencia).
- Para la lista de cupones: usa `<iswc-coupon-list>`.
- Para buscar y elegir una entidad cualquiera (un producto, un proveedor): usa `<iswc-btn-ref>`.

## Importación

```js
import './segment-picker.js';
```

## Ejemplo mínimo

```html
<iswc-segment-picker criterion="segmento" base="iswc-demo-segmentos"></iswc-segment-picker>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | La base de datos del navegador de la que se leen los grupos y los segmentos. Vacío = solo las propiedades. Por defecto `iswc-segment-picker`. |
| `criterion` | string | El tipo de audiencia: `grupo`, `segmento` o `no-inclusivo`. Por defecto `grupo`. |
| `value` | string | El id del grupo o del segmento elegido (el valor que entrega al formulario). |
| `search` | string | El texto que filtra la lista. |
| `groups` | json | Los grupos (la semilla cuando la base de datos está vacía): `[{"id":"G-1","name":"…","description":"…","clients":120}]`. |
| `segments` | json | Los segmentos (la semilla cuando la base de datos está vacía): `[{"id":"S-1","name":"…","criterion":"…"}]`. |
| `name` | string | El nombre del control en el formulario (lo declara `IswcFormControl`). |
| `disabled` | bool | Deshabilita el control (lo declara `IswcFormControl`). |
| `required` | bool | Obliga a elegir audiencia (lo declara `IswcFormControl`). |
| `readonly` | bool | Deja ver la audiencia sin poder cambiarla (lo declara `IswcFormControl`). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `base` | lectura/escritura | La base de datos del navegador. |
| `criterion` | lectura/escritura | El tipo de audiencia. |
| `value` | lectura/escritura | El id de la audiencia elegida. |
| `search` | lectura/escritura | El texto del filtro. |
| `groups` | lectura/escritura | Los grupos (la semilla). |
| `segments` | lectura/escritura | Los segmentos (la semilla). |
| `selection` | solo lectura | La audiencia elegida (`{ type, id, name, criterion }` o `null`). |
| `criterionLabel` | solo lectura | El criterio que está a la vista, en palabras. |
| `groupCount` | solo lectura | Cuántos grupos hay. |
| `segmentCount` | solo lectura | Cuántos segmentos hay. |
| `visibleGroups` | solo lectura | Los grupos que deja el filtro. |
| `visibleSegments` | solo lectura | Los segmentos que deja el filtro. |

### Slots

| Slot | Contenido |
| --- | --- |
| — | El componente no tiene slots (los datos los pone la base de datos o las propiedades). |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-segment-load` | `{ groups, segments, criterion }` | Los datos se cargaron. |
| `iswc-segment-change` | `{ type, id, name, criterion }` | Cambió la audiencia (el criterio o la elección). |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `select(id)` | Elige la audiencia con ese id y avisa. |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La caja del selector. |
| `criteria` | El grupo de los tres criterios. |
| `legend` | El título del grupo de criterios. |
| `criterion-option` | Un criterio (grupo, segmento o no inclusivo). |
| `criterion-input` | El botón de radio del criterio. |
| `criterion-name` | El nombre del criterio. |
| `criterion` | La línea del criterio que está a la vista. |
| `selection` | La línea de la audiencia elegida. |
| `options` | La caja de la lista. |
| `search` | El campo del filtro. |
| `search-label` | La etiqueta del filtro. |
| `list` | La lista de las opciones. |
| `option` | Una opción de la lista. |
| `option-input` | El botón de radio de la opción. |
| `option-name` | El nombre de la opción. |
| `option-detail` | El detalle de la opción (cuántos clientes tiene el grupo). |
| `option-criterion` | El criterio de la opción (el del segmento, la descripción del grupo). |
| `empty` | El aviso de que no hay opciones. |
| `note` | El aviso de que la audiencia no incluye a nadie. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Está leyendo la base de datos del navegador. |
| `empty` | No hay grupos ni segmentos. |
| `selected` | Hay una audiencia elegida. |
| `no-inclusivo` | La audiencia no incluye a nadie. |
| `user-invalid` | El usuario interactuó y la audiencia no es válida (lo pone `IswcFormControl`). |
| `user-valid` | El usuario interactuó y la audiencia es válida (lo pone `IswcFormControl`). |
| `required` | La audiencia es obligatoria (lo pone `IswcFormControl`). |
| `optional` | La audiencia no es obligatoria (lo pone `IswcFormControl`). |
| `disabled` | El control está deshabilitado (lo pone `IswcFormControl`). |
| `readonly` | El control es de solo lectura (lo pone `IswcFormControl`). |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-segment-bg` | `--iswc-bg` | El fondo de la caja. |
| `--iswc-segment-surface` | `--iswc-bg-elev` | El fondo de las opciones. |
| `--iswc-segment-text` | `--iswc-text` | El texto. |
| `--iswc-segment-muted` | `--iswc-text-soft` | El texto de las etiquetas y de los avisos. |
| `--iswc-segment-border` | `--iswc-border` | El borde de la caja y de las opciones. |
| `--iswc-segment-radius` | `--iswc-radius-sm` | El radio de la caja y de las opciones. |
| `--iswc-segment-accent` | `--iswc-accent` | El color de acento (el foco y el borde de la opción elegida). |

### Integración con formularios

Es un control de formulario (`IswcFormControl`): con `name` entrega al `FormData` el id de la audiencia elegida (o `no-inclusivo` cuando la audiencia no incluye a nadie). Con `required` no deja enviar el formulario sin audiencia. `reset` devuelve la pieza a la audiencia del primer pintado.

## Comportamiento

1. **Los tres criterios**: grupo de clientes, segmento y no inclusivo. Se elige con el ratón o con el teclado (los botones de radio de un grupo se recorren con las flechas).
2. **El criterio a la vista**: debajo de los criterios sale siempre la línea «Criterio: …» y, cuando hay audiencia elegida, su criterio (el del segmento, la descripción del grupo). La línea se anuncia (`role="status"`).
3. **La lista** depende del criterio: con «grupo» salen los grupos (con cuántos clientes tiene cada uno); con «segmento» salen los segmentos (con su criterio); con «no inclusivo» NO sale lista (la audiencia no incluye a nadie y se dice).
4. **El filtro**: el campo de búsqueda deja filtrar por nombre (y por descripción o criterio).
5. **Elegir** una opción deja el `value` en el id de esa opción y suelta `iswc-segment-change` con el tipo, el id, el nombre y el criterio.
6. **Cambiar de criterio** vacía la elección y el filtro, y avisa igual.
7. **La base de datos manda**: si la base tiene grupos o segmentos, la pieza se pinta con ellos (y las propiedades ya no la cambian). Sin base de datos (o con `base` vacío), se pinta lo que llega en las propiedades.
8. **Los estados**: la pieza avisa con `iswc-segment-load` cuando los datos están (con cuántos grupos y cuántos segmentos hay).

## Dependencias y componentes relacionados

- `<iswc-customer-profile>` — la ficha del cliente (la persona que entra en un grupo o en un segmento).
- `<iswc-promotion-builder>` — el asistente que usa este selector en su paso de audiencia.
- `<iswc-radio-group>` — el grupo de radios genérico (este componente usa radios nativos dentro de su shadow).
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- El shadow delega el foco (`delegatesFocus`): el foco entra en el primer criterio.
- Los tres criterios son un `fieldset` con su `legend` y radios nativos: el lector de pantalla oye el grupo y se recorren con las flechas.
- La lista de opciones son radios nativos (una audiencia, una elección) dentro de una `ul` con `li`.
- El campo del filtro tiene su `label` (visible) y su `for`.
- La línea del criterio y la de la audiencia se anuncian con `role="status"` y `aria-live="polite"`.
- La audiencia «no inclusivo» se dice con TEXTO, no solo con color.
- El foco no se pierde al elegir: la pieza repinta el shadow y devuelve el foco al control que lo tenía.

## Ejemplo avanzado

```html
<form id="promo">
  <iswc-segment-picker id="audiencia" name="audiencia" required base="iswc-demo-segmentos"></iswc-segment-picker>
  <button type="submit">Guardar la promoción</button>
</form>
<script>
  document.getElementById('audiencia').addEventListener('iswc-segment-change', (e) => {
    console.log('Audiencia', e.detail.type, e.detail.name, e.detail.criterion);
  });
  document.getElementById('promo').addEventListener('submit', (e) => {
    const datos = new FormData(e.target);
    console.log('Audiencia guardada', datos.get('audiencia'));
  });
</script>
```

## Errores comunes

- Poner en `groups` un JSON que no es un array: la pieza se queda sin grupos (y lo dice).
- Esperar un grupo que no está en la lista: la elección se queda vacía (`selection` es `null`).
- Dejar el mismo id en un grupo y en un segmento: cada lista usa su propia tabla, pero el `value` solo guarda un id (el del criterio que está a la vista).
- Confundir «no inclusivo» con «sin elegir»: «no inclusivo» ES una audiencia (la que no incluye a nadie) y se entrega al formulario como `no-inclusivo`.
- Dejar `base` con el nombre de otra base que use otras tablas: el motor de DER del navegador no admite dos conexiones con tablas distintas en la misma base.

## Reglas para LLM

- Los datos vienen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) o de las propiedades `groups` y `segments`; la base manda.
- Los tres criterios son `grupo`, `segmento` y `no-inclusivo`; fuera de esa lista, el criterio es `grupo`.
- Los eventos son `iswc-segment-load` y `iswc-segment-change`.
- La pieza entrega al formulario el id de la audiencia (o `no-inclusivo`).
- La pieza es de LECTURA: no escribe nada en la base de datos.

## Fuentes

- [JavaScript](./segment-picker.ts)
- [Reglas del selector](./utils/segment-picker.ts)
- [CSS](./segment-picker.scss)
- [Preview](./segment-picker.json)
