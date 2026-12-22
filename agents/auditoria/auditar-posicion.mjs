// Auditoría de posicionamiento de paneles flotantes (dropdown, select, combobox, menús, pickers,
// tooltips, popconfirm…): se abren COMO UN USUARIO (clic real, foco, hover, clic derecho, escribir)
// y se mide el PANEL VISIBLE contra su disparador.
//
// Reglas (las del encargo): el panel se pega a su disparador (hueco ≤ 12 px), queda alineado a su
// borde del lado por el que se abre (≤ 6 px), cabe en la pantalla, voltea si no cabe y sigue al scroll.
//
// Excepciones documentadas:
//   · `iswc-speed-dial` apila sus acciones SOBRE el FAB (es su diseño): el panel puede solaparlo,
//     pero no puede salirse de la pantalla ni quedar desalineado.
//   · `iswc-popconfirm` es un DIÁLOGO modal (no un panel anclado): no se audita aquí.
//
// Móvil (< 600 px): el panel puede ocupar el ancho útil con 8 px de margen; en ese caso no se exige
// alineación, pero sí que NO tape al disparador y que quepa en la pantalla.
//
// Uso: deno run -A agents/auditoria/auditar-posicion.mjs --kit=<sha40> [--url=http://127.0.0.1:4310]
//      [--tags=iswc-dropdown,iswc-select] [--json=salida.json]
import { chromium } from 'npm:playwright@^1.62.1';

const arg = Object.fromEntries(Deno.args.map((a) => a.replace(/^--/, '').split('=')));
const url = arg.url ?? 'http://127.0.0.1:4300';
const TAGS = (arg.tags ??
  'iswc-dropdown,iswc-select,iswc-combobox,iswc-context-menu,iswc-mega-menu,iswc-speed-dial,iswc-color-picker,iswc-date-input,iswc-date-picker,iswc-time-field,iswc-btn-ref,iswc-palette-selector,iswc-tooltip,iswc-opciones,iswc-mention').split(',')
  .map((t) => t.trim()).filter(Boolean);

/** Hueco máximo entre el panel y su disparador. */
const HUECO_MAX = 12;
/** Desalineación máxima del panel respecto al borde del disparador. */
const ALINEA_MAX = 6;
/** Por debajo de este ancho la vista es de móvil. */
const ANCHO_MOVIL = 600;

/**
 * Cómo se mide cada componente:
 *   · `trigger`: selectores (en cascada) del disparador dentro del host (Playwright atraviesa el shadow).
 *   · `ancla`: selectores del elemento contra el que se MIDE el panel (por defecto, el disparador).
 *   · `porId`: el disparador es el elemento con el id del atributo `for` del host (fuera del host).
 *   · `panel`: parts del panel visible; si no hay, se busca el elemento POSICIONADO por el componente.
 *   · `abrir`: cómo lo abre un usuario (el orden son intentos).
 *   · `solapa`: el panel puede solapar al disparador por diseño.
 *   · `punto`: el panel se ancla a un punto (clic derecho), no a un borde del disparador.
 *   · `pila`: el panel es una pila de acciones alrededor del disparador (su diseño): no se exige
 *     alinear bordes, solo que esté pegada y dentro de la pantalla.
 *   · `preparar`: propiedades que se ponen antes de abrir (el componente necesita datos para
 *     abrir su panel).
 *   · `skip`: no se audita (no es un panel anclado).
 */
