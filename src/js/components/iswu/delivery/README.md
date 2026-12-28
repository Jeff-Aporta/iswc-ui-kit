# Componentes · delivery

Delivery: la bandeja de pedidos por estado (recibido, en preparación, en camino y entregado), con el canal de cada pedido y la aceptación automática.

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-delivery-board` | Delivery Board | [delivery-board.md](delivery-board.md) |
| `iswc-courier-list` | Courier List | [courier-list.md](courier-list.md) |
| `iswc-proof-of-delivery` | Proof Of Delivery | [proof-of-delivery.md](proof-of-delivery.md) |
| `iswc-delivery-zone-map` | Delivery Zone Map | [delivery-zone-map.md](delivery-zone-map.md) |
<!-- /generado:componentes -->

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- La bandeja lee (y marca) en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado): los pedidos (`pedido_delivery`) y sus ítems (`pedido_delivery_item`). Sin base de datos, los datos llegan por las propiedades `orders` e `items`.
- Una columna por estado: recibido → en preparación → en camino → entregado.
- La lista de repartidores (`iswc-courier-list`) lee la entidad `repartidor` de la misma base del navegador: cada uno con su estado (libre, ocupado, en descanso o fuera de línea), su carga asignada y su último punto. Es de LECTURA: no escribe nada.
- La prueba de la entrega (`iswc-proof-of-delivery`) pide el código de cuatro dígitos (en `<iswc-pin-input>`), admite la foto de la evidencia (en `<iswc-file-input>`) y cierra la entrega SOLO si el código coincide con el esperado. La entrega cerrada se guarda en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) en la entidad `entrega`.
- La aceptación automática (`accept-mode="auto"`, el defecto) acepta sola los pedidos que LLEGAN; los que ya estaban al abrir la bandeja se aceptan a mano.
- El mapa de zonas lee en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) las zonas de despacho (`zona_despacho`: id, nombre, tarifa, poligono). Sin base de datos, las zonas llegan por la propiedad `zones`.
- El polígono de una zona se guarda como texto con JSON (`[[10,20],[30,20],[30,40]]`) y la zona elegida se dibuja (la propiedad `selected`).

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
