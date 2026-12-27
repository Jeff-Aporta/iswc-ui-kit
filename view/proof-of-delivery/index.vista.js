// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-proof-of-delivery&gt;</code>: la prueba de la entrega</h1>
  <p>Pide el código de cuatro dígitos, admite una foto de evidencia y cierra la entrega solo si el código coincide. La entrega cerrada se guarda en la base de datos del navegador (motor de DER).</p>
</header>

<section>
  <h2>La prueba de la casa (la entrega P-1, código 4821)</h2>
  <iswc-proof-of-delivery id="principal" order="P-1" code="4821" base="iswc-demo-proof"></iswc-proof-of-delivery>
  <ul id="log"></ul>
</section>

<section>
  <h2>El código que no coincide (P-3, código 1111)</h2>
  <p>La entrega sigue abierta: el componente lo dice y avisa con <code>iswc-proof-rejected</code>.</p>
  <iswc-proof-of-delivery id="otro-codigo" order="P-3" code="1111" base=""></iswc-proof-of-delivery>
</section>

<section>
  <h2>Sin código esperado (P-2)</h2>
  <p>No hay nada que comparar: la entrega no se cierra.</p>
  <iswc-proof-of-delivery id="sin-codigo" order="P-2" base=""></iswc-proof-of-delivery>
</section>

<section>
  <h2>La foto es necesaria (P-4, código 7777)</h2>
  <p>Con <code>require-photo</code>, el código solo no cierra la entrega: hace falta la foto.</p>
  <iswc-proof-of-delivery id="con-foto" order="P-4" code="7777" base="" require-photo></iswc-proof-of-delivery>
</section>

<section>
  <h2>La entrega ya cerrada (P-0)</h2>
  <p>Está guardada en la base de datos del navegador: el componente la muestra cerrada y con su evidencia.</p>
  <iswc-proof-of-delivery id="cerrada" order="P-0" code="4821" base="iswc-demo-proof"></iswc-proof-of-delivery>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