const COMP = {
  'iswc-dropdown': { trigger: ['[slot=trigger]'], panel: ['menu'], abrir: ['clic'] },
  // El campo (base) es la caja visible con el borde; el disparador es el combobox de dentro.
  'iswc-select': { trigger: ['[part=trigger]'], ancla: '[part=base]', panel: ['listbox'], abrir: ['clic'] },
  'iswc-combobox': { trigger: ['[part=trigger]'], ancla: '[part=base]', panel: ['listbox'], abrir: ['clic'] },
  // El menú de contexto se ancla a un PUNTO (el clic derecho), no a un borde del disparador:
  // de él solo se exige que quepa en la pantalla.
  'iswc-context-menu': { trigger: [], porId: true, panel: ['panel'], abrir: ['contextmenu'], punto: true },
  'iswc-mega-menu': { trigger: ['[part=trigger]'], panel: ['panel'], abrir: ['clic'] },
  // Las acciones del dial se APILAN alrededor del FAB (arriba, abajo o al lado, según `direction`):
  // es su diseño, así que no se les exige alinear bordes con el FAB ni taparlo.
  'iswc-speed-dial': { trigger: ['[part=trigger]'], panel: ['actions'], abrir: ['clic'], solapa: true, pila: true },
  'iswc-color-picker': { trigger: ['[part=trigger]'], panel: ['panel'], abrir: ['clic'] },
  // El botón del calendario es lo que se pulsa; el panel se ancla al CAMPO (el ancla).
  'iswc-date-input': { trigger: ['[part=trigger]'], ancla: '[part=base]', panel: ['panel'], abrir: ['clic'] },
  // El <iswc-date-picker> suelto es el CALENDARIO en línea (no un panel flotante): su uso flotante
  // se audita a través del <iswc-date-input>, que lo monta en su panel.
  'iswc-date-picker': { skip: true },
  'iswc-time-field': { trigger: ['[part=trigger]'], ancla: '[part=base]', panel: ['panel'], abrir: ['clic'] },
  'iswc-btn-ref': { trigger: ['[part=base]'], panel: ['listbox'], abrir: ['clic'] },
  'iswc-palette-selector': { trigger: ['[part=trigger]'], panel: ['panel'], abrir: ['clic'] },
  'iswc-tooltip': { trigger: [], porId: true, panel: ['tooltip'], abrir: ['hover', 'focus'] },
  // El disparador de las opciones es un elemento de FUERA (el atributo `for`).
  'iswc-opciones': { trigger: [], porId: true, panel: ['panel'], abrir: ['clic'] },
  'iswc-mention': {
    trigger: ['input'],
    ancla: '[part=base]',
    panel: ['popup'],
    abrir: ['teclear', 'clic'],
    // El popup solo se abre si hay sugerencias: la auditoría se las pone (como la demo).
    preparar: { suggestions: { '@': ['Ana', 'Pedro', 'Sofía'] } },
  },
  'iswc-popconfirm': { skip: true },
};

// ── medición en la página ────────────────────────────────────────────────────────────────
/**
 * Devuelve el disparador marcado (`data-audit-trig`) y la lista de candidatos a panel que hay
 * dentro del host (visibles). El `dialog` modal a pantalla completa NO es el panel: el panel es el
 * menu/listbox/panel de dentro, que es lo que se mide.
 */
