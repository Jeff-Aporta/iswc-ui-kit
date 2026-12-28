# Componentes · crm

Clientes y fidelización: la ficha del cliente (sus datos, el historial de compra, los canjes y el valor acumulado), el selector de audiencia (grupo, segmento o nadie), el asistente de promoción (tres pasos con el resumen lateral y el guardado) y la lista de cupones (la vigencia, el estado, los usos y el historial de canje).

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-customer-profile` | Customer Profile | [customer-profile.md](customer-profile.md) |
| `iswc-segment-picker` | Segment Picker | [segment-picker.md](segment-picker.md) |
| `iswc-promotion-builder` | Promotion Builder | [promotion-builder.md](promotion-builder.md) |
| `iswc-coupon-list` | Coupon List | [coupon-list.md](coupon-list.md) |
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
- El asistente de promoción REUSA el catálogo: el indicador de pasos es `<iswc-stepper>`, la audiencia es `<iswc-segment-picker>` y los importes son `<iswc-money-input>` (aquí no se reimplementa ninguno de los tres).
- El asistente tiene tres pasos (beneficio, audiencia y especificaciones) y un resumen lateral que dice qué paso está listo y cuál falta.
- El asistente guarda en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) la tabla `promocion` (las columnas: `nombre`, `tipo_descuento`, `valor`, `audiencia_tipo`, `audiencia_id`, `vigencia_desde`, `vigencia_hasta`, `max_usos`, `minimo_consumo`, `uno_por_cliente`).
- La lista de cupones lee en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) las entidades `cupon` y `canje`. Sin base de datos, los datos llegan por las propiedades `coupons` y `redemptions`.
- Las entidades `cupon` y `canje` viven UNA sola vez en `utils/cupones.ts`: las usa la ficha del cliente y la lista de cupones (no se copian).
- La lista de cupones es de LECTURA: no escribe nada en la base de datos.
- El estado que se ve es el CALCULADO (de la vigencia y de los usos): el que declara la fila solo manda cuando es `pausado` o `cancelado`.
- Los usos salen de la columna `usos`; si el cupón no declara ninguno, se cuentan los canjes que cuentan (los anulados no). `max_usos = 0` significa que no hay límite.

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
