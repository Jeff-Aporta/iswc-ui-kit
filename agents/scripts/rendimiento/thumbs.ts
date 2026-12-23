// @contexto INDICE.md · agents/scripts/rendimiento/thumbs.md
/**
 * thumbs.ts — generador de miniaturas para el build (transversal): por cada imagen de una carpeta escribe
 * sus variantes WebP `<nombre>-<ancho>.webp` (por defecto 160, 320 y 640), sin agrandar nunca la original.
 * Es la otra mitad de `src/js/rendimiento/imagen-perezosa.ts` (`srcsetDe` usa la misma convención).
 *
 *   deno run -A thumbs.ts <carpeta> [--anchos=160,320,640] [--calidad=72] [--paralelo=4] [--forzar] [--comprobar]
 *
 * Usa `ffmpeg` (gratis, en PATH). Es incremental: salta la variante si existe y es más nueva que la original.
 * `--comprobar` no escribe: sale con 1 si falta alguna variante (para el gate de la app).
 * Desde otra app, por CDN con el SHA pineado:
 *   deno run -A https://cdn.jsdelivr.net/gh/Jeff-Aporta/iswc-ui-kit@<sha>/agents/scripts/rendimiento/thumbs.ts img/p
 */

export const ANCHOS_DEFECTO = [160, 320, 640];
const EXT = /\.(webp|png|jpe?g|avif)$/i;

/** ¿Es ya una variante (`x-320.webp`) de los anchos dados? */
export function esVariante(nombre: string, anchos: number[] = ANCHOS_DEFECTO): boolean {
  const m = /-(\d+)\.webp$/i.exec(nombre);
  return !!m && anchos.includes(Number(m[1]));
}

/** Nombre de la variante: `foto.jpg` → `foto-320.webp`. */
export function variante(nombre: string, ancho: number): string {
  return `${nombre.replace(EXT, '')}-${ancho}.webp`;
}

/** Trabajo de una variante. */
export interface Trabajo {
  origen: string;
  destino: string;
  ancho: number;
}

/** El plan: por cada imagen original (no variante), una entrada por ancho. */
export function planificar(nombres: string[], anchos: number[] = ANCHOS_DEFECTO): Trabajo[] {
  return nombres
    .filter((n) => EXT.test(n) && !esVariante(n, anchos))
    .sort()
    .flatMap((n) => anchos.map((ancho) => ({ origen: n, destino: variante(n, ancho), ancho })));
}

/** Argumentos de ffmpeg para una variante (sin agrandar: `min(iw, ancho)`). */
export function argsFfmpeg(origen: string, destino: string, ancho: number, calidad = 72): string[] {
  return ['-y', '-loglevel', 'error', '-i', origen, '-vf', `scale='min(iw,${ancho})':-2`, '-c:v', 'libwebp', '-quality', String(calidad), '-compression_level', '6', destino];
}

async function mtime(ruta: string): Promise<number | null> {
  try {
    return (await Deno.stat(ruta)).mtime?.getTime() ?? 0;
  } catch {
    return null;
  }
}

/** Corre el plan sobre `carpeta`. Devuelve cuántas variantes escribió, saltó o faltan. */
export async function generar(carpeta: string, { anchos = ANCHOS_DEFECTO, calidad = 72, paralelo = 4, forzar = false, comprobar = false } = {}) {
  const nombres: string[] = [];
  for await (const e of Deno.readDir(carpeta)) if (e.isFile) nombres.push(e.name);
  const plan = planificar(nombres, anchos);
  const r = { escritas: 0, saltadas: 0, faltan: [] as string[], errores: [] as string[] };
  const pendientes: Trabajo[] = [];
  for (const t of plan) {
    const [mo, md] = await Promise.all([mtime(`${carpeta}/${t.origen}`), mtime(`${carpeta}/${t.destino}`)]);
    if (!forzar && md !== null && mo !== null && md >= mo) r.saltadas++;
    else if (comprobar && md !== null && !forzar) r.saltadas++;
    else pendientes.push(t);
  }
  if (comprobar) {
    r.faltan = pendientes.map((t) => t.destino);
    return r;
  }
  let i = 0;
  const obrero = async () => {
    while (i < pendientes.length) {
      const t = pendientes[i++]!;
      const out = await new Deno.Command('ffmpeg', { args: argsFfmpeg(`${carpeta}/${t.origen}`, `${carpeta}/${t.destino}`, t.ancho, calidad), stdout: 'null', stderr: 'piped' }).output();
      if (out.success) r.escritas++;
      else r.errores.push(`${t.destino}: ${new TextDecoder().decode(out.stderr).trim()}`);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, paralelo) }, obrero));
  return r;
}

if (import.meta.main) {
  const args = Deno.args;
  const carpeta = args.find((a) => !a.startsWith('--'));
  const opt = (k: string) => args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
  if (!carpeta) {
    console.error('uso: thumbs.ts <carpeta> [--anchos=160,320,640] [--calidad=72] [--paralelo=4] [--forzar] [--comprobar]');
    Deno.exit(2);
  }
  const r = await generar(carpeta, {
    anchos: opt('anchos')?.split(',').map(Number) ?? ANCHOS_DEFECTO,
    calidad: Number(opt('calidad') ?? 72),
    paralelo: Number(opt('paralelo') ?? 4),
    forzar: args.includes('--forzar'),
    comprobar: args.includes('--comprobar'),
  });
  console.log(`thumbs: ${r.escritas} escritas, ${r.saltadas} al día, ${r.faltan.length} faltan, ${r.errores.length} errores`);
  for (const f of r.faltan.slice(0, 20)) console.log(`  falta ${f}`);
  for (const e of r.errores.slice(0, 20)) console.error(`  ${e}`);
  Deno.exit(r.errores.length || r.faltan.length ? 1 : 0);
}
