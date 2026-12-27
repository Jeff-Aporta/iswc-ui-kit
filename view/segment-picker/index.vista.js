// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-segment-picker&gt;</code>: el selector de audiencia</h1>
  <p>Elige a quién aplica la promoción: un grupo de clientes, un segmento (con su criterio a la vista) o nadie. Los datos vienen de la base de datos del navegador (motor de DER): la base manda sobre las propiedades.</p>
</header>

<section>
  <h2>La audiencia por grupo</h2>
  <p>Tres grupos de clientes. Al elegir uno, su criterio (la descripción) queda a la vista.</p>
  <iswc-segment-picker id="principal" criterion="grupo" base="iswc-demo-segmentos"></iswc-segment-picker>
  <ul id="log"></ul>
</section>

<section>
  <h2>La audiencia por segmento</h2>
  <p>Los segmentos muestran su criterio (qué hace que un cliente entre en el segmento).</p>
  <iswc-segment-picker id="porSegmento" criterion="segmento" base="iswc-demo-segmentos"></iswc-segment-picker>
</section>

<section>
  <h2>La audiencia que no incluye a nadie</h2>
  <p>El criterio «no inclusivo» no tiene lista: la promoción no aplica a nadie.</p>
  <iswc-segment-picker id="nada" criterion="no-inclusivo" base="iswc-demo-segmentos"></iswc-segment-picker>
</section>

<section>
  <h2>Sin base de datos (solo propiedades)</h2>
  <p>El mismo selector pintado con lo que llega en las propiedades: los grupos y los segmentos.</p>
  <iswc-segment-picker id="propiedades" criterion="grupo" base=""
    groups='[{"id":"G-9","name":"Tarde","description":"Compran después de las 6 p. m.","clients":9}]'
    segments='[{"id":"S-9","name":"Promesa","criterion":"Pidió volver la próxima semana"}]'></iswc-segment-picker>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
