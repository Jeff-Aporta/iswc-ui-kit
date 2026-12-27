// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-table-chip';
  const COLUMNAS = {
    id: { type: 'string', pk: true, length: 40 },
    numero: { type: 'string', length: 20 },
    capacidad: { type: 'int' },
    comensales: { type: 'int' },
    sector: { type: 'string', length: 40 },
    estado: { type: 'string', length: 20 },
  };
  const ENTIDADES = [{ plural: 'mesas', singular: 'mesa', schema: { columns: { ...COLUMNAS } } }];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const MESAS = [
    { id: 'm1', numero: '1', capacidad: 2, comensales: 0, sector: 'terraza', estado: 'libre' },
    { id: 'm2', numero: '2', capacidad: 4, comensales: 3, sector: 'terraza', estado: 'ocupada' },
    { id: 'm3', numero: '3', capacidad: 4, comensales: 0, sector: 'terraza', estado: 'reservada' },
    { id: 'm4', numero: '4', capacidad: 6, comensales: 0, sector: 'barra', estado: 'libre' },
    { id: 'm5', numero: '5', capacidad: 6, comensales: 2, sector: 'barra', estado: 'ocupada' },
    { id: 'm6', numero: '6', capacidad: 8, comensales: 0, sector: 'barra', estado: 'reservada' },
  ];
  const sembradas = await motor.listar('mesas');
  if (!sembradas.length) {
    for (const mesa of MESAS) {
      await motor.insertar('mesas', { ...mesa });
    }
  }
  const log = document.getElementById('log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-table-chip');
  await L.observar();
  const salon = document.querySelector('#mesas');
  for (const mesa of MESAS) {
    const chip = document.createElement('iswc-table-chip');
    chip.setAttribute('base', BASE);
    chip.setAttribute('mesa', mesa.id);
    chip.setAttribute('data-mesa', mesa.id);
    chip.addEventListener('iswc-table-chip-select', (e) => {
      anotar(`elegida: ${e.detail.numero} · ${e.detail.estado} · sector ${e.detail.sector} · ${e.detail.capacidad} comensales`);
    });
    salon.appendChild(chip);
  }
  globalThis.baseTableChip = BASE;
  globalThis.mesasTableChip = MESAS;
  globalThis.leerMesasTableChip = async () => await motor.listar('mesas');
  const esperarPastillas = async () => {
    for (let intento = 0; intento < 100; intento += 1) {
      const chips = Array.from(document.querySelectorAll('#mesas iswc-table-chip'));
      const listas = chips.filter((chip) => {
        const sombra = chip.shadowRoot;
        const numero = sombra?.querySelector('.numero')?.textContent?.trim() ?? '';
        return numero !== '';
      });
      if (chips.length === MESAS.length && listas.length === chips.length) return true;
      await new Promise((r) => setTimeout(r, 100));
    }
    return false;
  };
  await esperarPastillas();
  document.documentElement.dataset.tableChipReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
