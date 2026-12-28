# Componentes · locales

Multi-local: la cadena, sus zonas y sus locales (el selector de local con su jerarquía y el aviso del alcance de los datos).

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-branch-selector` | Branch Selector | [branch-selector.md](branch-selector.md) |
<!-- /generado:componentes -->

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- La jerarquia de la cadena (cadena → zona → local) la calcula el modulo compartido `_shared/jerarquia.ts` (lo usa tambien `iswc-tenant-selector`): no hay dos copias.
- Los locales viven en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado). Sin base de datos, los locales llegan por la propiedad `locales`.
- El selector ESCRIBE: al elegir un local, la eleccion se guarda en la base de datos (la tabla `selecciones_local`).
- La tabla de los nodos es `locales` (una fila por cadena, zona o local; el padre va en `padre_id`).

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
