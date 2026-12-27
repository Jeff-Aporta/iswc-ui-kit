// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-reservation-form&gt;</code>: el formulario de la reserva</h1>
  <p>El formulario es el alta y la edición de una reserva: la fecha, la hora, la mesa, el turno y el cliente. Al enviar avisa y, si hay base de datos, guarda la reserva (motor de DER).</p>
</header>

<section>
  <h2>El alta (sin datos: avisa de lo que falta)</h2>
  <p>Sin nada escrito, al enviar el formulario avisa de los campos que faltan.</p>
  <iswc-reservation-form id="alta" base=""></iswc-reservation-form>
</section>

<section>
  <h2>La edición (la reserva está en la base de datos)</h2>
  <p>La reserva <code>RES-001</code> se lee de la base de datos del navegador (motor de DER).</p>
  <iswc-reservation-form id="edicion" base="iswc-demo-reservas" reserva-id="RES-001"></iswc-reservation-form>
</section>

<section>
  <h2>Las listas (mesas, turnos y clientes)</h2>
  <p>Con listas, los campos se eligen de una lista; sin listas, se teclean.</p>
  <iswc-reservation-form id="listas" base=""></iswc-reservation-form>
</section>

<section>
  <h2>El guardado (la reserva va a la base de datos)</h2>
  <p>Este formulario escribe en la base de datos del navegador.</p>
  <iswc-reservation-form id="guarda" base="iswc-demo-reservas"></iswc-reservation-form>
</section>

<section>
  <h2>Registro</h2>
  <ul id="log"></ul>
  <p id="error"></p>
</section>
`);
