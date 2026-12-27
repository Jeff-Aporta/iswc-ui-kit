// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-sync-queue&gt;</code>: la cola de sincronizacion</h1>
  <p>La cola muestra lo pendiente de enviar, en orden de salida (el primero de la lista sale primero). El que fallo sale con su error y con el boton de reintentar: al reintentarlo vuelve al final de la cola y suma un intento.</p>
</header>

<section>
  <h2>La cola de la casa (los pendientes, sembrados)</h2>
  <p>Los pendientes salen de la base de datos del navegador (motor de DER).</p>
  <iswc-sync-queue id="principal" base="iswc-demo-sync"></iswc-sync-queue>
  <ul id="log"></ul>
</section>

<section>
  <h2>La cola que solo vive en las propiedades</h2>
  <p>Sin base de datos: los pendientes llegan por la propiedad <code>pendientes</code>.</p>
  <iswc-sync-queue id="props" base=""></iswc-sync-queue>
</section>

<section>
  <h2>Sin nada pendiente</h2>
  <p>Cuando no hay nada por enviar, la cola avisa que todo esta sincronizado:</p>
  <iswc-sync-queue id="vacio" base=""></iswc-sync-queue>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
