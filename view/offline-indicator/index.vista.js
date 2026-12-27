// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-offline-indicator&gt;</code>: el estado de conexión</h1>
  <p>La pastilla del estado de conexión (en línea, caída o forzado) y el aviso del riesgo de perder información. El estado se siembra en la base de datos del navegador (motor de DER).</p>
</header>

<section>
  <h2>Los tres estados</h2>
  <div class="casos">
    <iswc-offline-indicator id="en-linea" estado="online" base=""></iswc-offline-indicator>
    <iswc-offline-indicator id="caida" estado="offline" pendientes="2" base=""></iswc-offline-indicator>
    <iswc-offline-indicator id="avion" estado="forced" pendientes="5" base=""></iswc-offline-indicator>
  </div>
</section>

<section>
  <h2>Desde la base de datos (caída con 3 pendientes)</h2>
  <p>El indicador recuerda el estado: la base de datos manda cuando tiene fila.</p>
  <iswc-offline-indicator id="guardado" base="iswc-demo-conexion"></iswc-offline-indicator>
</section>

<section>
  <h2>El estado que pone la app (la propiedad)</h2>
  <p>Este indicador NO lee la base de datos: su estado lo pone la app. Lo que pone se recuerda en la base.</p>
  <iswc-offline-indicator id="propio" base="iswc-demo-conexion-prop" estado="online" pendientes="1"></iswc-offline-indicator>
</section>

<section>
  <h2>El aviso propio (el slot)</h2>
  <p>La app puede escribir su propio texto de aviso.</p>
  <iswc-offline-indicator id="con-aviso" estado="offline" pendientes="4" base="">
    <span slot="aviso">Los cambios se guardan en el dispositivo y suben al volver.</span>
  </iswc-offline-indicator>
</section>

<section>
  <h2>Registro</h2>
  <ul id="log"></ul>
  <p id="error"></p>
</section>
`);
