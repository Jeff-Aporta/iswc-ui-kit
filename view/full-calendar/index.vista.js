// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-full-calendar&gt;</code>: la ficha de la reserva y la «R» de mesa reservada</h1>
  <p>Las reservas viven en la base de datos del navegador (motor de DER). Cada una se pinta en el calendario con la «R» de mesa reservada y su mesa; al pincharla se abre su ficha (cliente, fecha, hora, mesa, turno, estado y notas) y desde ahí se confirma o se cancela. Una reserva cancelada deja de marcar la mesa.</p>
</header>

<section>
  <h2>Mes</h2>
  <div id="mes"></div>
</section>

<section>
  <h2>Semana</h2>
  <div id="semana"></div>
</section>

<section>
  <h2>Registro</h2>
  <ul id="log"></ul>
  <p id="error"></p>
</section>
`);
