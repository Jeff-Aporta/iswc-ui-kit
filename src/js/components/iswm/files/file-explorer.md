---
tag: iswc-file-explorer
tags:
  - iswc-file-explorer
category: files
status: public
source: ./file-explorer.ts
style: ./file-explorer.scss
preview: ./file-explorer.json
---
# `<iswc-file-explorer>`

## Propósito

Los archivos guardados, como en una carpeta: ver, buscar, abrir, descargar y borrar. Recibe los datos y avisa de lo que la persona pide.

## Cuándo usarlo

Para revisar lo que una cuenta tiene guardado y cuánto pesa cada cosa.

## Cuándo no usarlo

- Para mostrar o editar UN archivo: [`<iswc-file-view>`](file-view.md) y [`<iswc-file-edit>`](file-edit.md).
- Para subir archivos: [`<iswc-dropzone>`](../../iswu/forms/dropzone.md).

## Importación

```js
import './file-explorer.js';
```

## Ejemplo mínimo

```html
<iswc-file-explorer files='[{"id":"1","name":"catalogo.pdf","mime":"application/pdf","bytes":2411724,"date":"2026-12-20T09:00:00Z","url":"/catalogo.pdf"}]'></iswc-file-explorer>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `files` | json | Todos los traídos hasta ahora: `{ id, name, mime, kind, bytes, date, url, thumb, owner, note, removable, sizes }[]`. Solo `id` es obligatorio. |
| `more` | boolean | Quedan más: al acercarse al final sale `iswc-files-more`. |
| `loading` | boolean | Se están trayendo. Mientras dura no se piden más. |
| `layout` | `grid` \| `list` | Por defecto, `grid`. |
| `kinds` | string | Las clases del filtro, separadas por espacios: `image sticker audio video document`. |
| `browse-only` | boolean | Solo mirar: sin buscador, orden ni filtro. |
| `label` | string | El nombre de la sección. Por defecto, «Archivos». |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `files`, `more`, `loading`, `layout`, `kinds`, `browseOnly`, `label` | lectura/escritura | Las de los atributos. `files` no se refleja. |
| `items` | lectura | Los archivos ya leídos. |

### Slots

No tiene.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-files-more` | `undefined` | no |
| `iswc-files-query` | `{ text: string; kind: ExplorerKind \| ''; sort: FileSort }` | no |
| `iswc-files-select` | `{ id: string }` | no |
| `iswc-files-open` | `{ id: string; url: string }` | sí |
| `iswc-files-remove` | `{ id: string }` | no |

<!-- /eventos -->

### Métodos y propiedades públicas

Los de la base.

### CSS parts

| Part | Uso |
| --- | --- |
| `base`, `bar`, `kinds` | El explorador, su barra y el filtro por clase. |
| `file`, `art`, `sheet`, `empty` | Cada archivo, su imagen, la ficha del abierto y el aviso de vacío. |

### Custom states

No tiene.

### CSS custom properties

| Propiedad | Uso |
| --- | --- |
| `--iswc-file-explorer-bg` | El fondo del rótulo del mes, que se queda fijo al bajar. Por defecto, `--iswc-bg`. |

## Comportamiento

- Una imagen con varios tamaños es UN archivo: se ve como hojas apiladas y la ficha los lista. `bytes` es la suma.
- Cada tamaño (`{ name, mime, width, height, bytes, url }`) dice su extensión: al optimizar, una JPG puede quedar en WebP.
- Por fecha, se agrupan por mes. Por peso no se agrupan.
- No busca ni ordena: avisa con `iswc-files-query` y quien lo usa pone los `files` que tocan.
- Borrar pregunta en la misma ficha. El archivo desaparece cuando quien lo usa lo quita de `files`.
- En pantalla ancha la ficha va al lado; en estrecha, sube desde abajo.

## Dependencias y componentes relacionados

- `<iswc-icon>` del núcleo.

## Accesibilidad

- Cada archivo es un botón que dice si su ficha está abierta. Al abrirla recibe el foco; `Escape` la cierra y lo devuelve.
- La pregunta de borrar se anuncia.

## Ejemplo avanzado

```js
let query = { text: '', kind: '', sort: 'newest' };
let cursor = '';
async function load(reset) {
  explorer.loading = true;
  const page = await listFiles({ ...query, cursor: reset ? '' : cursor });
  explorer.files = reset ? page.items : [...explorer.files, ...page.items];
  cursor = page.next ?? '';
  explorer.more = !!page.next;
  explorer.loading = false;
}
explorer.addEventListener('iswc-files-query', (e) => { query = e.detail; load(true); });
explorer.addEventListener('iswc-files-more', () => load(false));
```

## Errores comunes

- Poner solo la última página en `files`: van todos los traídos.
- Olvidar `loading`: se pediría la misma página varias veces.

## Reglas para LLM

- El explorador no sabe de permisos: `removable` lo decide quien lo usa.
- No le pongas scroll propio: la página ya se desplaza.

## Fuentes

- `./file-explorer.ts` · `./file-explorer.scss` · `./schemas.ts` · `./utils/file-items.ts`
- Preview: `./file-explorer.json`
