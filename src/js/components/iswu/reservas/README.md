# Componentes · reservas

Reservas: la agenda del día (las reservas, su estado, el filtro y la ficha de la elegida) y el formulario del alta y la edición.

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-reservation-board` | Reservation Board | [reservation-board.md](reservation-board.md) |
| `iswc-reservation-form` | Reservation Form | [reservation-form.md](reservation-form.md) |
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
- La entidad de la reserva (la tabla `reservas` del motor de DER) es la del calendario (`forms/utils/full-calendar-reservas.ts`): una sola definicion para las dos piezas.
- La reserva se lee y se escribe por el motor de DER (`@der/navegador`, con el SHA pinado): sin base de datos, el componente solo avisa.
- Los campos obligatorios son cinco: la fecha, la hora, la mesa, el turno y el cliente. Los comensales y las notas son opcionales.
- Las mesas, los turnos y los clientes NO los trae el componente: los pasa la app por las propiedades (`mesas`, `turnos`, `clientes`); si no hay lista, el campo se teclea.
- `estado` es un metodo de los custom states: la propiedad del estado de la reserva se llama `estadoReserva`.
- El componente no borra ni cancela reservas: solo guarda la que se envia.

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
