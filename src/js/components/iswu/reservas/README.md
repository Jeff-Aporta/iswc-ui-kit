# Componentes · reservas

Reservas: la agenda del día (las reservas, su estado, el filtro y la ficha de la elegida).

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-reservation-board` | Reservation Board | [reservation-board.md](reservation-board.md) |
<!-- /generado:componentes -->

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- La reserva es la MISMA que la del calendario (`Reserva` y la entidad `reservas`): no hay un tipo ni una tabla paralelos.
- La agenda lee en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado). Sin base de datos, las reservas llegan por la propiedad `reservas`.
- La agenda ESCRIBE: al confirmar o cancelar una reserva, el estado se guarda en la base de datos.
- El filtro (por estado y por turno) se arma con los valores que HAY en el día: los estados son texto libre.
- Los imports van en camelCase en la API y en el vocabulario del dominio en la base de datos (la fila `nombre` es el `name` de la prop).

## Documentos relacionados

- [INDICE.md](../../../../INDICE.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](../../../../agents/specs/constitution.md) — lo que no se negocia.
