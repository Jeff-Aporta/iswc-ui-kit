// @contexto INDICE.md · agents/skills/README.md
// src/assets/dl.js — íconos de la app: SOLO configuración de rutas (`deno task icons`, corre dentro de `build`).
// Baja a src/assets/iconify/<set>/<nombre>.svg los íconos que usa la app (sin mapa) y poda los que ya nadie usa.
// En ejecución <iswc-icon> busca: localStorage → <html data-icons> (la web PUBLICADA de la app: deno.json →
// iswc.host + src/assets/iconify/, lo declara el registrador) → API de Iconify. Si un ícono no estaba publicado,
// la consola dice `[iswc-icon] falta en local: <set>:<nombre>`: ese id va en `extra` y se corre `deno task icons`.
// Herramienta ONLINE del kit, siempre @main (la tarea `icons` lleva --reload del origen: Deno cachea los módulos remotos).
import { descargarIconos } from 'https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/main/dist/cdn/vendor-distributions/client/tools/download-iconify.mjs';

await descargarIconos({
  // La raíz del repo: el fichero vive en `src/assets/` (los assets van dentro de `src/`).
  raiz: new URL('../..', import.meta.url),
  // La salida (los SVG) es `src/assets/iconify/`: los assets viven dentro de `src/`.
  salida: 'src/assets',
  roots: ['index.html', 'src', 'view', 'views'],
  // Ids que el barrido no ve: los pintan los componentes del kit (la galeria y el
  // playground), asi que sin ellos la demo los pide a la API de Iconify (CORS).
  // Ids que el barrido no ve porque los pinta otro repo (las apps y los plugins los piden por su cuenta).
  extra: [
    'mdi:chat', 'mdi:code-tags-check', 'mdi:puzzle-outline', 'mdi:refresh', 'mdi:dock-left', 'mdi:dock-right',
    // El boton del cajon de la cola de agentes.
    'mdi:tray-arrow-down',
    // Los que pintan los componentes del visor de documentacion (docs-kit).
    'mdi:heart-pulse', 'mdi:api', 'mdi:download-outline', 'mdi:file-cog-outline', 'mdi:send-outline',
    // El de la salida de la sesion.
    'mdi:logout',
    // Los que pintan los plugins que se apoyan en el set del kit (no tienen set propio).
    // data-kit: la herramienta de columnas del data-grid.
    'mdi:format-line-spacing',
    // der: los iconos de sus diagramas y de las pantallas de sus labs.
    'mdi:broadcast', 'mdi:check-decagram-outline', 'mdi:database', 'mdi:database-cog',
    'mdi:database-outline', 'mdi:database-remove-outline', 'mdi:delete-outline',
    'mdi:filter-check-outline', 'mdi:format-list-checks', 'mdi:key-chain-variant',
    'mdi:lock-open-variant-outline', 'mdi:monitor-cellphone', 'mdi:reply-outline',
    'mdi:server', 'mdi:shield-account-outline', 'mdi:shield-check-outline',
  ],
});
