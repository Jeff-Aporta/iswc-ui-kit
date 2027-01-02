// @contexto INDICE.md · src/js/components/iswu/feedback/node-card.md
// node-card.test.ts — salud de la tarjeta de un equipo: la lectura de `iswc-node-state/v1`, sin DOM.
//
//   W-NCD-F1  la pieza está registrada y tiene sus cuatro archivos.
//   W-NCD-F2  lo que no es `iswc-node-state/v1` (versión, id, nombre o estado) no se pinta.
//   W-NCD-F3  lo que no viene, o viene mal, no se convierte en cero.
//   W-NCD-F4  cada barra calcula su uso y solo se marca al llegar a su umbral.
//   W-NCD-F5  la edad del dato se escribe en corto y sin fecha no se inventa.
//   W-NCD-F6  un dato viejo o caído siempre dice por qué.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { APP_TAGS, RUTAS } from '../../../src/js/kit-tags.ts';
import { ageText, meterList, readNode } from '../../../src/js/components/iswu/feedback/utils/node-state.ts';

const CARPETA = 'js/components/iswu/feedback';
const GB = 2 ** 30;
const BASE = { v: 1, id: 'norte', name: 'Taller norte', status: 'up' };
const LIMITES = { cpu: 95, ram: 90, disk: 90 };

export default definirPruebas([
  {
    nombre: 'W-NCD-F1 la tarjeta de equipo esta registrada y tiene los cuatro archivos',
    categoria: 'what',
    async correr({ expect }) {
      const galeria = await Deno.readTextFile('view/demo/manifest.json');
      expect('está en APP_TAGS', APP_TAGS.includes('iswc-node-card'));
      expect('tiene ruta', RUTAS['iswc-node-card'] === `${CARPETA}/node-card`, String(RUTAS['iswc-node-card']));
      expect('está en la galería', galeria.includes('"iswc-node-card"'));
      for (const ext of ['ts', 'scss', 'md', 'json']) expect(`node-card.${ext}`, existsSync(join('src', CARPETA, `node-card.${ext}`)), 'no existe');
    },
  },
  {
    nombre: 'W-NCD-F2 lo que no es un estado de equipo version 1 no se pinta',
    categoria: 'what',
    correr({ expect }) {
      expect('el mínimo vale', readNode(BASE)?.name === 'Taller norte');
      for (const [que, malo] of Object.entries({ nada: null, texto: 'x', lista: [], version: { ...BASE, v: 2 }, sinId: { ...BASE, id: '' }, sinNombre: { ...BASE, name: undefined }, estado: { ...BASE, status: 'ok' } })) {
        expect(`${que}: nulo`, readNode(malo) === null, JSON.stringify(readNode(malo)));
      }
    },
  },
  {
    nombre: 'W-NCD-F3 lo que no viene o viene mal no se vuelve un cero',
    categoria: 'what',
    correr({ expect }) {
      const n = readNode(BASE);
      expect('sin actividad, sin máquina y listas vacías', n !== null && !n.active && !n.machine && n.counters.length === 0 && n.notes.length === 0, JSON.stringify(n));
      const m = readNode({ ...BASE, active: { label: 'agentes' }, counters: [{ id: 'a', label: 'en cola' }, { id: 'b', label: 'hechos', value: 0 }, { id: 'c', value: 3 }, null, { id: 'd', label: 'de', value: 5, of: null }], machine: { cores: 4, cpu: null, ram: { used: 1 }, disk: { free: 1, total: 0 } }, notes: [{ tone: 'bad' }, { text: 'Sin cupo', tone: 'raro' }] });
      expect('sin valor no hay actividad', !m?.active);
      expect('quedan los contadores con valor y nombre, y el cero de verdad', m?.counters.map((c) => `${c.id}:${c.value}:${c.of ?? '-'}`).join() === 'b:0:-,d:5:-', JSON.stringify(m?.counters));
      expect('sin ninguna medida no hay máquina', !m?.machine, JSON.stringify(m?.machine));
      expect('la nota sin texto no entra y el tono raro es informativo', m?.notes.length === 1 && m.notes[0]!.tone === 'info', JSON.stringify(m?.notes));
    },
  },
  {
    nombre: 'W-NCD-F4 cada barra calcula su uso y se marca solo al llegar a su umbral',
    categoria: 'what',
    correr({ expect }) {
      const maquina = readNode({ ...BASE, machine: { cores: 8, cpu: 95, ram: { used: 14 * GB, total: 16 * GB }, disk: { free: 40 * GB, total: 400 * GB } } })!.machine;
      const barras = meterList(maquina, LIMITES);
      expect('tres barras, en orden', barras.map((b) => b.id).join() === 'cpu,ram,disk', barras.map((b) => b.id).join());
      expect('porcentajes de uso', barras.map((b) => Math.round(b.pct)).join() === '95,88,90', barras.map((b) => b.pct).join());
      expect('marcadas las que llegan', barras.map((b) => b.high).join() === 'true,false,true', barras.map((b) => b.high).join());
      expect('las cifras', barras.map((b) => b.text).join(' | ') === '7,6/8 núcleos | 14/16 GB | 40 GB libres de 400', barras.map((b) => b.text).join(' | '));
      expect('el umbral se cambia', meterList(maquina, { ...LIMITES, ram: 80 })[1]!.high);
      expect('sin núcleos, la CPU va en por ciento y solo salen las que vienen', meterList(readNode({ ...BASE, machine: { cpu: 12.4 } })!.machine, LIMITES).map((b) => `${b.id} ${b.text}`).join() === 'cpu 12 %', 'otra cosa');
    },
  },
  {
    nombre: 'W-NCD-F5 la edad del dato se escribe en corto y sin fecha no se inventa',
    categoria: 'what',
    correr({ expect }) {
      const ahora = Date.parse('2030-01-02T12:00:00Z');
      const edades = [500, 12_000, 185_000, 2 * 3600_000 + 5, 72 * 3600_000].map((ms) => ageText(ahora - ms, ahora));
      expect('escalones', edades.join('|') === 'ahora mismo|hace 12 s|hace 3 min|hace 2 h|hace 3 d', edades.join('|'));
      expect('sin fecha no dice nada', ageText(null, ahora) === '');
      expect('acepta ISO, milisegundos y segundos', [readNode({ ...BASE, at: '2030-01-02T12:00:00Z' }), readNode({ ...BASE, at: ahora }), readNode({ ...BASE, at: ahora / 1000 })].every((n) => n?.at === ahora));
      expect('el cero y la basura no son fecha', [0, 'ayer', undefined].every((at) => readNode({ ...BASE, at })?.at === null));
    },
  },
  {
    nombre: 'W-NCD-F6 un dato viejo o caido siempre dice por que',
    categoria: 'what',
    correr({ expect }) {
      expect('viejo, sin explicación', readNode({ ...BASE, status: 'stale' })?.reason === 'Estas son sus últimas cifras.');
      expect('caído, sin explicación', readNode({ ...BASE, status: 'down' })?.reason === 'No contesta. Estas son sus últimas cifras.');
      expect('con la suya', readNode({ ...BASE, status: 'down', error: 'Apagado por mantenimiento' })?.reason === 'Apagado por mantenimiento');
      expect('al día no explica nada', readNode(BASE)?.reason === '');
    },
  },
]);
