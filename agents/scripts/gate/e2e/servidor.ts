// @contexto INDICE.md · agents/skills/README.md
/**
 * servidor.ts — autoservidor estático de la app para los e2e (convención de puertos del kit).
 *
 *   - `E2E_BASE_URL` fijada → no se levanta nada (servidor externo).
 *   - Si no, puerto `E2E_PORT` (default 8851; 8850+ = front e2e, 8800-8849 = APIs). Si ese puerto ya
 *     responde, se REUSA y se deja vivo (no se mata lo que no se encendió). Si no, se levanta (dueño)
 *     y se apaga al terminar. Si está ocupado por otra cosa, sube hasta +50.
 */
import { prepararEspejo, servirParaLasPruebas } from './espejo-cdn.ts';

const vivo = async (url: string) => {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(1500) });
    await r.body?.cancel();
    return r.status < 500;
  } catch {
    return false;
  }
};

/**
 * El servidor vivo es NUESTRO (sirve este repo): si el puerto lo tiene otro (otra maquina, otro
 * worktree o otro agente en la misma), no se reusa: se levanta otro en el puerto siguiente. Sin esto,
 * la prueba abre paginas de otro repo y falla por el entorno.
 */
const esNuestro = async (url: string): Promise<boolean> => {
  try {
    const r = await fetch(new URL('deno.json', url), { signal: AbortSignal.timeout(1500) });
    if (!r.ok) return false;
    const t = await r.text();
    await r.body?.cancel();
    return t.includes('iswc-ui-kit');
  } catch {
    return false;
  }
};

/**
 * El servidor vivo es NUESTRO (sirve este repo): si el puerto lo tiene otro (otra maquina, otro
 * worktree o otro agente en la misma), no se reusa: se levanta otro en el puerto siguiente. Sin esto,
 * la prueba abre paginas de otro repo y falla por el entorno.
 */
const esNuestro = async (url: string): Promise<boolean> => {
  try {
    const r = await fetch(new URL('deno.json', url), { signal: AbortSignal.timeout(1500) });
    if (!r.ok) return false;
    const t = await r.text();
    await r.body?.cancel();
    return t.includes('iswc-ui-kit');
  } catch {
    return false;
  }
};

export type Servidor = { base: string; apagar: () => Promise<void> };

export async function asegurarServidor(raiz: string): Promise<Servidor> {
  const externa = Deno.env.get('E2E_BASE_URL');
  if (externa) return { base: externa.replace(/\/?$/, '/'), apagar: async () => {} };
  const base0 = Number(Deno.env.get('E2E_PORT') ?? 8851);
  // El espejo local del CDN (para las maquinas sin red): si hace falta, el servidor tiene que ser el
  // propio (el que se reusa puede estar sirviendo otra app y no reescribir el CDN).
  const espejo = await prepararEspejo();
  if (espejo) console.log(`[e2e] espejo local del CDN (${espejo.bases.length} bases)`);
  for (let port = base0; port <= base0 + 50; port++) {
    const url = `http://127.0.0.1:${port}/`;
    if (await vivo(`${url}index.html`)) {
      // El servidor vivo tiene que ser NUESTRO (que sirva este repo): si el puerto lo tiene otro
      // (otra maquina, otro worktree u otro agente), no se reusa: se levanta otro en el puerto
      // siguiente. Sin esto, la prueba abre paginas de otro repo y falla por el entorno.
      if (!espejo && await esNuestro(url)) {
        console.log(`[e2e] reuso el servidor vivo en ${url} (no lo apago al final)`);
        return { base: url, apagar: async () => {} };
      }
      continue;
    }
    try {
      const ac = new AbortController();
      const srv = Deno.serve({ port, hostname: '127.0.0.1', signal: ac.signal, onListen: () => {} }, servirParaLasPruebas(espejo, raiz));
      console.log(`[e2e] servidor propio en ${url}`);
      return { base: url, apagar: async () => { ac.abort(); await srv.finished; } };
    } catch {
      /* puerto ocupado por otra cosa: el siguiente */
    }
  }
  throw new Error(`[e2e] sin puerto libre entre ${base0} y ${base0 + 50}`);
}
