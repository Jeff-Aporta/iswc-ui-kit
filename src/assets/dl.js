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
  roots: ['index.html', 'src', 'view'],
  // Ids que el barrido no ve: los pintan los componentes del kit (la galeria y el
  // playground), asi que sin ellos la demo los pide a la API de Iconify (CORS).
  extra: ['mdi:chat', 'mdi:code-tags-check', 'mdi:puzzle-outline', 'mdi:refresh', 'mdi:dock-left', 'mdi:dock-right'],
});
