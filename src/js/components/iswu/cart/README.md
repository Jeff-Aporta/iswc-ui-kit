# Componentes · cart

Carrito: las lineas del pedido, sus cantidades, la nota por item y los totales (subtotal, descuento y total).

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-cart` | Cart | [cart.md](cart.md) |
<!-- /generado:componentes -->

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- El carrito es el estado de la venta: las lineas llegan por la propiedad `lineas` y se cambian con `anadir`,
  `setCantidad`, `setNota`, `quitar` y `limpiar`; cada cambio avisa con `iswc-cart-change`.
- Las lineas se guardan en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado).

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
