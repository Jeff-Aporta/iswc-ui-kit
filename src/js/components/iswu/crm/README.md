# Componentes · crm

Clientes y fidelización: la ficha del cliente (sus datos, el historial de compra, los canjes y el valor acumulado) y el selector de audiencia (grupo, segmento o nadie).

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-customer-profile` | Customer Profile | [customer-profile.md](customer-profile.md) |
| `iswc-segment-picker` | Segment Picker | [segment-picker.md](segment-picker.md) |
<!-- /generado:componentes -->

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- La ficha del cliente lee en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) las entidades `cliente`, `orden` y `canje`. Sin base de datos, los datos llegan por las propiedades `customerData`, `orders` y `redemptions`.
- La ficha es de LECTURA: no escribe nada en la base de datos.
- El historial y los canjes son SOLO del cliente que se muestra (el atributo `customer`); sin `customer` sale el primero de la base de datos.
- El valor acumulado es la suma de las compras que CUENTAN: las anuladas, canceladas y reembolsadas NO suman.
- Los imports van en camelCase en la API y en el vocabulario del dominio en la base de datos (la fila `nombre` es el `name` de la prop).
- El selector de audiencia lee en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) las entidades `grupo_cliente` y `segmento`. Sin base de datos, los datos llegan por las propiedades `groups` y `segments`.
- Los tres criterios del selector son `grupo`, `segmento` y `no-inclusivo` (la audiencia que no incluye a nadie). El criterio que esta a la vista se anuncia con `role="status"`.
- El selector es un control de formulario: entrega al `FormData` el id de la audiencia elegida (o `no-inclusivo`).

## Documentos relacionados

- [INDICE.md](../../../../INDICE.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](../../../../agents/specs/constitution.md) — lo que no se negocia.
