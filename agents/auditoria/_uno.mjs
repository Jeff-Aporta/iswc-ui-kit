import { chromium } from 'npm:playwright@^1.62.1';
import { usarLocal } from './_local.mjs';
const arg = Object.fromEntries(Deno.args.map((a) => a.replace(/^--/, '').split('=')));
const url = arg.url ?? 'http://127.0.0.1:4300'; // --url=http://127.0.0.1:<puerto> sirviendo ESTE worktree
const nav = await chromium.launch(); const pag = await nav.newPage({ viewport: { width: 1280, height: 900 } });
await usarLocal(pag, url, arg);
await pag.goto(`${url}/agents/auditoria/contraste.html?kit=${arg.kit}&solo=${arg.solo}&paletas=${arg.paletas ?? 'delfin'}&abrir=0`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await pag.waitForFunction(() => window.__resultado, null, { timeout: 240000, polling: 500 });
const r = await pag.evaluate(() => window.__resultado);
const e = await pag.evaluate(() => window.__errorAuditoria ?? null);
if (e) console.log('AUDITORIA NO EJECUTADA:', e);
for (const [k, v] of Object.entries(r).slice(0, 40)) console.log(k.slice(-90), JSON.stringify(v).slice(0, 160));
console.log('TOTAL', Object.keys(r).length);
await nav.close();
