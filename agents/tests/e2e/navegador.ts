// @contexto INDICE.md · agents/skills/README.md
// navegador.ts — el Chromium de las e2e del kit.
//
// Las páginas de prueba cargan el kit desde el CDN (por pin de SHA). Cuando el CDN resuelve a la
// máquina —el espejo local del kit en este entorno— su certificado no lo firma ninguna autoridad que
// el navegador conozca, así que el navegador se lanza con la excepción de ese certificado. Sin ella,
// ninguna página de prueba carga el kit y todas las e2e quedan en rojo por el entorno.
import { chromium, type Browser } from 'playwright';

/** Si el CDN del kit es el espejo local (resuelve a la máquina), el navegador necesita confiar en él. */
async function esEspejoLocal(): Promise<boolean> {
  try {
    const registros = await Deno.resolveDns('cdn.jsdelivr.net', 'A');
    return registros.some((r) => r === '127.0.0.1' || r === '::1');
  } catch {
    return false;
  }
}

/** El navegador de las e2e: Chromium headless (con el espejo local del CDN, si lo hay). */
export async function lanzarNavegador(): Promise<Browser> {
  const args = await esEspejoLocal() ? ['--ignore-certificate-errors'] : [];
  return await chromium.launch({ headless: true, args });
}
