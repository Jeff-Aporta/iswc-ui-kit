// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main class="page">
  <h1>&lt;iswc-btn-ref&gt; · modo picker</h1>
  <p class="intro">Busca por texto en la entidad DER del navegador, elige un resultado y mira el evento <code>iswc-btn-ref-pick</code>. Con <code>allow-create</code> ofrece el alta rápida.</p>

  <section data-iswc-surface="paper">
    <h2>Picker con alta rápida</h2>
    <iswc-btn-ref id="br" label="Cliente" entity="clientes" base="iswc-btn-ref-testing" pk="id" columns="nombre" search="nombre,ciudad" create-column="nombre" allow-create></iswc-btn-ref>
  </section>

  <section data-iswc-surface="paper">
    <h2>Solo búsqueda (sin alta rápida)</h2>
    <iswc-btn-ref id="br-buscar" label="Ciudad" entity="clientes" base="iswc-btn-ref-testing" pk="id" columns="ciudad" search="ciudad"></iswc-btn-ref>
  </section>

  <section data-iswc-surface="paper">
    <h2>Obligatorio y vacío</h2>
    <iswc-btn-ref id="br-requerido" label="Cliente" entity="clientes" base="iswc-btn-ref-testing" pk="id" columns="nombre" required></iswc-btn-ref>
  </section>

  <section data-iswc-surface="paper">
    <h2>Solo lectura</h2>
    <iswc-btn-ref id="br-lectura" label="Cliente" entity="clientes" base="iswc-btn-ref-testing" pk="id" columns="nombre" value="c1" readonly></iswc-btn-ref>
  </section>

  <section data-iswc-surface="paper">
    <h2>Eventos</h2>
    <pre id="log" class="log" data-iswc-surface="page">Sin eventos todavia.</pre>
  </section>
</main>
`);