const EN_PAGINA = ({ tag, i, parts }) => {
  const host = document.querySelectorAll(`main ${tag}`)[i];
  if (!host) return { error: 'no hay host' };
  const acc = [];
  const caminar = (raiz) => {
    for (const e of raiz.querySelectorAll('*')) {
      acc.push(e);
      if (e.shadowRoot) caminar(e.shadowRoot);
    }
  };
  acc.push(host);
  if (host.shadowRoot) caminar(host.shadowRoot);
  for (const e of host.children) acc.push(e);

  // El disparador puede estar FUERA del host (un tooltip o un menú de contexto se anclan a un
  // elemento de la página) y dentro de un shadow: se busca en todo el documento por la marca.
  const marcados = [];
  const anclas = [];
  const buscar = (raiz) => {
    for (const e of raiz.querySelectorAll('*')) {
      if (e.hasAttribute('data-audit-trig')) marcados.push(e);
      if (e.hasAttribute('data-audit-anchor')) anclas.push(e);
      if (e.shadowRoot) buscar(e.shadowRoot);
    }
  };
  buscar(document);
  const disparador = marcados[0] ?? null;
  const ancla = anclas[0] ?? disparador;
  const alpha = (color) => {
    const m = /rgba?\(([^)]+)\)/.exec(color);
    if (!m) return 1;
    const partes = m[1].split(',').map((p) => parseFloat(p));
    return partes.length >= 4 ? partes[3] : 1;
  };
  // `contains` no cruza shadow roots: el interior del disparador (el boton de un iswc-button)
  // NO es parte del disparador para la medida, pero si esta dentro de el.
  const dentroDe = (raiz, el) => {
    if (raiz === el) return true;
    if (raiz.contains?.(el)) return true;
    for (const e of raiz.querySelectorAll('*')) {
      if (e.shadowRoot && dentroDe(e.shadowRoot, el)) return true;
    }
    return false;
  };
  const esTrigger = (e) => {
    for (const t of [disparador, ancla]) {
      if (!t) continue;
      if (dentroDe(t, e) || dentroDe(e, t)) return true;
    }
    return false;
  };
  const candidatos = acc.filter((e) => {
    if (e === host) return false;               // el host es la caja del componente, no el panel
    if (esTrigger(e)) return false;
    const r = e.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity || '1') < 0.05) return false;
    if (e.hasAttribute('hidden')) return false;
    return true;
  }).map((e) => {
    const cs = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    const dialog = e.tagName.toLowerCase() === 'dialog';
    return {
      nombre: e.tagName.toLowerCase() + (e.getAttribute('part') ? `[${e.getAttribute('part')}]` : ''),
      caja: { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height },
      area: r.width * r.height,
      tieneFondo: alpha(cs.backgroundColor) > 0.03 || cs.backgroundImage !== 'none',
      cubrePantalla: r.width >= innerWidth * 0.95 && r.height >= innerHeight * 0.95,
      // El componente posiciona el panel con `left`/`top` en línea: eso lo delata.
      posicionado: e.style.left !== '' || e.style.top !== '',
      // Un panel NO posicionado es una HOJA (el drawer de las opciones, el panel de móvil del
      // picker): cubre la pantalla a propósito y no se ancla a su disparador.
      hoja: e.style.left === '' && e.style.top === '',
      modal: dialog && (e.matches(':modal') || e.hasAttribute('open')),
      dialog,
      role: e.getAttribute('role') ?? '',
      part: e.getAttribute('part') ?? '',
    };
  });
  const d = ancla ? ancla.getBoundingClientRect() : null;
  return {
    disparador: d ? { left: d.left, top: d.top, right: d.right, bottom: d.bottom, width: d.width, height: d.height } : null,
    candidatos,
    viewport: { w: innerWidth, h: innerHeight },
  };
};

/**
 * Elige el panel: el POSICIONADO por el componente; si no hay, el part que diga la ficha; si no,
 * el mayor con fondo que no sea el modal a pantalla completa.
 */
function elegirPanel(candidatos, parts) {
  const base = candidatos.filter((c) => !c.cubrePantalla);
  const universo = base.length ? base : candidatos;
  const posicionados = universo.filter((c) => c.posicionado);
  for (const parte of parts ?? []) {
    const porPart = posicionados.filter((c) => c.part.split(/\s+/).includes(parte));
    if (porPart.length) return porPart.sort((a, b) => b.area - a.area)[0];
  }
  if (posicionados.length) return posicionados.sort((a, b) => b.area - a.area)[0];
  for (const parte of parts ?? []) {
    const porPart = universo.filter((c) => c.part.split(/\s+/).includes(parte));
    if (porPart.length) return porPart.sort((a, b) => b.area - a.area)[0];
  }
  const conFondo = universo.filter((c) => c.tieneFondo);
  if (conFondo.length) return conFondo.sort((a, b) => b.area - a.area)[0];
  return universo.length ? universo.sort((a, b) => b.area - a.area)[0] : null;
}

/** ¿El panel tapa al disparador? */
function tapa(p, d) {
  const solapaX = Math.min(p.right, d.right) - Math.max(p.left, d.left);
  const solapaY = Math.min(p.bottom, d.bottom) - Math.max(p.top, d.top);
  return solapaX > 2 && solapaY > 2;
}

/** Hueco entre el panel y el disparador, en la dirección en que el panel se abre. */
function hueco(p, d) {
  if (p.bottom <= d.top + 2) return Math.round(d.top - p.bottom);
  if (p.top >= d.bottom - 2) return Math.round(p.top - d.bottom);
  if (p.right <= d.left + 2) return Math.round(d.left - p.right);
  if (p.left >= d.right - 2) return Math.round(p.left - d.right);
  return -1;
}

/**
 * Desalineación respecto a los bordes del disparador, en el eje PERPENDICULAR al lado por el que
 * se abre el panel: si abre arriba o abajo, los bordes horizontales; si abre a un lado, los verticales.
 */
