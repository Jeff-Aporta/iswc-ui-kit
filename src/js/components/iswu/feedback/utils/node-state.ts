// La lectura de `iswc-node-state/v1`, sin DOM. Lo que no viene (o viene mal) no se pinta: nunca un cero inventado.

import { type NodeActive, type NodeCounter, type NodeMachine, type NodeMeter, type NodeNote, type NodeStatus, type NodeView } from '../schemas.ts';

export type Limits = { cpu: number; ram: number; disk: number };

const STATUSES: readonly NodeStatus[] = ['up', 'stale', 'down', 'paused'];
const LAST_SEEN: Partial<Record<NodeStatus, string>> = { stale: 'Estas son sus últimas cifras.', down: 'No contesta. Estas son sus últimas cifras.' };
const GB = 2 ** 30;

type Bag = Record<string, unknown>;
const bag = (v: unknown): Bag => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Bag) : {});
const list = (v: unknown): Bag[] => (Array.isArray(v) ? v.map(bag) : []);
const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined);
const opt = <K extends string, V>(key: K, value: V | undefined): { [P in K]?: V } => (value === undefined || value === '' ? {} : ({ [key]: value } as { [P in K]?: V }));

/** Milisegundos desde 1970, segundos o fecha ISO. El cero es «no se sabe». */
function readDate(v: unknown): number | null {
  const ms = typeof v === 'number' ? (v < 1e11 ? v * 1000 : v) : typeof v === 'string' ? Date.parse(v) : Number.NaN;
  return Number.isFinite(ms) && ms > 0 ? ms : null;
}

function readActive(v: unknown): NodeActive | undefined {
  const a = bag(v);
  const value = num(a.value);
  return value === undefined ? undefined : { value, ...opt('limit', num(a.limit)), label: text(a.label) };
}

function readCounters(v: unknown): NodeCounter[] {
  return list(v).flatMap((c, i) => {
    const value = num(c.value);
    const label = text(c.label);
    return value === undefined || !label ? [] : [{ id: text(c.id) || `c${i}`, label, value, ...opt('of', num(c.of)), ...opt('hint', text(c.hint)) }];
  });
}

function readMachine(v: unknown): NodeMachine | undefined {
  const m = bag(v);
  const ram = bag(m.ram);
  const disk = bag(m.disk);
  const cpu = num(m.cpu);
  const out: NodeMachine = {
    ...(cpu === undefined ? {} : { cpu: Math.min(cpu, 100), ...opt('cores', num(m.cores) || undefined) }),
    ...(num(ram.used) !== undefined && num(ram.total) ? { ram: { used: num(ram.used)!, total: num(ram.total)! } } : {}),
    ...(num(disk.free) !== undefined && num(disk.total) ? { disk: { free: num(disk.free)!, total: num(disk.total)! } } : {}),
  };
  return Object.keys(out).length ? out : undefined;
}

function readNotes(v: unknown): NodeNote[] {
  return list(v).flatMap((n) => (text(n.text) ? [{ text: text(n.text), tone: n.tone === 'warn' || n.tone === 'bad' ? n.tone : 'info', ...opt('hint', text(n.hint)) }] : []));
}

/** El equipo, o `null` si no es un `iswc-node-state/v1` que se pueda pintar. */
export function readNode(raw: unknown): NodeView | null {
  const n = bag(raw);
  const id = text(n.id);
  const name = text(n.name);
  const status = n.status as NodeStatus;
  if (n.v !== 1 || !id || !name || !STATUSES.includes(status)) return null;
  const active = readActive(n.active);
  const machine = readMachine(n.machine);
  return {
    id, name, status,
    icon: text(n.icon),
    role: text(n.role),
    at: readDate(n.at),
    reason: status === 'up' ? '' : text(n.error) || LAST_SEEN[status] || '',
    ...(active ? { active } : {}),
    counters: readCounters(n.counters),
    ...(machine ? { machine } : {}),
    notes: readNotes(n.notes),
  };
}

const round = (v: number, digits = 1): string => v.toLocaleString('es-CO', { maximumFractionDigits: digits });

/** Las barras que se pueden pintar: CPU, RAM y disco, con su uso y si llegan al umbral. */
export function meterList(machine: NodeMachine | undefined, limits: Limits): NodeMeter[] {
  const { cpu, cores, ram, disk } = machine ?? {};
  const meter = (id: keyof Limits, label: string, value: string, pct: number): NodeMeter => ({ id, label, text: value, pct: Math.max(0, Math.min(100, pct)), high: pct >= limits[id] });
  return [
    ...(cpu === undefined ? [] : [meter('cpu', 'CPU', cores ? `${round((cores * cpu) / 100)}/${cores} núcleos` : `${round(cpu, 0)} %`, cpu)]),
    ...(ram ? [meter('ram', 'RAM', `${round(ram.used / GB)}/${round(ram.total / GB)} GB`, (100 * ram.used) / ram.total)] : []),
    ...(disk ? [meter('disk', 'Disco', `${round(disk.free / GB, 0)} GB libres de ${round(disk.total / GB, 0)}`, (100 * (disk.total - disk.free)) / disk.total)] : []),
  ];
}

/** «hace 3 min». Vacío si no hay fecha. */
export function ageText(at: number | null, now: number): string {
  if (at === null) return '';
  const s = Math.floor((now - at) / 1000);
  if (s < 5) return 'ahora mismo';
  if (s < 60) return `hace ${s} s`;
  if (s < 3600) return `hace ${Math.floor(s / 60)} min`;
  if (s < 86_400) return `hace ${Math.floor(s / 3600)} h`;
  return `hace ${Math.floor(s / 86_400)} d`;
}
