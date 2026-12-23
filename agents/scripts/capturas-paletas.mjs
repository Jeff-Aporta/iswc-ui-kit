import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
const OUT = 'agents/evidencias/paletas';
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ headless: true });
const p = await b.newPage({ viewport: { width: 720, height: 420 } });
const errs = [];
p.on('pageerror', e => errs.push(e.message.slice(0,200)));
await p.goto('http://127.0.0.1:8861/view/segment-picker/index.html', {waitUntil:'load'});
await p.waitForFunction(() => !!document.querySelector('iswc-palette-selector')?.shadowRoot?.querySelector('[role="option"]'), null, {timeout:40000});
await p.waitForTimeout(1500);
const lista = await p.evaluate(async()=>{
  const r=await import('@jeff-aporta/iswc-base/styles/palette-registry.min.mjs');
  const todas=await (await fetch('/dist/cdn/palettes.json')).json();
  const sp=['uikit-neon-menta','uikit-noche-indigo','uikit-algodon','uikit-brasa','uikit-ciruela'].map(v=>{const q=todas.find(x=>x.value===v);const {init,variante,...rest}=q;return {...rest,value:'sp-'+v,label:q.label+' (sin perfil)'}});
  r.registrarPaletas('captura/uikit',[...todas,...sp]);
  await new Promise(x=>setTimeout(x,500));
  return [...todas.map(x=>x.value),...sp.map(x=>x.value)];
});
const fotos = [];
for (const v of lista) for (const t of ['light','dark']) {
  await p.evaluate(async([v,t])=>{const r=await import('@jeff-aporta/iswc-base/styles/palette-registry.min.mjs'); r.cambiarPaleta(v); document.documentElement.dataset.theme=t;},[v,t]);
  await p.waitForTimeout(120);
  const f = `${v}-${t}.jpg`;
  await p.screenshot({ path: `${OUT}/${f}`, type: 'jpeg', quality: 60 });
  fotos.push(f);
}
console.log(fotos.length, 'errs', errs.length, errs.slice(0,2));
await b.close();
