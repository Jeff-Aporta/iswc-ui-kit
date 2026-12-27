// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-adaptive-menu&gt;</code>: el menú que se adapta al puntero</h1>
  <p>Con ratón, la fila de enlaces se recorta y lo que no cabe pasa al desplegable «Más ▾» (navegable con teclado). Con pantalla táctil, la fila se desplaza con el dedo y no hay desplegable. El componente decide solo, avisa del cambio con <code>iswc-adaptive-mode</code> y el desplegable se abre con el teclado (flechas, Inicio, Fin y Escape).</p>
</header>

<section>
  <h2>El menú (modo automático)</h2>
  <div class="caja caja-auto">
    <iswc-adaptive-menu id="menu" label="Navegación principal" more-label="Más">
      <a href="#inicio">Inicio</a>
      <a href="#catalogo">Catálogo</a>
      <a href="#pedidos">Pedidos</a>
      <a href="#clientes">Clientes</a>
      <a href="#facturas">Facturas</a>
      <a href="#reportes">Reportes</a>
      <a href="#ajustes">Ajustes</a>
      <a href="#ayuda">Ayuda</a>
      <a href="#legal">Legal</a>
      <a href="#contacto">Contacto</a>
    </iswc-adaptive-menu>
  </div>
</section>

<section>
  <h2>El menú (modo táctil, forzado)</h2>
  <div class="caja caja-tactil">
    <iswc-adaptive-menu id="menu-tactil" mode="touch" label="Navegación táctil">
      <a href="#inicio">Inicio</a>
      <a href="#catalogo">Catálogo</a>
      <a href="#pedidos">Pedidos</a>
      <a href="#clientes">Clientes</a>
      <a href="#facturas">Facturas</a>
      <a href="#reportes">Reportes</a>
      <a href="#ajustes">Ajustes</a>
      <a href="#ayuda">Ayuda</a>
      <a href="#legal">Legal</a>
      <a href="#contacto">Contacto</a>
    </iswc-adaptive-menu>
  </div>
</section>

<section>
  <h2>Registro de cambios de modo</h2>
  <ul id="registro"></ul>
  <p id="error"></p>
</section>
`);
