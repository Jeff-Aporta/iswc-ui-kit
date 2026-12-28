# Componentes · ventas

La venta: las órdenes, sus pagos y lo que se puede hacer con una orden ya cobrada.

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-order-void` | Order Void | [order-void.md](order-void.md) |
<!-- /generado:componentes -->

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- Los estados de la orden son `abierta`, `cerrada` y `anulada` (lo que no se conoce es `abierta`).
- Solo se anula una orden CERRADA: la abierta no se anula y la anulada no se anula dos veces.
- El motivo de la anulacion es OBLIGATORIO (cinco caracteres o mas): sin motivo no se anula.
- Al anular, los pagos de la orden se REINICIAN (vuelven a `pendiente`: se pueden cobrar otra vez).
- La anulacion se guarda en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado). La entidad vive UNA sola vez en `utils/order-void-der.ts`.
- La logica pura (los estados, el motivo, cuando se puede anular y que pasa con los pagos) vive en `utils/order-void.ts`: se prueba sin navegador.

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
