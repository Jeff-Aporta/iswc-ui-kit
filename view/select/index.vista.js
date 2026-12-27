// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main class="page">
  <h1>&lt;iswc-select&gt; · sin icono de check</h1>
  <p class="intro">La opción seleccionada se marca con el realce (no hay icono). El panel se abre al ancho del texto más largo, con tope, y el texto largo se envuelve. Cada opción puede llevar un icono en medio.</p>

  <section data-iswc-surface="paper">
    <h2>Con opción elegida y texto largo</h2>
    <iswc-select id="sel" label="Persona" placeholder="Elige…" value="oliver">
      <iswc-option value="oliver">Oliver Hansen</iswc-option>
      <iswc-option value="larga">Una opción con un texto bastante más largo que el disparador, para que se lea en varias líneas</iswc-option>
      <iswc-option value="verde">Verde <iswc-icon icon="mdi:music-note"></iswc-icon> de montaña</iswc-option>
    </iswc-select>
  </section>

  <section data-iswc-surface="paper">
    <h2>Disparador estrecho</h2>
    <iswc-select id="corto" label="Corto" placeholder="…" value="larga" style="max-width:9rem">
      <iswc-option value="larga">Una opción con un texto bastante más largo que el disparador, para que se lea en varias líneas</iswc-option>
      <iswc-option value="corta">Corta</iswc-option>
    </iswc-select>
  </section>
</main>

<link rel="stylesheet" href="./index.css">
`);
