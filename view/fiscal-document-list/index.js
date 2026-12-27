// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-demo-fiscal';
  const ENTIDADES = [
    {
      plural: 'documento_fiscal',
      singular: 'documento_fiscal',
      schema: {
        columns: {
          id: { type: 'string', pk: true, length: 40 },
          comanda_id: { type: 'string', length: 40 },
          tipo: { type: 'string', length: 20 },
          folio: { type: 'string', length: 40 },
          estado: { type: 'string', length: 20 },
          cufe: { type: 'string', length: 64 },
          xml_url: { type: 'string', length: 240 },
          emitida_en: { type: 'string', length: 40 },
          total: { type: 'int' },
        },
      },
    },
  ];
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
  await motor.abrir();
  const DOCUMENTOS = [
    {
      id: 'DOC-1',
      comanda_id: 'C-100',
      tipo: 'Factura electronica',
      folio: 'F-001',
      estado: 'emitido',
      cufe: 'CUFE-1234-ABCD-0001',
      xml_url: 'https://ejemplo.test/xml/F-001.xml',
      emitida_en: '2026-12-10 10:00',
      total: 83080,
    },
    {
      id: 'DOC-2',
      comanda_id: 'C-101',
      tipo: 'Nota de credito',
      folio: 'F-002',
      estado: 'anulado',
      cufe: 'CUFE-1234-ABCD-0002',
      xml_url: 'https://ejemplo.test/xml/F-002.xml',
      emitida_en: '2026-12-11 12:30',
      total: 45000,
    },
    {
      id: 'DOC-3',
      comanda_id: 'C-102',
      tipo: 'Factura electronica',
      folio: 'F-003',
      estado: 'emitido',
      cufe: 'CUFE-1234-ABCD-0003',
      xml_url: 'https://ejemplo.test/xml/F-003.xml',
      emitida_en: '2026-12-12 18:40',
      total: 61000,
    },
    {
      id: 'DOC-4',
      comanda_id: 'C-103',
      tipo: 'Factura electronica',
      folio: 'F-004',
      estado: 'pendiente',
      cufe: 'CUFE-1234-ABCD-0004',
      xml_url: 'https://ejemplo.test/xml/F-004.xml',
      emitida_en: '2026-12-13 09:05',
      total: 25000,
    },
  ];
  await motor.limpiar('documento_fiscal');
  for (const fila of DOCUMENTOS) await motor.insertar('documento_fiscal', { ...fila });
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const el of document.querySelectorAll('iswc-fiscal-document-list')) {
    el.addEventListener('iswc-fiscal-document-list-load', (e) => {
      anotar(`carga: ${e.detail.total} documentos · ${e.detail.visibles} visibles`);
    });
    el.addEventListener('iswc-fiscal-document-filter', (e) => {
      anotar(`filtro: ${e.detail.desde || 'sin fecha'} · ${e.detail.tipo || 'todos los tipos'} · ${e.detail.estado || 'todos los estados'} · ${e.detail.visibles} visibles`);
    });
    el.addEventListener('iswc-fiscal-document-select', (e) => {
      anotar(`selecciona: ${e.detail.folio} · ${e.detail.estado}`);
    });
  }
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-fiscal-document-list');
    await L.observar();
  }
  await customElements.whenDefined('iswc-fiscal-document-list');
  const principal = document.querySelector('#principal');
  await principal.actualizacionCompleta;
  const props = document.querySelector('#props');
  props.documents = [
    { id: 'DOC-9', folio: 'F-900', tipo: 'Factura electronica', estado: 'emitido', emitidaEn: '2026-12-14 08:00', total: 12000 },
  ];
  await props.actualizacionCompleta;
  const filtrado = document.querySelector('#filtrado');
  await filtrado.actualizacionCompleta;
  globalThis.baseFiscal = BASE;
  globalThis.leerDocumentosFiscales = async () => await motor.listar('documento_fiscal');
  document.documentElement.dataset.fiscalDocumentListReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
