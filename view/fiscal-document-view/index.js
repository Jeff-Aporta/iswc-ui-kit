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
      cufe: 'CUFE-1234-ABCD-5678',
      xml_url: 'https://ejemplo.test/xml/F-001.xml',
      emitida_en: '2026-12-12 18:40',
    },
    {
      id: 'DOC-2',
      comanda_id: 'C-101',
      tipo: 'Factura electronica',
      folio: 'F-002',
      estado: 'anulado',
      cufe: 'CUFE-5678-EFGH-9012',
      xml_url: 'https://ejemplo.test/xml/F-002.xml',
      emitida_en: '2026-12-12 19:10',
    },
  ];
  await motor.limpiar('documento_fiscal');
  for (const fila of DOCUMENTOS) await motor.insertar('documento_fiscal', { ...fila });
  const DOCUMENTO = {
    id: 'DOC-1',
    tipo: 'Factura electronica',
    folio: 'F-001',
    estado: 'emitido',
    cufe: 'CUFE-1234-ABCD-5678',
    emitidaEn: '2026-12-12 18:40',
    xmlUrl: 'https://ejemplo.test/xml/F-001.xml',
    emisor: {
      nombre: 'Restaurante La Mesa',
      nit: '900123456-1',
      direccion: 'Calle 1 #2-3, Bogota',
      telefono: '3001234567',
      correo: 'facturacion@ejemplo.test',
    },
    receptor: { nombre: 'Ana Lopez', nit: 'CC 1.234.567' },
    items: [
      { id: 'I-1', descripcion: 'Almuerzo del dia', cantidad: 2, valorUnitario: 25000, impuesto: 19000 },
      { id: 'I-2', descripcion: 'Postre', cantidad: 1, valorUnitario: 8000, impuesto: 6080 },
    ],
  };
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
  for (const el of document.querySelectorAll('iswc-fiscal-document-view')) {
    el.addEventListener('iswc-fiscal-document-load', (e) => {
      anotar(`carga: ${e.detail.folio} · ${e.detail.cufe} · ${e.detail.estado}`);
    });
    el.addEventListener('iswc-fiscal-document-print', (e) => {
      anotar(`imprime: ${e.detail.folio} · ${e.detail.cufe}`);
    });
  }
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-qrcode');
    await L.observar();
    await L.load('iswc-fiscal-document-view');
  }
  await customElements.whenDefined('iswc-fiscal-document-view');
  const principal = document.querySelector('#principal');
  principal.document = { ...DOCUMENTO };
  await principal.actualizacionCompleta;
  const props = document.querySelector('#props');
  props.document = { ...DOCUMENTO, folio: 'F-900', cufe: 'CUFE-9000-ZZZZ' };
  await props.actualizacionCompleta;
  const anulado = document.querySelector('#anulado');
  anulado.document = { ...DOCUMENTO, id: 'DOC-2' };
  await anulado.actualizacionCompleta;
  globalThis.baseFiscal = BASE;
  globalThis.leerDocumentosFiscales = async () => await motor.listar('documento_fiscal');
  document.documentElement.dataset.fiscalDocumentViewReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
