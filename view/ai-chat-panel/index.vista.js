// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-ai-chat-panel&gt;</code>: la pregunta y la respuesta con su gráfico</h1>
  <p>La persona pregunta en lenguaje natural; la respuesta trae el dato y el gráfico que lo respalda. El panel es de solo lectura: lee la conversación de la base de datos del navegador y nunca escribe en ella.</p>
</header>

<section>
  <h2>El panel (la conversación sembrada)</h2>
  <p>La conversación vive en la base de datos del navegador (motor de DER). La pregunta de abajo la contesta la app de esta página.</p>
  <iswc-ai-chat-panel id="panel" base="iswc-ia-chat" clave="principal" titulo="Consultas de las ventas"></iswc-ai-chat-panel>
  <ul id="log"></ul>
</section>

<section>
  <h2>El panel sin conversación (el estado vacío)</h2>
  <p>Sin preguntas en esa base, el panel avisa de que no hay nada que ver.</p>
  <iswc-ai-chat-panel id="vacio" base="iswc-ia-chat-vacia" clave="principal"></iswc-ai-chat-panel>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
