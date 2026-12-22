// Auditoría de posicionamiento de paneles flotantes (dropdown, select, combobox, menús, pickers,
// tooltips, popconfirm…): se abren con un clic real y se mide el panel contra su disparador.
// Uso: deno run -A agents/auditoria/auditar-posicion.mjs --kit=<sha40> [--url=http://127.0.0.1:4300]
import { chromium } from 'npm:playwright@^1.62.1';
import { usarLocal } from './_local.mjs';
const arg = Object.fromEntries(Deno.args.map((a) => a.replace(/^--/, '').split('=')));
const url = arg.url ?? 'http://127.0.0.1:4300';
const TAGS = (arg.tags ?? 'iswc-dropdown,iswc-select,iswc-combobox,iswc-context-menu,iswc-mega-menu,iswc-speed-dial,iswc-color-picker,iswc-date-input,iswc-date-picker,iswc-time-field,iswc-btn-ref,iswc-palette-selector,iswc-popconfirm,iswc-tooltip,iswc-opciones,iswc-mention').split(',');
const nav = await chromium.launch();
const informe = [];
for (const [vista, vp] of [['escritorio', { width: 1280, height: 800 }], ['movil', { width: 375, height: 740 }]]) {
  for (const tag of TAGS) {
    const pag = await nav.newPage({ viewport: vp });
    await usarLocal(pag, url, arg);
    await pag.goto(`${url}/agents/auditoria/contraste.html?kit=${arg.kit}&modo=montar&solo=${tag}`);
    try { await pag.waitForFunction(() => window.__montado, null, { timeout: 60000 }); } catch { informe.push({ vista, tag, error: 'no montó' }); await pag.close(); continue; }
    await pag.waitForTimeout(2500);
    const n = await pag.evaluate((t) => document.querySelectorAll(`main ${t}`).length, tag);
    for (let i = 0; i < Math.min(n, 4); i++) {
      for (const lugar of ['arriba', 'abajo']) {
        const r = await pag.evaluate(async ({ t, i, lugar }) => {
          const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
          const host = document.querySelectorAll(`main ${t}`)[i];
          document.querySelectorAll('[open]').forEach((e) => { try { if (e !== host && 'open' in e) e.open = false; } catch {} });
          // Disparador: slot trigger, part trigger/base, o el propio host.
          const sr = host.shadowRoot;
          const disp = host.querySelector('[slot=trigger]') ?? sr?.querySelector('[part~=trigger], [part~=base], button, input') ?? host;
          // Coloca el disparador cerca del borde para forzar (o no) el volteo.
          const rr = disp.getBoundingClientRect();
          const objetivo = lugar === 'arriba' ? 80 : innerHeight - rr.height - 40;
          scrollBy(0, rr.top - objetivo);
          await espera(250);
          if (t === 'iswc-tooltip') { disp.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true })); disp.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true })); disp.dispatchEvent(new FocusEvent('focusin', { bubbles: true })); }
          else if (t === 'iswc-context-menu') { const z = host.querySelector(':not([slot])') ?? host; const b = z.getBoundingClientRect(); z.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: b.left + 10, clientY: b.top + 10 })); }
          else disp.click();
          await espera(500);
          // Panel: lo visible más grande dentro del shadow (o en el top layer) que no sea el disparador.
          const cand = [];
          const recorrer = (raiz) => { for (const e of raiz.querySelectorAll('*')) { if (e.shadowRoot) recorrer(e.shadowRoot); const sel = e.matches('[role=listbox],[role=menu],[role=dialog],[role=tooltip],[part~=panel],[part~=listbox],[part~=popup],[part~=menu],[part~=body],dialog[open],[popover]'); if (sel) cand.push(e); } };
          if (sr) recorrer(sr);
          recorrer(host);
          const vis = cand.map((e) => ({ e, b: e.getBoundingClientRect() })).filter(({ e, b }) => b.width > 4 && b.height > 4 && getComputedStyle(e).visibility !== 'hidden' && !e.contains(disp) && !(disp.contains?.(e)));
          vis.sort((a, b) => b.b.width * b.b.height - a.b.width * a.b.height);
          const d = disp.getBoundingClientRect();
          if (!vis.length) return { abierto: false, disp: [d.left, d.top, d.width, d.height].map(Math.round) };
          const p = vis[0].b;
          const encima = p.bottom <= d.top + 2, debajo = p.top >= d.bottom - 2;
          const hueco = encima ? d.top - p.bottom : debajo ? p.top - d.bottom : -1;
          const alinea = Math.min(Math.abs(p.left - d.left), Math.abs(p.right - d.right), Math.abs((p.left + p.right) / 2 - (d.left + d.right) / 2));
          const fuera = { izq: Math.round(-p.left), der: Math.round(p.right - innerWidth), arr: Math.round(-p.top), aba: Math.round(p.bottom - innerHeight) };
          // Sigue al disparador al hacer scroll.
          const antes = { p: p.top, d: d.top };
          scrollBy(0, 40);
          await espera(350);
          const p2 = vis[0].e.getBoundingClientRect(), d2 = disp.getBoundingClientRect();
          const sigue = Math.abs((p2.top - antes.p) - (d2.top - antes.d)) < 3 || p2.width === 0;
          scrollBy(0, -40);
          return { abierto: true, panel: vis[0].e.tagName.toLowerCase() + '.' + (vis[0].e.getAttribute('part') ?? vis[0].e.className), lado: encima ? 'arriba' : debajo ? 'abajo' : 'encima-del-disparador', hueco: Math.round(hueco), alinea: Math.round(alinea), fuera, sigue, disp: [d.left, d.top, d.width, d.height].map(Math.round), caja: [p.left, p.top, p.width, p.height].map(Math.round) };
        }, { t: tag, i, lugar });
        const malo = [];
        if (r.abierto) {
          if (r.lado === 'encima-del-disparador' && tag !== 'iswc-context-menu') malo.push('tapa el disparador');
          if (r.hueco > 12) malo.push(`despegado ${r.hueco}px`);
          if (r.alinea > 6 && Object.values(r.fuera).every((v) => v < -2)) malo.push(`desalineado ${r.alinea}px`);
          if (Object.values(r.fuera).some((v) => v > 0)) malo.push('se sale de la pantalla ' + JSON.stringify(r.fuera));
          if (lugar === 'abajo' && r.lado === 'abajo' && r.fuera.aba > 0) malo.push('no voltea');
          if (!r.sigue) malo.push('no sigue al scroll');
        }
        informe.push({ vista, tag, i, lugar, ...r, malo });
        await pag.keyboard.press('Escape');
        await pag.waitForTimeout(200);
      }
    }
    await pag.close();
  }
}
await nav.close();
await Deno.writeTextFile(new URL('./posicion-resultado.json', import.meta.url), JSON.stringify(informe, null, 1));
const fallas = informe.filter((x) => x.malo?.length || x.error);
for (const x of fallas) console.log(`- ${x.vista} ${x.tag}#${x.i} (${x.lugar}): ${x.error ?? x.malo.join('; ')}  panel=${x.panel} caja=${x.caja} disp=${x.disp}`);
const sinAbrir = informe.filter((x) => x.abierto === false);
console.log(`sin abrir: ${[...new Set(sinAbrir.map((x) => x.tag))].join(', ')}`);
console.log(`TOTAL ${fallas.length} fallas de ${informe.length} mediciones`);
