---
tag: iswc-btn-ref
tags:
  - iswc-btn-ref
category: forms
status: public
source: ./btn-ref.ts
style: ./btn-ref.scss
preview: ./btn-ref.json
---
# `<iswc-btn-ref>`

## Propósito

Campo de referencia con modo `picker`: busca por texto en una entidad DER del navegador, muestra los resultados, elige uno y emite `iswc-btn-ref-pick`; con `allow-create` ofrece además el alta rápida.

Este módulo registra `<iswc-btn-ref>`.

## Cuándo usarlo

Cuando un formulario necesita elegir un registro existente (cliente, proveedor, mesa, producto) y ofrecer darlo de alta sin salir del campo.

## Cuándo no usarlo

- Para elegir de una lista corta y fija: usa `iswc-select` o `iswc-combobox`.
- Para un texto libre sin referencia: usa `iswc-input`.
- Ya no depende del CRUD: no busques `iswc-catalogo-gen` ni un `controller` para usarlo.

## Importación

```js
import './btn-ref.js';
```

## Ejemplo mínimo

```html
<iswc-btn-ref label="Cliente" entity="clientes" pk="id" columns="nombre" allow-create></iswc-btn-ref>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `label` | string | Etiqueta del campo (la de `IswcFormChrome`). |
| `hint` | string | Ayuda bajo el campo. |
| `error` | boolean | Estado de error. |
| `error-text` | string | Mensaje de error; reemplaza la ayuda mientras dura. |
| `name` | string | Nombre del control en el formulario. |
| `value` | string | Clave del registro elegido (lo que entra en `FormData`). |
| `placeholder` | string | Texto del input cuando no hay valor. |
| `required` | boolean | Campo obligatorio. |
| `readonly` | boolean | No abre el picker. |
| `disabled` | boolean | Campo deshabilitado. |
| `entity` | string | Plural de la entidad DER que se consulta. |
| `base` | string | Namespace del motor DER (por defecto `iswc-btn-ref`). |
| `pk` | string | Columna de la clave primaria (por defecto la `pk` del esquema o `id`). |
| `columns` | string | Columnas de la etiqueta, separadas por comas. |
| `search` | string | Columnas donde se busca, separadas por comas (por defecto, las de texto). |
| `create-column` | string | Columna donde se da de alta (por defecto, la primera de búsqueda). |
| `allow-create` | boolean | Ofrece el alta rápida. |
| `open` | boolean | El picker está abierto. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `value` | lectura/escritura | Clave del registro elegido. |
| `open` | lectura/escritura | Abre o cierra el picker. |
| `allowCreate` | lectura/escritura | Refleja `allow-create`. |
| `esquema` | lectura/escritura | Entidad DER (`{ plural, schema: { columns } }`): con ella el componente crea el motor. |
| `motor` | lectura/escritura | Motor DER de navegador ya abierto: tiene prioridad sobre `esquema`. |
| `onSelectedRecord` | lectura/escritura | Callback heredado: se llama al elegir. |
| `onChange` | lectura/escritura | Callback heredado: se llama al cambiar el valor. |
| `onTypingEnd` | lectura/escritura | Callback heredado: se llama al terminar de escribir. |
| `handleInput` | lectura/escritura | Callback heredado: se llama en cada tecla. |

### Slots

El componente no tiene slots.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-invalid` | `{ message: string }` | no |
| `iswc-btn-ref-pick` | `{ value: string; label: string; record: Record<string, unknown> }` | no |
| `iswc-btn-ref-create` | `{ value: string; label: string; record: Record<string, unknown> }` | no |
| `iswc-selected-record` | `{ record: Record<string, unknown>; records: Record<string, unknown>[]; value: string; label: string }` | no |
| `iswc-change` | `{ value: string }` | no |
| `iswc-input` | `{ value: string }` | no |
| `iswc-typing-end` | `{ value: string }` | no |

<!-- /eventos -->

| Evento | Descripción |
| --- | --- |
| `iswc-btn-ref-pick` | Eligió un registro del picker (el que pide el plan). |
| `iswc-btn-ref-create` | El registro elegido se creó con el alta rápida. |
| `iswc-selected-record` | Evento heredado del componente anterior: la fila elegida. |
| `iswc-change` | Cambió el valor elegido (la clave del registro). |
| `iswc-input` | Se escribió en el campo (el texto buscado, no la clave). |
| `iswc-typing-end` | Terminó de escribir (el texto buscado). |

