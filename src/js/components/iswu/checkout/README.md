# Componentes · checkout

Cobro: la hoja de cobro (la forma de pago, el descuento, la propina y el resumen) y la división de la cuenta.

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-checkout-sheet` | Checkout Sheet | [checkout-sheet.md](checkout-sheet.md) |
| `iswc-split-bill` | Split Bill | [split-bill.md](split-bill.md) |
<!-- /generado:componentes -->

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- Los importes de las dos piezas son los del catalogo: `<iswc-money-input>` (el campo de importe) y
  `<iswc-tips-input>` (la propina); aqui no se reimplementa ninguno.
- El estado de cada pieza se guarda en la base de datos del navegador (motor de DER, `@der/navegador`, con el
  SHA pinado); la base se elige con el atributo `base` (vacio = no se guarda).

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
