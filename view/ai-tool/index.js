// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 6000);
try {
  const L = globalThis.iswcLoader;
  await L.cargarDeclarativos();
  if (L?.load) await L.load('iswc-icon', 'iswc-button', 'iswc-input', 'iswc-ai-tool');
  await L.observar();
  const { crearMotorNavegador } = await import('@der/navegador');
  const ENTIDADES = [{
    plural: 'mensajes',
    singular: 'mensaje',
    schema: {
      columns: {
        id: { type: 'string', pk: true, length: 40 },
        clave: { type: 'string', length: 40 },
        rol: { type: 'string', length: 20 },
        texto: { type: 'text' },
        series: { type: 'text' },
        fecha: { type: 'int' },
      },
    },
  }];
  const motor = crearMotorNavegador({ base: 'iswc-ia', entidades: ENTIDADES });
  await motor.abrir();
  const CONVERSACION = [
    { id: 'm-1', clave: 'principal', rol: 'persona', texto: '¿Cómo fueron las ventas de la semana?', series: '[]', fecha: 1 },
    {
      id: 'm-2',
      clave: 'principal',
      rol: 'asistente',
      texto: 'Las ventas subieron un 12 % frente a la semana anterior.',
      series: JSON.stringify([
        { etiqueta: 'Lun', valor: 120 },
        { etiqueta: 'Mar', valor: 180 },
        { etiqueta: 'Mié', valor: 150 },
        { etiqueta: 'Jue', valor: 210 },
        { etiqueta: 'Vie', valor: 260 },
      ]),
      fecha: 2,
    },
  ];
  const sembradas = await motor.listar('mensajes');
  if (!sembradas.length) {
    for (const m of CONVERSACION) await motor.insertar('mensajes', { ...m });
  }
  const RESPUESTAS = [
    {
      texto: 'Hoy se sirvieron 42 platos; el más pedido fue el Bandeja Paisa.',
      series: [
        { etiqueta: 'Bandeja Paisa', valor: 18 },
        { etiqueta: 'Arepas', valor: 11 },
        { etiqueta: 'Sopa', valor: 8 },
        { etiqueta: 'Jugo', valor: 5 },
      ],
    },
  ];
  let turno = 0;
  const contestar = async (pregunta) => {
    const r = RESPUESTAS[turno % RESPUESTAS.length];
    turno += 1;
    await ia.responder({ texto: `${r.texto} (pregunta: ${pregunta})`, series: r.series });
  };
  const ia = document.getElementById('ia');
  ia.addEventListener('iswc-ai-pregunta', (e) => {
    anotar(`pregunta: ${e.detail.pregunta}`);
    void contestar(e.detail.pregunta);
  });
  ia.addEventListener('iswc-ai-answer', (e) => {
    anotar(`respuesta con ${e.detail.series.length} puntos`);
  });
  ia.addEventListener('iswc-ai-error', (e) => {
    anotar(`error: ${e.detail.mensaje}`);
  });
  const log = document.getElementById('log');
  function anotar(texto) {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  }
  globalThis.leerConversacion = async (clave = 'principal') => {
    const filas = await motor.listar('mensajes');
    return filas.filter((f) => f.clave === clave).map((f) => ({ rol: f.rol, texto: f.texto, series: f.series }));
  };
  globalThis.borrarConversacion = async () => {
    const filas = await motor.listar('mensajes');
    for (const f of filas) await motor.eliminar('mensajes', f.id);
    location.reload();
  };
  globalThis.iaHerramienta = ia;
  document.getElementById('restablecer').addEventListener('click', () => globalThis.borrarConversacion());
  document.documentElement.dataset.aiToolReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