function alineacion(p, d, eje) {
  if (eje === 'y') {
    return Math.round(Math.min(
      Math.abs(p.top - d.top),
      Math.abs(p.bottom - d.bottom),
      Math.abs((p.top + p.bottom) / 2 - (d.top + d.bottom) / 2),
    ));
  }
  return Math.round(Math.min(
    Math.abs(p.left - d.left),
    Math.abs(p.right - d.right),
    Math.abs((p.left + p.right) / 2 - (d.left + d.right) / 2),
  ));
}

// ── recorrido ─────────────────────────────────────────────────────────────────────────────
const nav = await chromium.launch();
const informe = [];

for (const [vista, vp] of [['escritorio', { width: 1280, height: 800 }], ['movil', { width: 375, height: 740 }]]) {
  for (const tag of TAGS) {
    const comp = COMP[tag];
    if (comp?.skip) continue;
    const pag = await nav.newPage({ viewport: vp });
    await pag.goto(`${url}/agents/auditoria/contraste.html?kit=${arg.kit ?? ''}&modo=montar&solo=${tag}`);
    try {
      await pag.waitForFunction(() => window.__montado, null, { timeout: 60000 });
    } catch {
      informe.push({ vista, tag, error: 'no montó' });
      await pag.close();
      continue;
    }
    await pag.waitForTimeout(1500);

    const n = await pag.evaluate((t) => document.querySelectorAll(`main ${t}`).length, tag);
    for (let i = 0; i < Math.min(n, 4); i++) {
      const host = pag.locator(`main ${tag}`).nth(i);
      // Un componente deshabilitado no abre su panel: no es una falla de posición.
      if (await host.evaluate((el) => el.hasAttribute('disabled')).catch(() => false)) {
        informe.push({ vista, tag, i, omitido: 'deshabilitado' });
        continue;
      }
      // Un original que un playground oculta (p. ej. dentro de iswc-slots-pg, que pinta su copia) no se ve: no se mide.
      if (await host.evaluate((el) => { const r = el.getBoundingClientRect(); return r.width === 0 && r.height === 0; }).catch(() => false)) {
        informe.push({ vista, tag, i, omitido: 'oculto' });
        continue;
      }
      for (const lugar of ['arriba', 'abajo']) {
        const r = await medir(pag, tag, i, host, lugar, vp.height);
        informe.push({ vista, tag, i, lugar, ...r });
        await pag.keyboard.press('Escape');
        await pag.waitForTimeout(250);
      }
    }
    await pag.close();
  }
}
await nav.close();

