# Componentes · cash

Caja y turnos: el turno y la caja (apertura, arqueo, cierre X y cierre Z), el conteo de efectivo por denominación (la diferencia con lo esperado y el cierre con la diferencia justificada) y las reglas de precio por turno o por franja horaria (el happy hour, el precio de consumo del turno).

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-shift-prices` | Shift Prices | [shift-prices.md](shift-prices.md) |
| `iswc-cash-count` | Cash Count | [cash-count.md](cash-count.md) |
| `iswc-cash-session` | Cash Session | [cash-session.md](cash-session.md) |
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
- El conteo (`iswc-cash-count`) cuenta el efectivo por denominación (las denominaciones van en JSON, con su cantidad esperada) y cierra SOLO cuando la diferencia con lo esperado esta justificada: sin justificacion avisa con `iswc-cash-blocked` y no se cierra. El conteo cerrado se guarda en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) en la entidad `conteo_caja`.
- El campo de la justificacion es el `<iswc-input>` del catalogo (se reusa, no se reimplementa).
- El turno (`iswc-cash-session`) abre el turno con su efectivo inicial, muestra los movimientos y lo cierra con el cierre X (la caja) y el cierre Z (el turno con la lectura de todas las cajas). La sesion y los movimientos se guardan en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) en las entidades `sesion_caja` y `movimiento_caja`.
- El efectivo esperado es el efectivo inicial MAS las ventas en efectivo y los ingresos de caja, MENOS los egresos: los pagos de otros medios (tarjeta o transferencia) no son efectivo.
- Los campos de importe son los del catalogo (`<iswc-money-input>`): se reusan, no se reimplementan.

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
