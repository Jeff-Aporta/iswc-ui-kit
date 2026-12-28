# Componentes · integraciones

Integraciones: el catálogo de las plataformas con las que el negocio conversa (el filtro por país, por categoría y por estado, y la ficha de cada una).

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-integration-catalog` | Integration Catalog | [integration-catalog.md](integration-catalog.md) |
<!-- /generado:componentes -->

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- La integracion es la MISMA que la de la credencial y la del evento: la tabla `integraciones` del motor de DER (una fila por integracion).
- El catalogo lee en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado). Sin base de datos, las integraciones llegan por la propiedad `integraciones`.
- El catalogo es de SOLO LECTURA: avisa del filtro y de la integracion elegida; no activa, no borra y no guarda.
- La ficha se pinta con `<iswc-card>` (la tarjeta del kit): no se rehace la tarjeta con HTML suelto.
- El filtro (por pais, por categoria y por estado) se arma con los valores que HAY en el catalogo.
- Los tres filtros son acumulativos: para ver todo hay que quitar los tres.
- `estado` es un metodo de los custom states: la propiedad del filtro por estado se llama `estadoIntegracion`.
- La ficha lleva la REFERENCIA de la credencial (`secretRef`), nunca el secreto.

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