// La salida va a la ruta pedida (relativa al directorio de trabajo) o, si no, al lado del script.
const salida = arg.json
  ? (arg.json.startsWith('/') || /^[A-Za-z]:/.test(arg.json) ? arg.json : `${Deno.cwd()}/${arg.json}`)
  : new URL('./posicion-resultado.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
await Deno.writeTextFile(salida, JSON.stringify(informe, null, 1));

const fallas = informe.filter((x) => x.malo?.length || x.error);
for (const x of fallas) {
  console.log(`- ${x.vista} ${x.tag}#${x.i} (${x.lugar}): ${x.error ?? x.malo.join('; ')}  panel=${x.panel} caja=${x.caja ? JSON.stringify(x.caja) : ''} disp=${x.disp ? JSON.stringify(x.disp) : ''}`);
}
const sinAbrir = informe.filter((x) => x.abierto === false && !x.omitido);
console.log(`sin abrir: ${[...new Set(sinAbrir.map((x) => `${x.tag}(${x.modo ?? '?'})`))].join(', ')}`);
console.log(`TOTAL ${fallas.length} fallas de ${informe.length} mediciones`);

/** Una medición: abre el panel como un usuario, lo mide y lo sigue por el scroll. */
async function medir(pag, tag, i, host, lugar, alto) {
  const malos = [];
  const comp = COMP[tag] ?? {};
  const trigger = await triggerDe(host, comp);
  if (!trigger) return { abierto: false, modo: 'sin-disparador', malo: ['no hay disparador'] };
  // El ancla es el elemento contra el que se mide el panel (por defecto, el disparador).
  const ancla = await anclaDe(host, comp) ?? trigger;
  if (comp.preparar) {
    await host.evaluate((el, prep) => {
      for (const [k, v] of Object.entries(prep)) el[k] = v;
    }, comp.preparar).catch(() => {});
  }

  // Se coloca el disparador cerca del borde (arriba o abajo) para forzar (o no) el volteo.
  const cajaTrig = await trigger.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top, height: r.height };
  });
  const objetivo = lugar === 'arriba' ? 80 : alto - cajaTrig.height - 40;
  await pag.evaluate((y) => scrollBy(0, y), cajaTrig.top - objetivo);
  await pag.waitForTimeout(300);

  // Apertura como usuario.
  let modo = 'ninguno';
  let errorApertura = '';
  for (const intento of comp.abrir ?? ['clic', 'hover']) {
    await cerrar(pag);
    await trigger.evaluate((el) => el.setAttribute('data-audit-trig', ''));
    await ancla.evaluate((el) => el.setAttribute('data-audit-anchor', '')).catch(() => {});
    if (intento === 'clic') await trigger.click({ timeout: 4000 }).catch((e) => { errorApertura = String(e).split('\n')[0]; });
    else if (intento === 'hover') {
      await trigger.hover({ timeout: 4000 }).catch(() => {});
      await pag.waitForTimeout(900);
    } else if (intento === 'focus') {
      await trigger.focus({ timeout: 4000 }).catch(() => {});
      await pag.waitForTimeout(700);
    } else if (intento === 'contextmenu') {
      await trigger.click({ button: 'right', timeout: 4000 }).catch(() => {});
    } else if (intento === 'teclear') {
      await trigger.click({ timeout: 4000 }).catch(() => {});
      await pag.keyboard.type('@', { delay: 60 });
    }
    await pag.waitForTimeout(700);
    const estado = await medirEnPagina(pag, tag, i, comp.panel);
    if (estado.candidatos.length) {
      modo = intento;
      break;
    }
  }

  const estado = await medirEnPagina(pag, tag, i, comp.panel);
  if (!estado.disparador || !estado.candidatos.length) {
    return { abierto: false, modo, malo: ['no abrió'], errorApertura };
  }
  const panel = elegirPanel(estado.candidatos, comp.panel);
  if (!panel) return { abierto: false, modo, malo: ['no encontró panel'] };

  const p = panel.caja;
  const d = estado.disparador;
  const encima = p.bottom <= d.top + 2;
  const debajo = p.top >= d.bottom - 2;
  const lado = encima ? 'arriba' : debajo ? 'abajo' : p.right <= d.left + 2 ? 'izquierda' : p.left >= d.right - 2 ? 'derecha' : 'encima-del-disparador';
  const gap = hueco(p, d);
  // El lado por el que se abre: arriba/abajo es el EJE vertical del disparador (se compara en X);
  // a un lado, se compara en Y. Un panel que se abre DE COSTADO sin que el componente lo pida es
  // un panel mal colocado: se despega del borde del disparador.
  const lateral = lado === 'izquierda' || lado === 'derecha';
  const declaradoLateral = /^(left|right)/.test((await host.getAttribute('placement').catch(() => null)) ?? '');
  const alinea = alineacion(p, d, lateral ? 'y' : 'x');
  const fuera = { izq: Math.round(-p.left), der: Math.round(p.right - estado.viewport.w), arr: Math.round(-p.top), aba: Math.round(p.bottom - estado.viewport.h) };
  const movil = estado.viewport.w < ANCHO_MOVIL;
  // En móvil el panel puede ocupar el ancho útil con 8 px de margen: ahí la alineación no se exige
  // (el panel es más ancho que el disparador y no puede pegarse a su borde sin salirse).
  const anchoUtil = movil && (p.width >= estado.viewport.w - 40 || (p.left <= 10 && p.right >= estado.viewport.w - 10));

  // Sigue al disparador al hacer scroll (los paneles en el top layer no se mueven: no se exige).
  let sigue = true;
  if (!panel.modal) {
    const antes = { p: p.top, d: d.top };
    await pag.evaluate(() => scrollBy(0, 40));
    await pag.waitForTimeout(400);
    const tras = await medirEnPagina(pag, tag, i, comp.panel);
    const panel2 = elegirPanel(tras.candidatos, comp.panel);
    if (panel2 && tras.disparador) {
      const dp = panel2.caja.top - antes.p;
      const dd = tras.disparador.top - antes.d;
      sigue = Math.abs(dp - dd) < 3 || panel2.caja.width === 0;
    }
    await pag.evaluate(() => scrollBy(0, -40));
    await pag.waitForTimeout(200);
  }

  if (tapa(p, d) && !comp.solapa && !comp.punto && !panel.hoja) malos.push('tapa el disparador');
  if (lateral && !declaradoLateral && !comp.solapa && !comp.pila) malos.push('se abre de costado');
  if (gap > HUECO_MAX && !comp.punto && !panel.hoja) malos.push(`despegado ${gap}px`);
  if (alinea > ALINEA_MAX && !comp.punto && !comp.pila && !panel.hoja && !anchoUtil && Object.values(fuera).every((v) => v < -2)) malos.push(`desalignado ${alinea}px`);
  if (Object.values(fuera).some((v) => v > 0)) malos.push('se sale de la pantalla ' + JSON.stringify(fuera));
  if (lugar === 'abajo' && lado === 'abajo' && fuera.aba > 0 && !panel.hoja) malos.push('no voltea');
  if (!sigue) malos.push('no sigue al scroll');

  return {
    abierto: true,
    modo,
    panel: panel.nombre,
    lado,
    hueco: gap,
    alinea,
    fuera,
    sigue,
    disp: [d.left, d.top, d.width, d.height].map(Math.round),
    caja: [p.left, p.top, p.width, p.height].map(Math.round),
    malo: malos,
  };
}

