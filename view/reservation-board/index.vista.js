// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-reservation-board&gt;</code>: la agenda de reservas del día</h1>
  <p>Las reservas viven en la base de datos del navegador (motor de DER). La agenda pinta las del día ordenadas por hora, con el estado de cada una; el filtro deja ver solo las del estado (o del turno) pedido y, al elegir una, se abre su ficha (cliente, fecha, hora, mesa, turno, personas, estado y notas), donde se confirma o se cancela.</p>
</header>

<section>
  <h2>El día (con la base de datos)</h2>
  <div id="agenda-caja"></div>
</section>

<section>
  <h2>Un día sin reservas</h2>
  <div id="vacia-caja"></div>
</section>

<section>
  <h2>Las reservas en la propiedad (sin base de datos)</h2>
  <div id="semilla-caja"></div>
</section>

<section>
  <h2>Registro</h2>
  <ul id="log"></ul>
  <p id="error"></p>
</section>
`);
