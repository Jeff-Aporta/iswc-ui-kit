---
tag: iswc-fiscal-document-list
tags:
  - iswc-fiscal-document-list
category: fiscal
status: public
source: ./fiscal-document-list.ts
style: ./fiscal-document-list.scss
preview: ./fiscal-document-list.json
---
# `<iswc-fiscal-document-list>`

## Propósito

El historial de documentos fiscales: la lista de lo emitido, con el filtro por fecha, por tipo y por estado.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- La pantalla de historial de la facturación (el portal de documentos): lo emitido, con sus filtros.
- Cuando hay que buscar un documento por fecha, por tipo o por estado sin recorrer la lista entera.
- Cuando los documentos viven en la base de datos del navegador (motor de DER) y no en las propiedades.
- Cuando se quiere avisar a quien usa el componente de que se picó un documento (para abrirlo o reimprimirlo).

## Cuándo no usarlo

- Para ver un documento suelto (el QR, el folio, el CUFE y los totales): usa `<iswc-fiscal-document-view>`.
- Para un listado tabular genérico con exportación: usa `<iswc-data-grid>` (la LIB de datos).
- Para una búsqueda rápida por folio (sin filtros): usa `<iswc-command-palette>`.
- Para el QR del documento: usa `<iswc-qrcode>`.

## Importación

```js
import './fiscal-document-list.js';
```

## Ejemplo mínimo

```html
<iswc-fiscal-document-list base="iswc-demo-fiscal" currency="COP" decimals="0"></iswc-fiscal-document-list>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | La base de datos del navegador de la que se leen los documentos. Vacío = solo la propiedad. Por defecto `iswc-fiscal-documents`. |
| `documents` | JSON | Los documentos (la semilla cuando la base está vacía): `id`, `folio`, `tipo`, `estado`, `cufe`, `emitidaEn` y `total`. |
| `desde` | string | La fecha desde la que se ve (`YYYY-MM-DD`; vacío = desde el principio). |
| `hasta` | string | La fecha hasta la que se ve (`YYYY-MM-DD`; vacío = hasta el final). |
| `tipo` | string | El tipo que se ve (vacío = todos). |
| `estado` | string | El estado que se ve (vacío = todos). |
| `currency` | string | La moneda (código ISO 4217). Por defecto `USD`. |
| `decimals` | number | Los decimales del importe (0-6). Por defecto `2`. |
| `selectable` | boolean | Si las filas se pueden picar. Por defecto, sí. |
| `filters` | boolean | Si se ve la barra de filtros. Por defecto, sí. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `documents` | lectura/escritura | Los documentos (la semilla cuando la base está vacía). |
| `base` | lectura/escritura | La base de datos del navegador. |
| `desde` | lectura/escritura | La fecha desde la que se ve. |
| `hasta` | lectura/escritura | La fecha hasta la que se ve. |
| `filtroTipo` | lectura/escritura | El tipo que se ve (el atributo es `tipo`). |
| `filtroEstado` | lectura/escritura | El estado que se ve (el atributo es `estado`). |
| `currency` | lectura/escritura | La moneda. |
| `decimals` | lectura/escritura | Los decimales del importe. |
| `selectable` | lectura/escritura | Si las filas se pueden picar. |
| `filters` | lectura/escritura | Si se ve la barra de filtros. |
| `documentos` | solo lectura | El historial que se ve (con los filtros aplicados). |
| `filas` | solo lectura | Todo el historial (sin filtros). |
| `filtros` | solo lectura | Los filtros que hay puestos. |
| `tipos` | solo lectura | Los tipos que hay en el historial. |
| `estados` | solo lectura | Los estados que hay en el historial. |
| `vacio` | solo lectura | Si no hay ningún documento que ver. |
| `totalMostrado` | solo lectura | La suma de los importes que se ven. |

### Slots

| Slot | Contenido |
| --- | --- |
| `empty` | Lo que se pinta cuando no hay documentos que ver. |
| `filters` | Lo que se pinta en vez de la barra de filtros (los filtros de la app). |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-fiscal-document-list-load` | `{ total, visibles }` | Se cargó el historial (de la base de datos o de la propiedad). |
| `iswc-fiscal-document-filter` | `{ desde, hasta, tipo, estado, visibles }` | Se aplicaron los filtros (la fecha, el tipo y el estado). |
| `iswc-fiscal-document-select` | `{ id, folio, tipo, estado, emitidaEn }` | Se seleccionó un documento del historial. |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `reload()` | Vuelve a leer el historial de la base de datos. |
| `limpiar()` | Quita los filtros (la fecha, el tipo y el estado). |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La pieza (todo). |
| `cabecera` | La cabecera (el título y el resumen). |
| `titulo` | El título del historial. |
| `resumen` | El resumen (cuántos documentos hay y cuántos se ven). |
| `filtros` | La barra de filtros. |
| `filtro` | Un filtro (la etiqueta y su control). |
| `filtro-etiqueta` | La etiqueta del filtro. |
| `filtro-control` | El control del filtro (la fecha o la lista). |
| `limpiar` | El botón de limpiar los filtros. |
| `lista` | La tabla del historial. |
| `fila` | Una fila del historial. |
| `folio` | La celda del folio. |
| `folio-boton` | El botón del folio (la fila se puede picar). |
| `tipo` | La celda del tipo. |
| `fecha` | La celda de la fecha de emisión. |
| `estado` | La celda del estado. |
| `total` | La celda del importe. |
| `pie` | La fila del pie (la suma). |
| `pie-total` | La suma de los importes que se ven. |
| `vacio` | El aviso de que no hay documentos que ver. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Se está leyendo la base de datos del navegador. |
| `empty` | No hay ningún documento que ver. |
| `filtered` | Hay filtros puestos (la fecha, el tipo o el estado). |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-fiscal-list-bg` | `--iswc-bg` | El fondo de la pieza. |
| `--iswc-fiscal-list-surface` | `--iswc-bg-elev` | El fondo de la barra de filtros. |
| `--iswc-fiscal-list-text` | `--iswc-text` | El texto. |
| `--iswc-fiscal-list-muted` | `--iswc-text-soft` | El texto secundario (las etiquetas). |
| `--iswc-fiscal-list-border` | `--iswc-border` | Los bordes de la pieza, de la tabla y de la pastilla del estado. |
| `--iswc-fiscal-list-radius` | `--iswc-radius-sm` | El radio de la pieza y de los controles. |
| `--iswc-fiscal-list-accent` | `--iswc-accent` | El anillo de foco y el folio. |
| `--iswc-fiscal-list-danger` | `--iswc-danger-text` | El texto del estado anulado. |

## Comportamiento

1. **La base de datos manda**: si la base del navegador tiene documentos, se ven esos; si no, se ven los de la propiedad `documents`.
2. **El filtro tiene tres partes**: la fecha (desde y hasta, por día), el tipo y el estado. Los tres se pueden usar a la vez.
3. **La fecha va por día**: un documento emitido el `2026-12-12 18:40` entra en el filtro `desde="2026-12-12"` y en el `hasta="2026-12-12"`. Un documento sin fecha no sale cuando hay filtro de fecha (no se puede saber si entra).
4. **El tipo y el estado no distinguen mayúsculas**: el filtro `emitido` encuentra `Emitido`.
5. **El historial va del más reciente al más viejo**: los documentos sin fecha se quedan al final.
6. **El pie suma lo que se ve**: la suma de los importes de las filas que pasan el filtro (los que no tienen importe no suman).
7. **Los tipos y los estados del filtro son los que hay**: el filtro de tipo solo ofrece los tipos que hay en el historial (lo mismo el de estado).
8. **La fila se pica**: el folio es un botón que avisa con `iswc-fiscal-document-select` (para abrir el documento o reimprimirlo).
9. La lectura de la base de datos es asíncrona: hasta que llega, el componente avisa con el estado `loading` y la tabla va con `aria-busy`.

## Dependencias y componentes relacionados

- `<iswc-fiscal-document-view>` — el documento suelto (al que lleva el evento de selección).
- `<iswc-command-palette>` — la búsqueda rápida por folio.
- `<iswc-data-grid>` — el listado tabular genérico con exportación.
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- El historial es una tabla con `th` y `scope`: el lector de pantalla anuncia la columna de cada celda.
- Los filtros son controles nativos con su etiqueta (`Desde`, `Hasta`, `Tipo`, `Estado`): se recorren con el tabulador y se activan con el teclado.
- El botón de limpiar filtros se deshabilita cuando no hay ningún filtro puesto (así se sabe que no hace falta).
- El folio es un botón nativo: la fila se abre con `Enter` y con `Space` (y el shadow delega el foco).
- El resumen y el aviso de lista vacía van con `role="status"`: se anuncian sin sacar el foco.

## Ejemplo avanzado

```html
<iswc-fiscal-document-list
  id="historial"
  base="iswc-demo-fiscal"
  currency="COP"
  decimals="0"
  desde="2026-12-01"