/**
 * El disparador de un componente: el `for` (elemento de fuera), su part o el control pulsable más visible.
 */
async function triggerDe(host, comp) {
  if (comp.porId) {
    const forAttr = await host.getAttribute('for');
    if (forAttr) {
      // El `for` puede ser un id (tooltip) o un selector (menú de contexto).
      for (const sel of [forAttr.startsWith('#') || forAttr.startsWith('.') ? forAttr : `[id=${JSON.stringify(forAttr)}]`]) {
        const fuera = host.page().locator(sel).first();
        if (await fuera.count().catch(() => 0) && await fuera.isVisible().catch(() => false)) return fuera;
      }
    }
  }
  const lista = [...(comp.trigger ?? []), '[slot=trigger]', '[part~=trigger]', '[part~=base]', '[role=combobox]', 'button', 'input', 'textarea', '[tabindex]:not([tabindex="-1"])'];
  for (const sel of lista) {
    const loc = host.locator(sel);
    const c = await loc.count().catch(() => 0);
    for (let k = 0; k < c; k++) {
      const el = loc.nth(k);
      if (await el.isVisible().catch(() => false)) return el;
    }
  }
  return null;
}

/** El ancla: el elemento contra el que se mide el panel (por defecto, el disparador). */
async function anclaDe(host, comp) {
  if (!comp.ancla) return null;
  const loc = host.locator(comp.ancla);
  const c = await loc.count().catch(() => 0);
  for (let k = 0; k < c; k++) {
    const el = loc.nth(k);
    if (await el.isVisible().catch(() => false)) return el;
  }
  return null;
}

/** Cierra lo que haya abierto (Escape) y cierra los dialogos modales. */
async function cerrar(pag) {
  await pag.keyboard.press('Escape');
  // El ratón se aparta del disparador: si no, el hover NO vuelve a dispararse al reintentar.
  await pag.mouse.move(0, 0).catch(() => {});
  await pag.waitForTimeout(200);
  await pag.evaluate(() => {
    // Las marcas viven dentro de shadow roots: se quitan de todo el árbol.
    const quitar = (raiz) => {
      for (const e of raiz.querySelectorAll('*')) {
        e.removeAttribute('data-audit-trig');
        e.removeAttribute('data-audit-anchor');
        if (e.shadowRoot) quitar(e.shadowRoot);
      }
    };
    quitar(document);
    for (const e of document.querySelectorAll('dialog[open]')) {
      try {
        e.close();
      } catch {}
    }
  });
  await pag.waitForTimeout(200);
}

/** Mide el disparador y los candidatos a panel. */
async function medirEnPagina(pag, tag, i, parts) {
  return await pag.evaluate(EN_PAGINA, { tag, i, parts });
}
