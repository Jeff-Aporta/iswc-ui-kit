// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main class="page">
  <h1>Los paneles flotantes quedan enteros en la ventana</h1>
  <p class="intro">Un panel pegado a cada borde: al abrirse se voltea o se desplaza para que se vea COMPLETO, nunca cortado por el borde.</p>

  <div class="esquinas">
    <iswc-select id="sup-izq" class="esquina sup-izq" label="Arriba izquierda">
      <iswc-option value="a">Opción A</iswc-option>
      <iswc-option value="b">Opción B</iswc-option>
      <iswc-option value="c">Opción C</iswc-option>
    </iswc-select>
    <iswc-select id="sup-der" class="esquina sup-der" label="Arriba derecha">
      <iswc-option value="a">Opción A</iswc-option>
      <iswc-option value="b">Opción B</iswc-option>
      <iswc-option value="c">Opción C</iswc-option>
    </iswc-select>
    <iswc-select id="inf-izq" class="esquina inf-izq" label="Abajo izquierda">
      <iswc-option value="a">Opción A</iswc-option>
      <iswc-option value="b">Opción B</iswc-option>
      <iswc-option value="c">Opción C</iswc-option>
    </iswc-select>
    <iswc-select id="inf-der" class="esquina inf-der" label="Abajo derecha">
      <iswc-option value="a">Opción A</iswc-option>
      <iswc-option value="b">Opción B</iswc-option>
      <iswc-option value="c">Opción C</iswc-option>
    </iswc-select>
  </div>

  <div class="esquinas">
    <iswc-context-menu id="menu-inf-der" class="esquina esquina-menu">
      <button type="button" role="menuitem">Acción</button>
      <button type="button" role="menuitem">Otra acción</button>
    </iswc-context-menu>
    <iswc-mega-menu id="mega-inf-izq" class="esquina esquina-mega" label="Catálogo">
      <div slot="column" title="Columna">Contenido</div>
    </iswc-mega-menu>
  </div>

  <section data-iswc-surface="paper">
    <h2>Un panel con muchas opciones</h2>
    <iswc-select id="muchas" label="Muchas">
      <iswc-option value="o1">Opción 1</iswc-option>
      <iswc-option value="o2">Opción 2</iswc-option>
      <iswc-option value="o3">Opción 3</iswc-option>
      <iswc-option value="o4">Opción 4</iswc-option>
      <iswc-option value="o5">Opción 5</iswc-option>
      <iswc-option value="o6">Opción 6</iswc-option>
      <iswc-option value="o7">Opción 7</iswc-option>
      <iswc-option value="o8">Opción 8</iswc-option>
      <iswc-option value="o9">Opción 9</iswc-option>
      <iswc-option value="o10">Opción 10</iswc-option>
      <iswc-option value="o11">Opción 11</iswc-option>
      <iswc-option value="o12">Opción 12</iswc-option>
      <iswc-option value="o13">Opción 13</iswc-option>
      <iswc-option value="o14">Opción 14</iswc-option>
      <iswc-option value="o15">Opción 15</iswc-option>
      <iswc-option value="o16">Opción 16</iswc-option>
      <iswc-option value="o17">Opción 17</iswc-option>
      <iswc-option value="o18">Opción 18</iswc-option>
      <iswc-option value="o19">Opción 19</iswc-option>
      <iswc-option value="o20">Opción 20</iswc-option>
      <iswc-option value="o21">Opción 21</iswc-option>
      <iswc-option value="o22">Opción 22</iswc-option>
      <iswc-option value="o23">Opción 23</iswc-option>
      <iswc-option value="o24">Opción 24</iswc-option>
      <iswc-option value="o25">Opción 25</iswc-option>
      <iswc-option value="o26">Opción 26</iswc-option>
      <iswc-option value="o27">Opción 27</iswc-option>
      <iswc-option value="o28">Opción 28</iswc-option>
      <iswc-option value="o29">Opción 29</iswc-option>
      <iswc-option value="o30">Opción 30</iswc-option>
    </iswc-select>
  </section>
</main>

<link rel="stylesheet" href="./index.css">
<button type="button" id="con-globo" style="position:fixed;top:45%;left:45%">Con globo</button>
<iswc-tooltip id="globo" for="con-globo" placement="right">Un nombre</iswc-tooltip>
`);
