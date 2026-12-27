// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-fiscal-document-list&gt;</code>: el historial de documentos</h1>
  <p>El historial lista los documentos (el folio, el tipo, la fecha, el estado y el importe) y los filtra por fecha, por tipo y por estado. Al picar un folio se avisa (para abrir el documento).</p>
</header>

<section>
  <h2>El historial de la casa (los documentos, sembrados)</h2>
  <p>Los documentos salen de la base de datos del navegador (motor de DER).</p>
  <iswc-fiscal-document-list id="principal" base="iswc-demo-fiscal" currency="COP" decimals="0"></iswc-fiscal-document-list>
  <ul id="log"></ul>
</section>

<section>
  <h2>El historial que solo vive en la propiedad</h2>
  <p>Sin base de datos: los documentos llegan por la propiedad <code>documents</code>.</p>
  <iswc-fiscal-document-list id="props" base="" currency="COP" decimals="0"></iswc-fiscal-document-list>
</section>

<section>
  <h2>Estados</h2>
  <p>Sin documentos el componente avisa (no hay historial):</p>
  <iswc-fiscal-document-list id="vacio" base="" currency="COP" decimals="0"></iswc-fiscal-document-list>
  <p>Con un filtro que no deja nada, avisa de que no hay documentos con esos filtros:</p>
  <iswc-fiscal-document-list id="filtrado" base="iswc-demo-fiscal" desde="2030-01-01" currency="COP" decimals="0"></iswc-fiscal-document-list>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
