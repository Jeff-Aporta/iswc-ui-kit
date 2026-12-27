// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-fiscal-document-view&gt;</code>: el documento fiscal</h1>
  <p>El documento muestra los datos del emisor, el tipo, el folio, el CUFE, el receptor, las lineas y los totales. El QR lo pone <code>&lt;iswc-qrcode&gt;</code> y el boton imprime (o reimprime) el documento.</p>
</header>

<section>
  <h2>El documento de la casa (los campos fiscales, sembrados)</h2>
  <p>El folio, el CUFE, el tipo, el estado y la fecha de emision salen de la base de datos del navegador (motor de DER).</p>
  <iswc-fiscal-document-view id="principal" base="iswc-demo-fiscal" document-id="DOC-1" currency="COP" decimals="0"></iswc-fiscal-document-view>
  <ul id="log"></ul>
</section>

<section>
  <h2>El documento que solo vive en la propiedad</h2>
  <p>Sin base de datos: el documento entero llega por la propiedad <code>document</code>.</p>
  <iswc-fiscal-document-view id="props" base="" currency="COP" decimals="0"></iswc-fiscal-document-view>
</section>

<section>
  <h2>Estados</h2>
  <p>Sin documento el componente avisa (no hay hoja):</p>
  <iswc-fiscal-document-view id="vacio" base=""></iswc-fiscal-document-view>
  <p>Un documento anulado lo dice (el estado y el aviso):</p>
  <iswc-fiscal-document-view id="anulado" base="iswc-demo-fiscal" document-id="DOC-2" currency="COP" decimals="0"></iswc-fiscal-document-view>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
