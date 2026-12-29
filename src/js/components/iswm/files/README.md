# Componentes · files

Archivos: ver y editar ficheros de texto, CSV, DOCX, PPTX y PDF.

## Componentes

<!-- generado:componentes -->
| Tag | Título | Documento |
|---|---|---|
| `iswc-file-view` | File View | [file-view.md](file-view.md) |
| `iswc-file-edit` | File Edit | [file-edit.md](file-edit.md) |
| `iswc-file-explorer` | File Explorer | [file-explorer.md](file-explorer.md) |
<!-- /generado:componentes -->

## El editor de texto (grupo 16)

Editar texto tiene **una sola implementación**: el editor de texto del kit
(`utils/text-editor-core.ts`), con su contexto como parametro. `iswc-inline-edit` es el
contexto en linea (el valor se muestra y se edita dentro) y `iswc-txt-edit` el de fichero
(un `textarea` de alto completo que carga su `src`). Cada tag conserva su hoja y su ficha
(el `iswc-txt-edit` lo monta tambien el despachador de ficheros).

| Tag | Contexto | Documento |
|---|---|---|
| `iswc-inline-edit` | en linea | [inline-edit.md](../../iswu/forms/inline-edit.md) |
| `iswc-txt-edit` | fichero | [txt-edit.md](txt-edit.md) |

## Piezas internas (no son componentes)

Ver y editar ficheros tiene UNA puerta: `iswc-file-view` (ver) e `iswc-file-edit` (editar). Las dos son
la misma pieza con distinto modo: eligen la hoja por el tipo del archivo (MIME, nombre o extension) y la
montan en su escenario. Las hojas por tipo de VISTA son piezas INTERNAS del despachador: se cargan bajo
demanda y las pinta la puerta (la tarjeta).

Su tag sigue enrutando y conserva su ficha y su demo (el puente minimo de los nombres viejos), con fecha:
se retiran del registro el 12-dic-2027.

Las hojas de EDICION no son de este grupo: el plan deja `iswc-txt-edit` en el grupo 16 (el editor de texto
es una sola pieza, con su contexto como parametro) y `iswc-csv-edit` no lo reclama ningun grupo, asi que
siguen siendo componentes publicos (con su tarjeta propia).

| Tag | Hoja | Documento |
|---|---|---|
| `iswc-txt-view` | vista de texto plano (interna) | [txt-view.md](txt-view.md) |
| `iswc-csv-view` | vista de CSV (interna) | [csv-view.md](csv-view.md) |
| `iswc-docx-view` | vista de DOCX (interna) | [docx-view.md](docx-view.md) |
| `iswc-pptx-view` | vista de PPTX (interna) | [pptx-view.md](pptx-view.md) |

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- El motor del despacho vive UNA vez en `utils/despachador.ts`: las dos puertas solo fijan su modo.

## Guardianes

- `tests/gobernanza/contrato-cuatro-archivos.test.ts` — los cuatro archivos de cada componente.
- `tests/gobernanza/componentes-contrato.test.ts` — props, eventos y slots contra el `.json`.
- `tests/gobernanza/sin-codigo-muerto.test.ts` — nada sin importador ni export sin consumidor.
- `tests/gobernanza/indice-md.test.ts` — cada tag tiene su md y el indice esta al dia.
- `agents/tests/files/file-family.test.ts` — la familia tiene una sola puerta publica.

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
