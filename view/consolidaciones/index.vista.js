// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main class="page">
  <h1>Piezas consolidadas</h1>
  <p class="intro">Cada familia es UNA pieza: el tag viejo es su alias (la misma clase con el modo o la forma ya fijados).</p>

  <section>
    <h2>Paginacion: los tres modos</h2>
    <iswc-pagination id="pag-numeros" page="3" pages="12" hide-page-size label="Paginas del catalogo"></iswc-pagination>
    <iswc-pagination id="pag-rango" mode="range" page="1" total="106" page-size="30" label="Filas de la tabla"></iswc-pagination>
    <iswc-pagination id="pag-hoja" mode="prev-next" prev="Instalacion" next="Componentes" label="Paginas de la guia"></iswc-pagination>
    <iswc-pager id="pager-alias" prev="Instalacion" next="Componentes" label="Paginas de la guia (alias)"></iswc-pager>
  </section>

  <section>
    <h2>Progreso: el anillo y la barra</h2>
    <iswc-progress-ring id="prog-anillo" value="40" label="Subida"></iswc-progress-ring>
    <iswc-progress-ring id="prog-barra" shape="bar" value="65" label="Copia"></iswc-progress-ring>
    <iswc-progress-bar id="prog-alias" value="80" label="Descarga"></iswc-progress-bar>
  </section>

  <section>
    <h2>Identidad: el avatar y la persona</h2>
    <iswc-avatar id="avatar" name="Ana Ramirez"></iswc-avatar>
    <iswc-person id="persona" name="Ana Ramirez" detail="Cajera"></iswc-person>
  </section>

  <section>
    <h2>Eventos</h2>
    <pre id="log" class="log">Sin eventos todavia.</pre>
  </section>
</main>
`);
