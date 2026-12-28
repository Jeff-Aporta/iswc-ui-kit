# Componentes · kds

Cocina: el tablero de las comandas por estación (el cronómetro, la alerta de retraso, el timbre y el «listo»).

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-kds-board` | Kds Board | [kds-board.md](kds-board.md) |
| `iswc-ticket-item-row` | Ticket Item Row | [ticket-item-row.md](ticket-item-row.md) |
| `iswc-prep-checklist` | Prep Checklist | [prep-checklist.md](prep-checklist.md) |
<!-- /generado:componentes -->

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- El tablero lee (y marca) en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado): las estaciones, las comandas y sus items. Sin base de datos, los datos llegan por las propiedades `stations`, `orders` e `items`.
- Una columna por estacion: en cada una sale la comanda que tiene items pendientes de esa estacion.
- El «listo» se marca por comanda y estacion, y se guarda en la base de datos.
- La linea de comanda (`iswc-ticket-item-row`) habla de la MISMA tabla `comanda_items`: el esquema y el modelo de la linea viven en `utils/comanda.ts` (una sola definicion).
- El checklist de preparacion lee la receta del plato (las tablas `recetas` y `receta_puntos` del motor de DER) y marca los puntos ya hechos: el marcado se guarda en la fila del punto (la columna `hecho`). Sin base de datos, los puntos llegan por la propiedad `points`.

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
