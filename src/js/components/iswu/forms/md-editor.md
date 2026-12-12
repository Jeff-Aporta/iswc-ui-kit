---
tag: iswc-md-editor
tags:
  - iswc-md-editor
category: forms
status: alias
source: ./doc-editor.ts
style: ./doc-editor.scss
preview: ./md-editor.json
---
# `<iswc-md-editor>`

## Propósito

**Alias de `<iswc-doc-editor>`** (el puente de los nombres viejos, 12-dic-2026): el MISMO
editor con el modo `markdown` ya fijado.

Editar documentos tiene **una sola pieza**: `<iswc-doc-editor>`, con su modo
(`markdown|bloques`). Antes había dos editores (`<iswc-md-editor>` del núcleo y
`<iswc-doc-editor>` de esta LIB) y ahora hay uno.

Este módulo **no** registra un componente propio: la clase vive en
[`doc-editor.ts`](./doc-editor.ts) y aquí no hay copia del código.

## Cuándo usarlo

- Código nuevo: usa `<iswc-doc-editor mode="markdown">` (la entrada pública).
- Código viejo que todavía dice `<iswc-md-editor>`: sigue funcionando; el tag viejo
  enrutando al editor canónico.

## API

La API es la de `<iswc-doc-editor>` en modo `markdown`:

| Atributo | Tipo | Default | Descripción |
| --- | --- | --- | --- |
| `value` | string | *(vacío)* | El texto markdown que se edita. |
| `mode` | `bloques`\|`markdown` | `markdown` | El modo del editor (aquí ya viene fijado). |
| `readonly` | boolean | según `can-edit` | Sin `can-edit`, el editor viejo era de solo lectura. |
| `can-edit` | boolean | — | **Nombre viejo**: si está, el markdown se puede escribir. Sin él, el editor queda en solo lectura. |

| Propiedad | Acceso | Tipo | Descripción |
| --- | --- | --- | --- |
| `value` | lectura/escritura | string | El texto markdown. |
| `mode` | lectura/escritura | `bloques`\|`markdown` | El modo del editor. |

| Evento | Detail | Cuándo |
| --- | --- | --- |
| `iswc-change` | `{ mode, blocks, value }` | Cada cambio del texto markdown (`value` es el markdown, `blocks` va vacío). |

## Puente con el editor viejo del núcleo

El `<iswc-md-editor>` del núcleo (el repo `is-webcomponents`) abría un diálogo a pantalla
completa con barra de herramientas y persistencia por API. Esa pieza se retira: el editor
de documentos es uno y su modo `markdown` edita la fuente con su vista previa al lado.
Lo que queda pendiente en el repo del núcleo es borrar su módulo (y sus pruebas) cuando
se Fusione este trabajo.

## Ver también

- [`<iswc-doc-editor>`](./doc-editor.md) — la entrada pública del editor de documentos.
