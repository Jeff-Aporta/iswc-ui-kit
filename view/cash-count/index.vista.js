// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-cash-count&gt;</code>: el conteo de caja</h1>
  <p>Cuenta el efectivo por denominación, muestra la diferencia con lo esperado y cierra el conteo solo si la diferencia está justificada. El conteo cerrado se guarda en la base de datos del navegador (motor de DER).</p>
</header>

<section>
  <h2>El conteo que cuadra (T-1)</h2>
  <p>Con la cantidad esperada en cada denominación, la diferencia es cero y el conteo se cierra sin justificación.</p>
  <iswc-cash-count id="principal" count="T-1" currency="COP" decimals="0" base="iswc-demo-cash"
    denominations='[{"value":50000,"expected":2,"label":"billete de 50.000"},{"value":20000,"expected":5,"label":"billete de 20.000"},{"value":5000,"expected":10,"label":"billete de 5.000"}]'></iswc-cash-count>
  <ul id="log"></ul>
</section>

<section>
  <h2>El conteo con diferencia (T-2)</h2>
  <p>Hay más efectivo del esperado: el conteo no se cierra hasta que se justifique la diferencia.</p>
  <iswc-cash-count id="con-diferencia" count="T-2" currency="COP" decimals="0" base="iswc-demo-cash"
    denominations='[{"value":50000,"expected":2,"label":"billete de 50.000"},{"value":20000,"expected":5,"label":"billete de 20.000"}]'></iswc-cash-count>
</section>

<section>
  <h2>El conteo que se cierra con justificacion (T-4)</h2>
  <p>Su propia instancia: el cierre con justificacion no depende del conteo bloqueado.</p>
  <iswc-cash-count id="con-cierre" count="T-4" currency="COP" decimals="0" base="iswc-demo-cash"
    denominations='[{"value":50000,"expected":2,"label":"billete de 50.000"},{"value":20000,"expected":5,"label":"billete de 20.000"}]'></iswc-cash-count>
</section>

<section>
  <h2>Sin nada esperado (T-3)</h2>
  <p>No hay contra qué comparar: el componente lo dice.</p>
  <iswc-cash-count id="sin-esperado" count="T-3" currency="COP" decimals="0" base=""
    denominations='[{"value":10000,"label":"billete de 10.000"}]'></iswc-cash-count>
</section>

<section>
  <h2>El conteo ya cerrado (T-0)</h2>
  <p>Está guardado en la base de datos del navegador: el componente lo muestra cerrado y con sus cantidades.</p>
  <iswc-cash-count id="cerrado" count="T-0" currency="COP" decimals="0" base="iswc-demo-cash"
    denominations='[{"value":50000,"expected":2,"label":"billete de 50.000"},{"value":20000,"expected":5,"label":"billete de 20.000"},{"value":5000,"expected":10,"label":"billete de 5.000"}]'></iswc-cash-count>
</section>

<section>
  <h2>Registro</h2>
  <p id="error"></p>
</section>
`);
