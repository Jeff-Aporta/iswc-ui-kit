// @contexto INDICE.md · agents/skills/README.md
// sync-kit-skill.mjs — refresca la COPIA de la skill general del kit (`agents/specs/iswc/kit/`) al MISMO
// SHA del pin de la LIB.
//
//   deno task sync:kit-skill          # al SHA de src/js/iswc.ts (pin canonico): raw por SHA
//
// La LIB NO vendoriza el codigo del kit: las herramientas comunes (pruebas, cooldown, sync, pines) se
// consumen POR CDN con pin (alias `@iswc/pruebas`, `@iswc/test-cooldown`, `@iswc/sync-entregable`,
// `@iswc/pin-update` de `deno.json`). Lo unico que queda como copia es esta skill (documentacion del
// kit), fijada al pin y regenerada por este script.
//
// Siempre desde el CDN fijado a SHA, nunca desde un checkout local del kit (proyectos hermeticos):
// para probar un cambio del kit, se publica (push) y se sube el pin.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const REPO = 'Jeff-Aporta/is-webcomponents';
const pin = readFileSync(join(ROOT, 'src', 'js', 'iswc.ts'), 'utf8').match(/@([0-9a-f]{40})\//)?.[1];
if (!pin) {
  console.error('sync-kit-skill: src/js/iswc.ts no declara un pin de 40 hex');
  process.exit(2);
}

// La skill del kit vive en `agents/skills/iswc-base/` desde la migracion a `agents/`, pero los pines
// OLD (SHA anteriores) la sirven en `skills/iswc-base/`: se prueban las dos y se usa la que
// responde en ese pin. El mismo camino base se usa para reescribir los enlaces entre skills.
const BASES = ['agents/skills', 'skills'];
const baseSkills = await (async () => {
  for (const base of BASES) {
    const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${pin}/${base}/iswc-base/SKILL.md`, { method: 'HEAD' });
    if (r.ok) { await r.body?.cancel(); return base; }
    await r.body?.cancel();
  }
  return null;
})();
if (!baseSkills) {
  console.error(`sync-kit-skill: la skill del kit no responde en ${BASES.map((b) => `${REPO}@${pin}/${b}/iswc-base`).join(' ni en ')}`);
  process.exit(2);
}
const SKILL_KIT = ['SKILL.md', 'catalog.md', 'reference.md', 'PROMPT.md', 'tools/build.md', 'tools/local.md', 'tools/migrate.md', 'tools/runtime.md'];
const fijar = (md) => md
  .replaceAll('Jeff-Aporta/is-webcomponents', REPO)
  .replace(new RegExp(`(github\.com/${REPO}/(?:blob|tree))/main/`, 'g'), `$1/${pin}/`)
  .replace(new RegExp(`(raw\.githubusercontent\.com/${REPO})/main/`, 'g'), `$1/${pin}/`)
  .replace(/\]\(\.\.\/((?!catalog\.md|reference\.md|SKILL\.md|PROMPT\.md)[a-z0-9-]+\/[^)]*)\)/g, `](https://raw.githubusercontent.com/${REPO}/${pin}/${baseSkills}/$1)`);
for (const rel of SKILL_KIT) {
  let texto;
  const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${pin}/${baseSkills}/iswc-base/${rel}`);
  if (!r.ok) { console.warn(`[sync:kit-skill] sin ${baseSkills}/iswc-base/${rel} en ${pin.slice(0, 12)} (${r.status})`); continue; }
  texto = await r.text();
  const destino = join(ROOT, 'agents', 'specs', 'iswc', 'kit', rel);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, `<!-- Copia de ${baseSkills}/iswc-base/${rel} del kit ${REPO}@${pin}. No editar: se refresca con \`deno task sync:kit-skill\`. -->\n${fijar(texto)}`);
}

console.log(`[sync:kit-skill] ${SKILL_KIT.length} hojas de la skill <- is-webcomponents@${pin.slice(0, 12)}`);
