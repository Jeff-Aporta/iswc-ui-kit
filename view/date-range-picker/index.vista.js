// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-date-range-picker&gt;</code>: el rango en un scroll continuo</h1>
  <p>Los meses del rango acotado (por defecto, 12 meses atrás y 12 adelante) van apilados en un solo recorrido: el encabezado de cada mes queda fijo y un separador marca el cambio de año. El rango se pinta continuo aunque cruce meses y años.</p>
</header>

<section>
  <h2>Vertical (por defecto)</h2>
  <p>Un solo scroll con los meses del rango. El atajo del mes actual es el que se ve al abrir.</p>
  <iswc-date-range-picker id="vertical" locale="es" shortcuts="this-week last-7-days current-month reset"></iswc-date-range-picker>
</section>

<section>
  <h2>Horizontal</h2>
  <p>Los meses en fila: el recorrido va de lado a lado y el encabezado de cada mes se pega a su borde izquierdo.</p>
  <iswc-date-range-picker id="horizontal" orientation="horizontal" locale="es" min="2026-01-01" max="2026-09-30" value="2026-04-10/2026-06-20"></iswc-date-range-picker>
</section>

<section>
  <h2>Un rango que cruza el año</h2>
  <p>De diciembre a marzo: la banda sigue siendo continua y aparece el separador de año.</p>
  <iswc-date-range-picker id="cruza" locale="es" min="2026-11-01" max="2027-04-30" value="2026-12-20/2027-03-05"></iswc-date-range-picker>
</section>

<section>
  <h2>Un rango corto (min/max)</h2>
  <p>Solo dos meses a la vista: el rango se acota con <code>min</code> y <code>max</code>.</p>
  <iswc-date-range-picker id="corto" locale="es" min="2026-07-01" max="2026-08-31" value="2026-07-10/2026-08-05"></iswc-date-range-picker>
</section>

<section>
  <h2>Registro</h2>
  <ul id="log"></ul>
  <p id="error"></p>
</section>

<footer>
  <iswc-palette-selector aria-label="Paleta"></iswc-palette-selector>
  <iswc-theme-toggle aria-label="Cambiar tema claro/oscuro"></iswc-theme-toggle>
</footer>
`);
