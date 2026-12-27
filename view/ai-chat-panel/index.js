// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
try {
  const { crearMotorNavegador } = await import('@der/navegador');
  const BASE = 'iswc-ia-chat';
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
  const motor = crearMotorNavegador({ base: BASE, entidades: ENTIDADES });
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
  await motor.limpiar('mensajes');
  for (const fila of CONVERSACION) await motor.insertar('mensajes', { ...fila });
  const log = document.querySelector('#log');
  const anotar = (texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    log.prepend(li);
  };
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
  const L = globalThis.iswcLoader;
  if (L?.load) {
  await L.cargarDeclarativos();
    await L.load('iswc-ai-chat-panel', 'iswc-input', 'iswc-button');
    await L.observar();
  }
  await customElements.whenDefined('iswc-ai-chat-panel');
  const panel = document.querySelector('#panel');
  panel.addEventListener('iswc-ai-chat-question', (e) => {
    anotar(`pregunta: ${e.detail.pregunta}`);
    const r = RESPUESTAS[turno % RESPUESTAS.length];
    turno += 1;
    panel.responder({ texto: `${r.texto} (pregunta: ${e.detail.pregunta})`, series: r.series });
  });
  panel.addEventListener('iswc-ai-chat-answer', (e) => {
    anotar(`respuesta con ${e.detail.series.length} puntos`);
  });
  panel.addEventListener('iswc-ai-chat-error', (e) => {
    anotar(`error: ${e.detail.mensaje}`);
  });
  await panel.actualizacionCompleta;
  globalThis.baseChat = BASE;
  globalThis.leerConversacionChat = async () => await motor.listar('mensajes');
  document.documentElement.dataset.aiChatPanelReady = '1';
  listo();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
