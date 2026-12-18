// @contexto INDICE.md · agents/skills/README.md
/**
 * rutas.ts — donde vive cada cosa, sin que el test tenga que saber de carpetas.
 *
 * El modulo de un componente vive en la CARPETA AGRUPADA POR DOMINIO (`SOURCES`), no en la ruta publicada
 * (`ROUTES`): lo publicado es lo que piden los consumidores y no cambia. Y la e2e de una pieza vive en la
 * carpeta de su dominio dentro de `agents/tests/e2e/`. Los tests preguntan por el TAG (o por el nombre de la
 * e2e) y este modulo dice donde esta.
 */
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROUTES } from '../../src/js/kit-tags.ts';
import { SOURCES } from '../../src/utils/sources.ts';

const Root = Deno.cwd();

/** La ruta del FUENTE de un tag (`js/components/…`), sin extension. */
export const fuenteDe = (tag: string): string => SOURCES[tag] ?? ROUTES[tag] ?? '';

/** El fichero del fuente de un tag, con su extension (`ts`, `scss`, `md`, `json`). */
export const ficheroDe = (tag: string, extension: string): string => join(Root, 'src', `${fuenteDe(tag)}.${extension}`);

/** La carpeta del fuente de un tag (donde viven sus cuatro ficheros). */
export const carpetaDe = (tag: string): string => join(Root, 'src', fuenteDe(tag).split('/').slice(0, -1).join('/'));

/**
 * La e2e de una pieza: se busca por nombre en el arbol de `agents/tests/e2e/` (el dominio es una carpeta).
 * Si no esta, devuelve la ruta donde deberia estar (para que el aviso diga donde falta).
 */
export const e2eDe = (nombre: string): string => {
  const raizE2e = join(Root, 'agents', 'tests', 'e2e');
  const archivo = `${nombre}.test.ts`;
  const buscar = (dir: string): string | null => {
    if (!existsSync(dir)) return null;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        const encontrado = buscar(p);
        if (encontrado) return encontrado;
      } else if (e.name === archivo) return p;
    }
    return null;
  };
  return buscar(raizE2e) ?? join(raizE2e, archivo);
};
