// Auditoría de contraste de todas las demos del kit (axe color-contrast) en oscuro, claro,
// oscuro+panda y claro+panda. Necesita la carpeta del repo servida (p. ej. en el 4300).
// Uso: deno run -A agents/auditoria/auditar-contraste.mjs --kit=<sha40> [--url=http://127.0.0.1:4300] [--lote=20] [--paletas=delfin,citrino,luna]
// Sale con código 1 si hay fallas; escribe agents/auditoria/contraste-resultado.json.
// Si la página no puede auditar (red caída: no carga el kit o axe-core), el lote se reporta
// como FALLIDO —no se cuelga esperando 600 s— y la corrida continúa con el lote siguiente.
import { chromium } from 'npm:playwright@^1.62.1';
import { usarLocal } from './_local.mjs';
const arg = Object.fromEntries(Deno.args.map((a) => a.replace(/^--/, '').split('=')));
const url = arg.url ?? 'http://127.0.0.1:4300', lote = +(arg.lote ?? 20), paletas = arg.paletas ?? 'delfin,citrino,luna';
const TOPE = +(arg.timeout ?? 300000);
const total = JSON.parse(await Deno.readTextFile(new URL('../../view/demo/manifest.json', import.meta.url))).length;
const nav = await chromium.launch();
const todo = {};
for (let desde = 0; desde < total; desde += lote) {
  const pag = await nav.newPage({ viewport: { width: 1280, height: 900 } });
  await usarLocal(pag, url, arg);
  try {
    await pag.goto(`${url}/agents/auditoria/contraste.html?kit=${arg.kit}&desde=${desde}&cuantos=${lote}&paletas=${paletas}`, { timeout: 120000 });
    await pag.waitForFunction(() => window.__resultado, null, { timeout: TOPE, polling: 1000 });
    const r = await pag.evaluate(() => window.__resultado);
    const e = await pag.evaluate(() => window.__errorAuditoria ?? null);
    Object.assign(todo, r);
    if (e) console.log(`lote ${desde}-${desde + lote}: auditoria no ejecutada → ${e}`);
    console.log(`lote ${desde}-${desde + lote}: ${Object.keys(r).length} fallas`);
  } catch (e) {
    console.log(`lote ${desde}: ERROR ${e.message.split('\n')[0]}`);
    todo[`lote ${desde}`] = ['error: ' + e.message.split('\n')[0]];
  }
  await pag.close();
}
await nav.close();
await Deno.writeTextFile(new URL('./contraste-resultado.json', import.meta.url), JSON.stringify(todo, null, 1));
console.log(`TOTAL ${Object.keys(todo).length} fallas`);
for (const [k, v] of Object.entries(todo)) console.log(`- ${k} → ${v.length}: ${v.slice(0, 4).join(' ')}`);
Deno.exit(Object.keys(todo).length ? 1 : 0);
