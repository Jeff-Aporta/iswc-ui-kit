# Componentes · offline

Conexión: el estado de la red de la app y el aviso del riesgo de perder información.

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-offline-indicator` | Offline Indicator | [offline-indicator.md](offline-indicator.md) |
<!-- /generado:componentes -->

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- Los tres estados son `online`, `offline` y `forced` (el «avion» de Toteat: la app se pone en modo offline a proposito).
- El estado forzado MANDA sobre el navegador: si esta puesto, ni la caida ni la vuelta lo quitan.
- El aviso de riesgo sale cuando no hay conexion Y hay cambios sin sincronizar; con el modo avion sale siempre.
- `estado` es un metodo de los custom states: la propiedad del estado de conexion se llama `estadoConexion`.
- El estado se recuerda en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado). La entidad vive UNA sola vez en `utils/offline-der.ts`.
- La fila de la base manda cuando hay fila; si no, manda la propiedad de la app (y lo que la app pone se guarda).
- La logica pura (los estados, el icono y cuando hay riesgo) vive en `utils/offline-indicator.ts`: se prueba sin navegador.

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
