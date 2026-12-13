# Componentes · cash

Caja, turnos y precios: las reglas de precio por turno o por franja horaria (el happy hour, el precio de consumo del turno).

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-shift-prices` | Shift Prices | [shift-prices.md](shift-prices.md) |
<!-- /generado:componentes -->

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- Las reglas de precio leen en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) la entidad `precio_turno` (id, nombre, ambito, turno_id, inicio, fin, modo, valor, activo). Sin base de datos, las reglas llegan por la propiedad `rules`.
- La ambito de una regla es `turno` (todo el turno) o `franja` (unas horas, `inicio` y `fin` en `HH:MM`); la franja puede cruzar la medianoche.
- El modo de una regla es `descuento` (resta el porcentaje del importe) o `precio` (pone el precio fijo que queda).
- El componente avisa del SOLAPE: dos reglas del mismo turno, dos franjas que se tocan o un turno y una franja que aplican los dos.
- El componente NO escribe: la regla aplicada se elige con `apply(id)` o con el atributo `applied`, y quien la guarda es el consumidor.

## Documentos relacionados

- [INDICE.md](../../../../INDICE.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](../../../../agents/specs/constitution.md) — lo que no se negocia.
