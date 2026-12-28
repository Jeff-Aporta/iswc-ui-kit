# Componentes · sincronizacion

Sincronizacion: la cola de lo pendiente de enviar (el orden de salida y el reintento de lo que fallo).

## Componentes

<!-- generado:componentes -->
| Tag | Titulo | Documento |
|---|---|---|
| `iswc-sync-queue` | Sync Queue | [sync-queue.md](sync-queue.md) |
<!-- /generado:componentes -->

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.
- La cola lee en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) la entidad `sincronizacion`. Sin base de datos, los pendientes llegan por la propiedad `pendientes`.
- La entidad y las reglas (el orden de salida y el reintento) viven UNA sola vez en `utils/sync-queue.ts`: las usan la pieza y sus pruebas (no se copian).
- El ORDEN DE SALIDA es el de la cola: sale primero el pendiente mas viejo (a igual de antiguedad, el identificador decide).
- El reintento NO bloquea: el pendiente que fallo vuelve a la cola como `pendiente`, suma un intento, limpia el error y sale AL FINAL.
- El reintento se GUARDA en la base de datos del navegador (no solo en memoria).
- La pieza NO envia: avisa del reintento (`iswc-sync-retry`) y quien la usa hace el envio.
- Los estados son `pendiente` y `error`; el estado no depende solo del color (la pastilla lo dice).
- El catalogo se reusa: la pastilla es `<iswc-tag>`, el boton es `<iswc-button>` y el aviso es `<iswc-empty-state>`.

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
