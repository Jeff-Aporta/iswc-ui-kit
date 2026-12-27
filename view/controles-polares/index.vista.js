// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-angle-dial&gt;</code> y <code>&lt;iswc-color-range&gt;</code></h1>
  <p>Dos controles genéricos: el spinner polar y el rango con la superficie coloreada.</p>
</header>
<section>
  <h2>Dial de ángulo</h2>
  <iswc-angle-dial id="dial" value="90" label="Tono" track="conic-gradient(red, yellow, lime, cyan, blue, magenta, red)"></iswc-angle-dial>
  <iswc-angle-dial id="dialInv" value="90" invert label="Tono invertido"></iswc-angle-dial>
  <iswc-angle-dial id="dialNeg" min="-180" max="180" value="0" label="Tono relativo"></iswc-angle-dial>
</section>
<section>
  <h2>Rango coloreado</h2>
  <iswc-color-range id="rango" value="0" label="Luminosidad" from="#000" to="#fff" style="width:16rem"></iswc-color-range>
  <iswc-color-range id="rangoInv" value="0" invert label="Luminosidad invertida" from="#000" to="#fff" style="width:16rem"></iswc-color-range>
</section>
`);
