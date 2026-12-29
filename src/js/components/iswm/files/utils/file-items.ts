// @contexto src/js/components/iswm/files/file-explorer.md
/** file-items.ts — leer, agrupar y rotular los archivos del explorador. Sin DOM. */
import { FILE_KINDS, type ExplorerFile, type ExplorerSize, type ExplorerKind } from '../schemas.ts';

const text = (v: unknown): string => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
const num = (v: unknown): number => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
const rec = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' ? v as Record<string, unknown> : {});

/** Solo direcciones que un enlace o una imagen puede abrir sin riesgo. */
const link = (v: unknown): string => (/^(https?:|blob:|data:image\/|\.{0,2}\/)/i.test(text(v)) ? text(v) : '');

/** La clase por su MIME, cuando no la dicen. */
export function kindOf(mime: string): ExplorerKind {
  const head = mime.split('/')[0];
  return head === 'image' || head === 'audio' || head === 'video' ? head : 'document';
}

/** La extensión de un archivo: la de su MIME o, si no lo dicen, la de su nombre o dirección. */
export function formatOf(mime: string, path = ''): string {
  const sub = /^[a-z]+\/([a-z0-9]+)(?:[;+]|$)/i.exec(mime.trim())?.[1] ?? /\.([a-z0-9]{2,5})(?:[?#]|$)/i.exec(path)?.[1] ?? '';
  return sub.toUpperCase().replace(/^JPEG$/, 'JPG');
}

/** Lo que llega de fuera, limpio y sin repetidos (una página puede solaparse con la anterior). */
export function readFiles(list: readonly unknown[]): ExplorerFile[] {
  const out = new Map<string, ExplorerFile>();
  for (const item of list) {
    const o = rec(item);
    const id = text(o['id']);
    if (!id) continue;
    const mime = text(o['mime']);
    const kind = text(o['kind']) as ExplorerKind;
    const sizes: ExplorerSize[] = (Array.isArray(o['sizes']) ? o['sizes'] : []).map(rec).map((s) => ({ name: text(s['name']), format: formatOf(text(s['mime']), text(s['url'])), width: num(s['width']), height: num(s['height']), bytes: num(s['bytes']), url: link(s['url']) }));
    out.set(id, {
      id, mime, sizes, name: text(o['name']) || id, kind: FILE_KINDS.includes(kind) ? kind : kindOf(mime), bytes: num(o['bytes']), date: text(o['date']),
      url: link(o['url']), thumb: link(o['thumb']), owner: text(o['owner']), note: text(o['note']), removable: o['removable'] === true,
    });
  }
  return [...out.values()];
}

/** `1.5 MB`: con un decimal solo si aporta. */
export function sizeLabel(bytes: number, locale = 'es'): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let n = Math.max(0, bytes), i = 0;
  while (n >= 1024 && i < units.length - 1) n /= 1024, i++;
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: n < 10 && i ? 1 : 0 }).format(n)} ${units[i]}`;
}

/** Los archivos por mes, sin reordenar: los de un mismo mes que llegan seguidos van juntos. */
export function byMonth(files: readonly ExplorerFile[], locale = 'es'): { key: string; label: string; files: ExplorerFile[] }[] {
  const groups: { key: string; label: string; files: ExplorerFile[] }[] = [];
  for (const f of files) {
    const d = new Date(f.date);
    const month = Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${d.getMonth()}`;
    const last = groups.at(-1);
    if (last?.key.startsWith(`${month}#`)) last.files.push(f);
    else groups.push({ key: `${month}#${groups.length}`, label: month ? new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(d) : '', files: [f] });
  }
  return groups;
}
