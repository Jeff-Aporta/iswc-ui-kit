# Componentes · ticket

Ticket: la vista imprimible de la comanda o de la precuenta (los ítems, las notas y los totales).

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-ticket-preview` | Ticket Preview | [ticket-preview.md](ticket-preview.md) |
<!-- /generado:componentes -->

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- El ticket es una VISTA: no guarda nada. La comanda y sus items se leen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) o llegan por las propiedades `ticket` e `items`.
- Los totales se calculan con los del carrito (una sola aritmetica de las lineas): aqui solo se anaden la propina y el descuento del ticket entero.

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
