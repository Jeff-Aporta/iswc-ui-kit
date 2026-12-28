# Componentes · fiscal

Facturacion electronica: el documento fiscal (el QR, el folio, el CUFE y los datos del emisor) y su historial.

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-fiscal-document-view` | Fiscal Document View | [fiscal-document-view.md](fiscal-document-view.md) |
| `iswc-fiscal-document-list` | Fiscal Document List | [fiscal-document-list.md](fiscal-document-list.md) |
<!-- /generado:componentes -->

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- El documento fiscal se lee de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) en la entidad `documento_fiscal` (id, comanda_id, tipo, folio, estado, cufe, xml_url, emitida_en). Sin base de datos, el documento llega por la propiedad `document`.
- La base manda SOLO en los campos fiscales (folio, CUFE, tipo, estado y fecha de emision): el emisor, el receptor y las lineas vienen de la propiedad.
- El QR lo pone `iswc-qrcode` (no se reimplementa el generador): el texto es el que pone el consumidor, o el XML del documento, o el CUFE.
- El componente NO escribe: el boton de imprimir solo avisa (`iswc-fiscal-document-print`) y llama al imprimir del navegador; el documento se puede reimprimir las veces que haga falta.
- Los totales se calculan de las lineas cuando el documento no los trae (el subtotal es la base, el impuesto se suma y el total es la base mas el impuesto).
- El historial comparte la entidad `documento_fiscal` con el documento (una sola definicion, en `utils/fiscal-document.ts`): la columna `total` es el importe del documento.
- Los filtros del historial son las propiedades `desde`, `hasta`, `filtroTipo` (atributo `tipo`) y `filtroEstado` (atributo `estado`): `estado` es el metodo de los custom states, asi que la propiedad se llama `filtroEstado`.
- El filtro de fecha va POR DIA (`2026-12-12`): un documento sin fecha no sale cuando hay filtro de fecha.

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
