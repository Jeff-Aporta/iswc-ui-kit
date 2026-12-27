// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-promotion-builder&gt;</code>: el asistente de promoción</h1>
  <p>Tres pasos (beneficio, audiencia y especificaciones) con el resumen lateral y el guardado. Los grupos, los segmentos y las promociones vienen de la base de datos del navegador (motor de DER): la base manda sobre las propiedades.</p>
</header>

<section>
  <h2>El asistente completo</h2>
  <p>El nombre, el beneficio, la audiencia (el selector del catálogo), la vigencia y el guardado.</p>
  <iswc-promotion-builder id="principal" base="iswc-demo-promociones"></iswc-promotion-builder>
  <ul id="log"></ul>
</section>

<section>
  <h2>Sin base de datos (solo propiedades)</h2>
  <p>El mismo asistente pintado con lo que llega en las propiedades: los grupos y los segmentos. Sin base de datos no se guarda (queda en memoria).</p>
  <iswc-promotion-builder id="propiedades" base=""
    groups='[{"id":"G-9","name":"Tarde"},{"id":"G-10","name":"Madrugadores"}]'
    segments='[{"id":"S-9","name":"Promesa"}]'></iswc-promotion-builder>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
