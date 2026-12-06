// mock-admin.mjs — genera un JSON de `admin.json?app=<app>` con horas relativas a "ahora" (demo y pruebas).
// La forma es `AdminJson` de ../schemas.ts (la prueba la valida con Zod).

/** @typedef {import('../schemas.ts').AdminJson} AdminJson */
/** @typedef {import('../schemas.ts').EscenarioDemo} EscenarioDemo */

const MIN = 60000;

/**
 * @param {string} app
 * @param {string} nombre
 * @param {EscenarioDemo} escenario
 * @param {number} [ahora]
 * @returns {AdminJson}
 */
export function mockAdminJson(app, nombre, escenario, ahora = Date.now()) {
  const vacio = escenario === 'vacio' || escenario === 'sin-admin';
  const retrasado = escenario === 'retrasado';
  const ultimoVig = vacio ? 0 : ahora - (retrasado ? 90 : 20) * MIN;
  const ventanaMs = 45 * MIN;
  const proxima = vacio ? 0 : ultimoVig + ventanaMs;
  const items = vacio ? [] : [
    { t: ahora - 47 * 3600e3, k: /** @type {const} */ ('evidencia'), x: 'Lote de evidencias: 3 errores 500 en /pedidos.', app },
    { t: ahora - 46 * 3600e3, k: /** @type {const} */ ('accion'), x: 'Read src/pedidos/controller.ts', app },
    { t: ahora - 46 * 3600e3 + 1000, k: /** @type {const} */ ('dice'), x: 'Encontré la causa: falta validar `cantidad`. Preparo el arreglo con **prueba**.', app },
    { t: ahora - 3 * 3600e3, k: /** @type {const} */ ('accion'), x: 'Bash deno task test', app },
    { t: ahora - 3 * 3600e3 + 1000, k: /** @type {const} */ ('dice'), x: 'Pruebas en verde. Dejo el commit listo para revisión.', app },
  ];
  const lineas = vacio ? [] : [
    { t: ultimoVig, nodo: 'vps', texto: 'Problemas detectados:\n- /pedidos devuelve 500 (3 veces)', ok: false },
    { t: ultimoVig - 45 * MIN, nodo: 'vps', texto: 'Todo en orden: sin hallazgos.', ok: true },
  ];
  const errores = vacio ? [] : [
    { id: 'e1', app, tipo: 'tabla-errores', problema: '500 en POST /pedidos: cantidad indefinida', desde: ahora - 50 * MIN, estado: 'sin-atender' },
    { id: 'e2', app, tipo: 'vigilante', problema: 'Latencia p95 > 2 s en /catalogo', desde: ahora - 25 * MIN, estado: 'sin-atender' },
    ...Array.from({ length: 12 }, (_, i) => ({ id: 'x' + i, app, tipo: 'tabla-errores', problema: 'Timeout #' + (i + 1) + ' al llamar al proveedor de pagos', desde: ahora - (24 - i) * MIN, estado: 'sin-atender' })),
  ];
  return {
    app,
    etiqueta: nombre,
    nodo: 'vps',
    encargo: 'admin-' + app,
    activo: escenario !== 'sin-admin',
    existe: escenario !== 'sin-admin',
    aviso: escenario === 'sin-admin' ? 'No hay ningún administrador para esa app.' : null,
    items,
    vigilante: {
      app,
      ultimo: ultimoVig,
      ventanaMs,
      ventanaMin: 45,
      hallazgos: vacio ? 0 : 1,
      escalon: 0,
      proxima,
      retrasada: retrasado,
      faltanMs: proxima ? proxima - ahora : 0,
      faltanMin: proxima ? Math.ceil((proxima - ahora) / MIN) : null,
      progreso: vacio ? 0 : Math.min(1, (ahora - ultimoVig) / ventanaMs),
      ventanaProximaMs: ventanaMs,
      ventanaProximaMin: 45,
      ventanaSube: false,
      pendiente: !vacio,
      lineas,
      origen: vacio ? 'registro' : 'vigilante-aux',
      despertares: vacio ? 0 : 2,
      aviso: null,
    },
    admin: { ultimo: vacio ? 0 : ahora - 3 * 3600e3, enReposo: true, minutos: vacio ? null : 180 },
    errores,
    nota: null,
  };
}
