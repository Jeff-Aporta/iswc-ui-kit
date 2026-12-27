// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-courier-list&gt;</code>: la lista de repartidores</h1>
  <p>Los repartidores viven en la base de datos del navegador (motor de DER). La lista pinta cada uno con su estado (libre, ocupado, en descanso o fuera de línea), la carga que tiene asignada y el último punto al que llegó.</p>
</header>

<section>
  <h2>La lista de la casa (los repartidores sembrados)</h2>
  <iswc-courier-list id="principal" base="iswc-demo-courier"></iswc-courier-list>
  <ul id="log"></ul>
</section>

<section>
  <h2>La lista que solo vive en las propiedades</h2>
  <p>Sin base de datos: los repartidores llegan por la propiedad <code>couriers</code>.</p>
  <iswc-courier-list id="props" base=""></iswc-courier-list>
</section>

<section>
  <h2>La lista filtrada por estado</h2>
  <p>Con <code>filter="available"</code> solo salen los repartidores libres.</p>
  <iswc-courier-list id="libres" base="" filter="available"></iswc-courier-list>
</section>

<section>
  <h2>Estados</h2>
  <p>La lista sin repartidores avisa:</p>
  <iswc-courier-list id="vacio" base=""></iswc-courier-list>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
