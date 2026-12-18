---
tag: iswc-doc-editor
tags:
  - iswc-doc-editor
category: forms
status: public
source: ./doc-editor.ts
style: ./doc-editor.scss
preview: ./doc-editor.json
---
# `<iswc-doc-editor>`

## Propósito

**EL editor de documentos** (grupo 16 del plan del ecosistema): una sola pieza con
dos modos.

- `mode="bloques"` (por defecto): editor de documento por bloques al estilo Notion.
  Cada bloque es un `contenteditable` independiente con uno de diez tipos:
  `paragraph`, `heading-1`, `heading-2`, `heading-3`, `bullet-list`, `todo`,
  `numbered-list`, `quote`, `code` o `divider`. El menú de tipos se abre
  escribiendo `/` en un bloque vacío.
- `mode="markdown"`: el mismo editor sobre un documento en markdown: la fuente a
  un lado y su vista previa al otro (la vista previa la pinta `<iswc-md-render>`,
  el motor de markdown del núcleo).

Antes había dos editores (`<iswc-md-editor>` del núcleo y `<iswc-doc-editor>` de
esta LIB). Ahora hay **uno** con su modo. `<iswc-md-editor>` queda como alias
(el puente de los nombres viejos, 12-dic-2026): ver [`md-editor.md`](./md-editor.md).

Este módulo registra `<iswc-doc-editor>` (y su alias `<iswc-md-editor>`).

## Cuándo usarlo

Cuando el usuario necesita redactar contenido estructurado y libre —
notas internas, descripciones largas de un producto, observaciones de una
operación — y el resultado se guarda como JSON de bloques, no como HTML.

Con `mode="markdown"` es el editor de un documento en markdown (el que antes era
`<iswc-md-editor>`).

## Cuándo no usarlo

- Para texto plano de una o pocas líneas: usa `<iswc-textarea>` o un
  `<textarea>` nativo.