></iswc-fiscal-document-list>
<script>
  const historial = document.getElementById('historial');
  historial.addEventListener('iswc-fiscal-document-filter', (e) => {
    console.log('Filtros', e.detail.desde, e.detail.tipo, e.detail.estado, e.detail.visibles);
  });
  historial.addEventListener('iswc-fiscal-document-select', (e) => {
    console.log('Se seleccionó', e.detail.folio, e.detail.estado);
  });
</script>
```

## Errores comunes

- Esperar que el componente guarde los documentos: es una vista; el que guarda es el consumidor.
- Poner la fecha con la hora (`2026-12-12 18:40`) en `desde`: el filtro va por día (`2026-12-12`).
- Esperar un documento sin fecha cuando hay filtro de fecha: no sale (no se puede saber si entra).
- Filtrar por un estado que no está en el historial: el filtro de estado solo ofrece los estados que hay.
- Poner el importe como texto (`"45000"`): se lee como número; un documento sin importe sale con `—` y no suma.

## Reglas para LLM

- Los documentos salen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado): la entidad es `documento_fiscal` (id, comanda_id, tipo, folio, estado, cufe, xml_url, emitida_en, total).
- En la base, la fecha de emisión es `emitida_en`; en la propiedad, `emitidaEn`.
- La base manda SOLO si tiene documentos; si está vacía, se ven los de la propiedad `documents`.
- El componente NO escribe: solo avisa (`iswc-fiscal-document-filter` y `iswc-fiscal-document-select`).
- Los filtros son las propiedades `desde`, `hasta`, `filtroTipo` (atributo `tipo`) y `filtroEstado` (atributo `estado`): el `estado` es un método de la base (`this.estado(...)`), así que la propiedad se llama `filtroEstado`.
- La suma del pie es la de los importes que se ven, no la de todo el historial.

## Fuentes

- [JavaScript](./fiscal-document-list.ts)
- [Reglas del historial](./utils/fiscal-document-list.ts)
- [CSS](./fiscal-document-list.scss)
- [Preview](./fiscal-document-list.json)
