// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-cash-session&gt;</code>: el turno y la caja</h1>
  <p>La sesión y los movimientos del turno viven en la base de datos del navegador (motor de DER). El componente abre el turno con su efectivo inicial, muestra los movimientos y lo cierra con el cierre X y el Z.</p>
</header>

<section>
  <h2>El turno principal</h2>
  <p>Con la base de datos: el turno <code>T-1</code> con sus cinco movimientos.</p>
  <iswc-cash-session id="principal" base="iswc-demo-cash" shift="T-1" register="C-1" currency="COP" decimals="0" opening="50000"></iswc-cash-session>
</section>

<section>
  <h2>El turno que solo vive en las propiedades</h2>
  <p>Sin base de datos: los movimientos llegan por la propiedad <code>movements</code>.</p>
  <iswc-cash-session id="props" base="" shift="T-2" register="C-2" currency="COP" decimals="0" opening="100000" movements='[{"id":"p1","type":"sale","amount":60000,"note":"Barra"}]'></iswc-cash-session>
</section>

<section>
  <h2>El turno ya cerrado</h2>
  <p>Un turno cerrado no se puede volver a abrir ni a cerrar: avisa con <code>iswc-cash-blocked</code>.</p>
  <iswc-cash-session id="cerrado" base="" shift="T-9" register="C-9" status="closedX" currency="COP" decimals="0" opening="50000" counted="50000" movements='[{"id":"c1","type":"sale","amount":10000,"note":"Ventas"}]'></iswc-cash-session>
</section>

<section>
  <h2>El turno sin movimientos</h2>
  <p>Un turno recién abierto, sin movimientos: avisa que no se puede cerrar.</p>
  <iswc-cash-session id="vacio" base="" shift="T-5" register="C-5" status="open" currency="COP" decimals="0" opening="50000"></iswc-cash-session>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
  <ul id="log"></ul>
</section>
`);