- Dentro de un `<form>` esperando que el contenido se envíe solo: **no es
  form-associated** (ver [Integración con formularios](#integración-con-formularios)).
- Para HTML enriquecido con negrita, cursiva o enlaces en línea: el
  componente guarda `textContent` plano por bloque, sin formato inline.
- Para markdown que solo hay que **pintar** (sin editar): usa `<iswc-md-render>`.

## Importación

```js
import './doc-editor.js';
```

## Ejemplo mínimo

```html
<iswc-doc-editor placeholder="Escribe algo…"></iswc-doc-editor>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Default | Descripción |
| --- | --- | --- | --- |
| `value` | string | *(sin valor)* | En modo `bloques`: el array de bloques serializado (`[{ "type": "…", "text": "…", "checked": false }]`). En modo `markdown`: el texto markdown. Si falta, se lee el `<script type="application/json">` (bloques) o el `<script type="text/markdown">` (markdown) del light DOM. |
| `mode` | `bloques`\|`markdown` | `bloques` | El modo del editor: por bloques o en markdown. |
| `readonly` | boolean | — | Solo en modo `markdown`: el texto no se puede escribir (la vista previa sigue viva). |
| `placeholder` | string | *(sin efecto)* | Declarado en `observedAttributes` pero **nunca leído** por la implementación. El texto de placeholder de cada bloque viene fijo de la tabla `TYPES` (`Escribe algo…`, `Título 1`, `Item`, `Hacer…`, `Cita…`, `Código…`). |

Cambiar `value` o `mode` después del montaje vuelve a parsear el contenido y
**re-renderiza el documento entero**, descartando la edición en curso.

#### Propiedades públicas

| Propiedad | Acceso | Tipo | Descripción |
| --- | --- | --- | --- |
| `value` | lectura/escritura | string (getter) / string \| array (setter) | El getter devuelve el valor del modo: el `JSON.stringify` del array de bloques o el texto markdown. El setter acepta cadena o array y lo refleja al atributo `value`. |
| `blocks` | solo lectura | `Array<{id, type, text, checked}>` | Array vivo interno (en modo `markdown` va vacío). Mutarlo no re-renderiza; úsalo solo para leer. |
| `mode` | lectura/escritura | `bloques`\|`markdown` | El modo del editor. |

Cada bloque tiene `id` (generado con `crypto.randomUUID()` o un fallback
`b<timestamp>_<i>`), `type`, `text` y `checked` (solo relevante en `todo`).

### Slots

No expone. El shadow root no contiene ningún `<slot>`, así que el contenido
en light DOM **no se proyecta**. El único uso del light DOM es la semilla
declarativa:

```html
<iswc-doc-editor>
  <script type="application/json">
    [{ "type": "heading-1", "text": "Acta de reunión" }]
  </script>
</iswc-doc-editor>
```

La cabecera del `.js` documenta un slot `default`; no existe en el código.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-focus` | `{ id: string }` | no |
| `iswc-change` | `{ mode: 'bloques' \| 'markdown'; blocks: { id: string; type: string; text: string; checked: boolean }[]; value: string }` | no |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-change` | Emitido al confirmar el cambio de valor (escribe como `change` nativo). |
| `iswc-focus` | Emitido cuando el componente recibe foco. |

`iswc-change` se emite en cada tecla escrita dentro de un bloque y al marcar o
desmarcar un `todo`. **No** se emite al crear un bloque con Enter, al
borrarlo con Backspace ni al cambiar su tipo desde el menú `/`.

En modo `markdown` el `detail` trae `mode: 'markdown'`, `blocks` vacío y `value`
con el texto markdown. En modo `bloques` trae `mode: 'bloques'`, `blocks` con el
array de bloques y `value` con su JSON.


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-doc-editor');
el.addEventListener('iswc-change', (e) => {
  console.log('iswc-change', e.detail);
});
```

</details>

### Métodos y propiedades públicas

No expone métodos.

La cabecera del `.js` documenta `addBlock(type, after?)`, `removeBlock(id)` y
`updateBlock(id, { text, checked })`. **Ninguno está implementado**: llamarlos
lanza `TypeError`. Para modificar el documento por código, asigna `value`.

### CSS parts

| Part | Uso |
| --- | --- |
| `root` | Contenedor externo con borde, fondo y `min-height: 14rem`. |
| `blocks` | Columna flex que contiene todos los bloques. |
| `menu` | Popover del menú de tipos que abre `/`. |
| `markdown` | Rejilla del modo markdown (la fuente y su vista previa). |
| `editor` | El `textarea` del modo markdown (la fuente que se escribe). |
| `preview` | La caja de la vista previa del modo markdown. |

Los bloques individuales no exponen `part`; se estilan desde fuera solo a
través de `::part(blocks)` y sus tokens.

### Custom states

No expone. El componente no usa `ElementInternals`, así que no hay
`:state()`. El estado interno viaja por clases del shadow DOM
(`.block-<tipo>`, `.iswc-checked`), no accesibles desde el light DOM.

### CSS custom properties

Tokens que el `.css` lee realmente:

| Token | Uso |
| --- | --- |
| `--iswc-text` | Color del texto del editor y base del fondo del bloque `code`. |
| `--iswc-control-border` | Color del borde del contenedor; cae a `--iswc-border`. |
| `--iswc-border` | Borde por defecto del contenedor y del menú de tipos. |
| `--iswc-control-radius` | Radio del contenedor; default `8px`. |
| `--iswc-bg-elev` | Fondo del contenedor y del menú de tipos. |
| `--iswc-accent` | Realce del bloque enfocado, barra de la cita y hover del menú. |
| `--iswc-text-soft` | Color del placeholder, de la cita y del texto tachado. |
| `--iswc-border-soft` | Línea del bloque `divider`. |
| `--iswc-radius` | Radio del menú de tipos; default `8px`. |

### Integración con formularios

**No participa en formularios.** El componente no declara
`static formAssociated`, no llama a `attachInternals()` ni a `setFormValue()`,
y no acepta `name`, `required` ni `disabled`. Colocarlo dentro de un `<form>`
no aporta nada al `FormData` del envío y `form.reset()` no lo limpia.

Para enviarlo, copia el contenido a un campo oculto:

```html
<form id="acta">
  <iswc-doc-editor id="doc"></iswc-doc-editor>
  <input type="hidden" name="contenido" id="oculto" />
</form>

<script type="module">
  const doc = document.getElementById('doc');
  const oculto = document.getElementById('oculto');
  doc.addEventListener('iswc-change', () => { oculto.value = doc.value; });
</script>
```

## Comportamiento

- **Enter** (sin Shift) crea un bloque nuevo debajo del mismo tipo y lo
  enfoca. Desde un `divider` el bloque nuevo es `paragraph`.
- **Shift+Enter** deja pasar el salto de línea nativo dentro del bloque.
- **Backspace** en un bloque vacío lo elimina y enfoca el anterior. Nunca
  elimina el último bloque que queda.
- **`/`** abre el menú de tipos junto al bloque. Al elegir un tipo, el bloque
  cambia de tipo y **se borra su texto**.
- **Escape** cierra el menú; un `pointerdown` fuera del componente también.
- Cada creación, borrado o cambio de tipo vuelve a renderizar todo el
  documento y reenfoca por `id` en el siguiente `requestAnimationFrame`.

Detalles del `/`: la condición usa `el.selectionStart`, propiedad que un
elemento `contenteditable` no tiene (es `undefined`). El resultado práctico es
que `/` abre el menú solo cuando **todo** el bloque está vacío, no cuando el
cursor está al inicio de un bloque con texto.

Los atajos **Tab / Shift+Tab para indentar** que anuncia la cabecera del `.js`
no están implementados: Tab mueve el foco con el comportamiento nativo.

## Modo markdown

Con `mode="markdown"` el editor deja de trabajar con bloques y edita un documento
en markdown:

- la **fuente** es un `textarea` (`part="editor"`) con el texto markdown;
- la **vista previa** la pinta `<iswc-md-render>` (el motor de markdown del núcleo,
  el mismo que usa el resto del kit): no hay una segunda implementación del markdown;
- el valor es el texto markdown (`doc.value`), y `doc.blocks` va vacío;
- `readonly` deja la fuente sin escribir (la vista previa sigue viva).

```html
<iswc-doc-editor mode="markdown" value="# Bitácora

Un texto en **markdown**."></iswc-doc-editor>
```

La semilla declarativa del modo markdown es el `<script type="text/markdown">` del
light DOM (el convenio del núcleo):

```html
<iswc-doc-editor mode="markdown">
  <script type="text/markdown">
    # Titulo

    Un parrafo.
  </script>
</iswc-doc-editor>
```

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)
- [`../_shared/define.js`](../_shared/define.js)
- [`../_shared/emit.js`](../_shared/emit.js)

Tags del módulo: `<iswc-doc-editor>` y su alias `<iswc-md-editor>`.

Hijo del núcleo: `<iswc-md-render>` (la vista previa del modo markdown).

## Accesibilidad

- Cada bloque es un `contenteditable="true"`, foco por Tab en orden de
  documento. Los `todo` anteponen un `<input type="checkbox">` nativo,
  navegable y accionable con teclado.
- El editor **no** declara `role="textbox"` ni `aria-multiline`, y los
  bloques no llevan etiqueta accesible propia: un lector de pantalla anuncia
  el elemento subyacente (`h1`, `p`, `li`, `blockquote`, `pre`).
- El placeholder se pinta con `content: attr(data-placeholder)` en un
  pseudo-elemento, así que **no lo lee** la tecnología asistiva.
- El menú de tipos es una lista de `<button type="button">` sin `role="menu"`
  ni navegación con flechas; se opera con Tab y Enter, y se cierra con Escape.

Si la accesibilidad del editor es un requisito duro del proyecto, añade
`role` y etiquetas desde el consumidor sobre el elemento host.

- Las listas editables son `<ul>` con un `<li contenteditable="true">` cada una: un `<ul contenteditable>` con texto directo es una lista sin celdas.

## Ejemplo avanzado

```html
<iswc-doc-editor id="acta">
  <script type="application/json">
    [
      { "type": "heading-1",    "text": "Acta de comité" },
      { "type": "paragraph",    "text": "Reunión de cierre contable." },
      { "type": "todo",         "text": "Conciliar bancos", "checked": true },
      { "type": "todo",         "text": "Revisar cartera vencida" },
      { "type": "divider" },
      { "type": "quote",        "text": "Cerrar antes del día 5." },
      { "type": "code",         "text": "SELECT * FROM movimientos;" }
    ]
  </script>
</iswc-doc-editor>

<script type="module">
  import './doc-editor.js';

  const acta = document.getElementById('acta');

  acta.addEventListener('iswc-change', (e) => {
    const pendientes = e.detail.blocks
      .filter((b) => b.type === 'todo' && !b.checked)
      .map((b) => b.text);
    console.log('Pendientes:', pendientes);
  });

  acta.addEventListener('iswc-focus', (e) => {
    console.log('Bloque activo:', e.detail.id);
  });

  // Reemplazar el documento por código (esto re-renderiza todo).
  acta.value = [{ type: 'paragraph', text: 'Documento nuevo' }];
</script>
```

## Errores comunes

- Esperar que `doc.value` devuelva un array: devuelve una **cadena JSON**.
  Usa `JSON.parse(doc.value)` o lee `doc.blocks`.
- Llamar a `addBlock()`, `removeBlock()` o `updateBlock()` porque aparecen en
  la cabecera del `.js`: no existen.
- Poner `placeholder="…"` esperando ver ese texto: el atributo se observa pero
  no se usa.
- Poner el componente en un `<form>` y esperar que se envíe: no es
  form-associated.
- Escribir contenido en light DOM sin envolverlo en
  `<script type="application/json">`: no hay slot, no se ve nada.
- Reasignar `value` mientras el usuario escribe: descarta la edición en curso
  y pierde el foco.
- Usar tag sin importar módulo primero.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Editar documentos es UNA pieza: `<iswc-doc-editor>` con su `mode`
  (`markdown|bloques`). No crear otro editor.
- `value` es cadena JSON al leer; array o cadena al escribir. No confundirlos.
- No inventar métodos de mutación: solo `value` modifica el documento.
- Los tipos de bloque válidos son los diez de `TYPES`; cualquier otro se
  descarta silenciosamente al parsear.
- Booleano se activa por presencia; no usar `attr="false"` salvo contrato explícito.
- Leer callers/shared antes de cambiar; corregir raíz común.
- No modificar API basándose solo en preview.
- Crear tamaños con `font-size` contextual y `em`, nunca con variantes de size.

## Fuentes

- [JavaScript](./doc-editor.ts)
- [CSS](./doc-editor.scss)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./doc-editor.json)