<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-btn-ref');
el.addEventListener('iswc-btn-ref-pick', (e) => {
  console.log('elegido', e.detail.value, e.detail.label);
});
```

</details>

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `focus()` | Pone el foco en el campo. |
| `openPicker()` | Abre el picker y busca. |
| `close()` | Cierra el picker. |
| `checkValidity()` | Método heredado de `IswcFormChrome`. |
| `reportValidity()` | Método heredado de `IswcFormChrome`. |
| `setCustomValidity()` | Método heredado de `IswcFormChrome`. |

### CSS parts

| Part | Uso |
| --- | --- |
| `form-control` | El bloque completo (label + campo + avisos). |
| `label` | La etiqueta del campo. |
| `base` | La caja del input con el botón. |
| `input` | El input de búsqueda. |
| `trigger` | El botón que abre el picker. |
| `hint` | La ayuda. |
| `error-text` | El mensaje de error. |
| `dialog` | La capa del picker. |
| `listbox` | La lista de resultados. |
| `option` | Cada resultado. |
| `create` | La fila del alta rápida. |

### Custom states

| Estado | Uso |
| --- | --- |
| `:state(open)` | El picker está abierto. |
| `:state(disabled)` | El campo está deshabilitado. |

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-btn-ref-border-radius` | Radio de la caja del campo. |
| `--iswc-btn-ref-border` | Borde de la caja del campo. |
| `--iswc-btn-ref-bg` | Fondo de la caja del campo. |
| `--iswc-btn-ref-text` | Color del texto del campo. |
| `--iswc-btn-ref-focus` | Color del foco. |
| `--iswc-radius-sm` | Radio de las filas. |
| `--iswc-control-border` | Borde de control del kit. |
| `--iswc-control-bg` | Fondo de control del kit. |
| `--iswc-control-text` | Texto de control del kit. |
| `--iswc-focus` | Foco del kit. |
| `--iswc-color-brand` | Marca del kit. |
| `--iswc-sans` | Fuente del kit. |
| `--iswc-text` | Texto del kit. |
| `--iswc-text-soft` | Texto suave del kit. |
| `--iswc-text-dim` | Texto atenuado del kit. |
| `--iswc-control-bg-hover` | Fondo de control en hover. |
| `--iswc-bg-elev` | Fondo elevado (la lista). |
| `--iswc-border` | Borde del kit. |
| `--iswc-radius` | Radio del kit. |
| `--iswc-shadow` | Sombra de la lista. |
| `--iswc-accent-bg` | Fondo del elemento activo. |
| `--iswc-brand-text` | Texto de marca. |
| `--iswc-color-danger` | Color de error. |
| `--iswc-danger-text` | Texto de error. |
| `--iswc-color-danger-strong` | Error intenso. |

### Integración con formularios

Participa mediante ElementInternals/helpers form-associated: respeta `name`, `value`, `disabled`, `required`, `readonly`, `reset` y la validación. Lo que entra en `FormData` es la clave del registro elegido.

## Comportamiento

- El campo abre el picker al enfocarlo o al pulsar el botón; busca en la entidad DER del navegador (IndexedDB, con `localStorage` como respaldo).
- La búsqueda espera 180 ms desde la última tecla y consulta las columnas de `search` (o las de texto del esquema) con `contains`.
- Al elegir un resultado, el campo guarda la clave en `value`, pinta la etiqueta y emite `iswc-btn-ref-pick` (y `iswc-selected-record`, `iswc-change`).
- Con `allow-create`, si no hay una fila igual a lo tecleado, la lista ofrece «Crear «texto»»: crea la fila con el motor DER y la elige (además emite `iswc-btn-ref-create`).
- Escribir NO cambia el valor: el texto tecleado es la búsqueda, `value` es siempre la clave elegida.
- Sin `esquema` ni `motor` el componente no tiene fuente de datos: lo dice en la lista y no elige nada.

## Dependencias y componentes relacionados

- [`./btn-ref.ts`](./btn-ref.ts) — el módulo.
- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)
- Motor de datos: DER de navegador (`@der/navegador`, CDN pineado por SHA).

Tags del módulo: `<iswc-btn-ref>`.

## Accesibilidad

El input es un `combobox` (`role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls` y `aria-activedescendant`); la lista es un `listbox` con `role="option"`. Con el teclado: `ArrowDown`/`ArrowUp` mueven la opción activa, `Home`/`End` van al primer y al último resultado, `Enter` elige (o crea, si la fila activa es el alta rápida) y `Escape` cierra. El foco vuelve al campo al cerrar y la lista se anuncia por `aria-activedescendant`.

## Ejemplo avanzado

```html
<iswc-btn-ref
  label="Proveedor"
  entity="proveedores"
  base="administralo-eats"
  pk="id"
  columns="razon_social"
  search="razon_social,nit"
  create-column="razon_social"
  allow-create
></iswc-btn-ref>
```

```js
const campo = document.querySelector('iswc-btn-ref');
campo.esquema = {
  plural: 'proveedores',
  singular: 'proveedor',
  schema: { columns: { id: { type: 'string', pk: true }, razon_social: { type: 'string' }, nit: { type: 'string' } } },
};
campo.addEventListener('iswc-btn-ref-pick', (e) => console.log(e.detail.value, e.detail.label));
```

## Errores comunes

- Usar el tag sin importar el módulo primero.
- Olvidar `entity` (o `esquema.plural`): el componente no sabe qué entidad buscar.
- Poner el esquema en un atributo: `esquema` es una propiedad (un objeto, no texto).
- Esperar que `value` sea el texto tecleado: `value` es la clave del registro elegido.
- Confundir `iswc-input` (el texto buscado) con `iswc-change` (la clave elegida).

## Reglas para LLM

- El campo NO depende del CRUD: la fuente de datos es el motor DER de navegador (`motor` o `esquema`).
- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"`.
- Leer callers/shared antes de cambiar; corregir raíz común.
- No modificar API basándose solo en preview.

## Fuentes

- [JavaScript](./btn-ref.ts)
- [CSS](./btn-ref.scss)
- [Preview](./btn-ref.json)
