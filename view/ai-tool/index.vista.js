// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-ai-tool&gt;</code>: el botón de IA abre el panel y la respuesta trae su gráfico</h1>
  <p>La conversación vive en la base de datos del navegador (motor de DER). Cada respuesta puede traer su serie, y el panel la pinta como gráfico de barras o de líneas.</p>
</header>

<section>
  <h2>El botón de IA (el panel, con barras)</h2>
  <iswc-ai-tool id="ia" panel modo="app" base="iswc-ia" clave="principal" titulo="Asistente de IA"></iswc-ai-tool>
  <p><button type="button" id="restablecer">Restablecer la conversación</button></p>
</section>

<section>
  <h2>El panel con gráfico de líneas (conversación vacía)</h2>
  <iswc-ai-tool id="ia-linea" panel modo="app" grafico="linea" base="iswc-ia" clave="ejemplo-linea" titulo="Consultas de la semana"></iswc-ai-tool>
</section>

<section>
  <h2>La herramienta (sin panel)</h2>
  <iswc-ai-tool id="herramienta" herramienta="translate" texto="Hola" variant="card"></iswc-ai-tool>
</section>

<section>
  <h2>Registro</h2>
  <ul id="log"></ul>
  <p id="error"></p>
</section>
`);
