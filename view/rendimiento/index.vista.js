// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1>El rendimiento: la carga escalonada, la imagen perezosa y el bundle</h1>
  <p>Tres módulos transversales del kit: el <strong>programador diferido</strong> (el trabajo que no es crítico, después del primer pintado y en ratos libres del hilo), la <strong>imagen perezosa</strong> (la del LCP eager y con prioridad alta; el resto lazy) y las <strong>utilidades de bundle</strong> (precargas y módulos importados en reposo). Esta página pinta 200 tarjetas por trozos y cuenta las tareas largas del navegador.</p>
</header>

<section>
  <h2>El contador de tareas largas</h2>
  <div class="datos">
    <p>Tareas largas: <b id="tareas">0</b></p>
    <p>Tiempo total: <b id="duracion">0 ms</b></p>
    <p>Tarjetas pintadas: <b id="pintadas">0</b></p>
    <p>Pintado en: <b id="ms">0 ms</b></p>
    <p>En reposo: <b id="reposo">pendiente</b></p>
  </div>
</section>

<section>
  <h2>Las imágenes (la del LCP, eager; el resto, lazy)</h2>
  <div id="imagenes"></div>
  <p>El <code>srcset</code> que calcularía <code>srcsetDe</code> para <code>img/foto.webp</code>:</p>
  <p><code id="srcset"></code></p>
  <iswc-figure id="figura" src="../../src/assets/iconify/mdi/cupcake.svg" alt="Icono de la figura" srcset="../../src/assets/iconify/mdi/cupcake.svg 1x" sizes="48px" fetchpriority="high" loading="eager"></iswc-figure>
</section>

<section>
  <h2>Las 200 tarjetas (pintadas por trozos)</h2>
  <div id="tarjetas" class="tarjetas"></div>
</section>

<section>
  <h2>Registro</h2>
  <ul id="registro"></ul>
  <p id="error"></p>
</section>
`);
