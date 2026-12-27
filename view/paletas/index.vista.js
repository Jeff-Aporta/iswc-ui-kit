// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1>Comparar paletas <output id="actual"></output></h1>
  <iswc-button id="anterior" variant="outlined">Anterior</iswc-button>
  <iswc-button id="siguiente" variant="outlined">Siguiente</iswc-button>
  <iswc-prefs-clear scope="cache" aria-label="Restablecer"></iswc-prefs-clear>
</header>
<main>
  <iswc-card>
    <iswc-heading level="3">Botones</iswc-heading>
    <div class="fila"><iswc-button>Principal</iswc-button><iswc-button variant="outlined">Borde</iswc-button><iswc-button variant="soft">Suave</iswc-button></div>
    <div class="fila"><iswc-button variant="ghost">Ghost</iswc-button><iswc-button variant="plain">Plain</iswc-button><iswc-button variant="plain" color="danger">Eliminar</iswc-button><iswc-copy-button value="Texto copiado"></iswc-copy-button></div>
    <div class="fila"><iswc-button color="success">Guardar</iswc-button><iswc-button color="warning">Pausar</iswc-button><iswc-button color="danger">Borrar</iswc-button><iswc-button color="info">Ayuda</iswc-button></div>
  </iswc-card>
  <iswc-card>
    <iswc-heading level="3">Formulario</iswc-heading>
    <iswc-input label="Nombre" placeholder="Escribe un nombre"></iswc-input>
    <iswc-select label="Ciudad" value="bogota"><iswc-option value="bogota">Bogotá</iswc-option><iswc-option value="cali">Cali</iswc-option><iswc-option value="medellin">Medellín</iswc-option></iswc-select>
    <iswc-textarea label="Nota" placeholder="Escribe una nota"></iswc-textarea>
  </iswc-card>
  <iswc-card>
    <iswc-heading level="3">Selección</iswc-heading>
    <div class="fila"><iswc-switch checked>Avisos</iswc-switch><iswc-checkbox checked>Recordarme</iswc-checkbox></div>
    <iswc-radio-group value="mes"><iswc-radio value="mes">Mensual</iswc-radio><iswc-radio value="anio">Anual</iswc-radio></iswc-radio-group>
    <iswc-slider value="60" label="Volumen"></iswc-slider>
    <iswc-rating value="4" label="Calificación"></iswc-rating>
  </iswc-card>
  <iswc-card>
    <iswc-heading level="3">Estados</iswc-heading>
    <div class="fila"><iswc-badge>Nuevo</iswc-badge><iswc-badge color="success">Activo</iswc-badge><iswc-badge color="danger">Vencido</iswc-badge></div>
    <div class="fila"><iswc-tag>Etiqueta</iswc-tag><iswc-tag color="info">Info</iswc-tag><iswc-tag color="warning">Pendiente</iswc-tag></div>
    <iswc-callout>Aviso con el color de la paleta.</iswc-callout>
    <div class="fila"><iswc-progress-ring value="65"></iswc-progress-ring><iswc-spinner></iswc-spinner></div>
  </iswc-card>
  <iswc-card>
    <iswc-heading level="3">Navegación</iswc-heading>
    <iswc-breadcrumb><iswc-breadcrumb-item>Inicio</iswc-breadcrumb-item><iswc-breadcrumb-item>Ventas</iswc-breadcrumb-item><iswc-breadcrumb-item>Pedido 128</iswc-breadcrumb-item></iswc-breadcrumb>
    <iswc-tab-group><iswc-tab slot="nav" panel="uno">Resumen</iswc-tab><iswc-tab slot="nav" panel="dos">Detalle</iswc-tab><iswc-tab-panel name="uno">Contenido del resumen.</iswc-tab-panel><iswc-tab-panel name="dos">Contenido del detalle.</iswc-tab-panel></iswc-tab-group>
    <iswc-pagination page="3" pages="9"></iswc-pagination>
  </iswc-card>
  <iswc-card>
    <iswc-heading level="3">Menús y paneles</iswc-heading>
    <div class="fila"><iswc-dropdown><iswc-button slot="trigger" variant="outlined">Acciones</iswc-button><iswc-dropdown-item value="ver">Ver</iswc-dropdown-item><iswc-dropdown-item value="editar">Editar</iswc-dropdown-item><iswc-dropdown-item value="borrar">Borrar</iswc-dropdown-item></iswc-dropdown></div>
    <iswc-details summary="Más información" open>Texto dentro de un panel plegable.</iswc-details>
  </iswc-card>
  <iswc-card>
    <iswc-heading level="3">Tabla</iswc-heading>
    <div class="tabla"><table>
      <thead><tr><th scope="col">Pedido</th><th scope="col">Estado</th><th scope="col">Total</th></tr></thead>
      <tbody>
        <tr><td>128</td><td><iswc-badge color="success">Pagado</iswc-badge></td><td>$ 84.000</td></tr>
        <tr><td>129</td><td><iswc-badge color="warning">Pendiente</iswc-badge></td><td>$ 32.500</td></tr>
        <tr><td>130</td><td><iswc-badge color="danger">Anulado</iswc-badge></td><td>$ 18.900</td></tr>
      </tbody>
    </table></div>
  </iswc-card>
  <iswc-card>
    <iswc-heading level="3">Diálogo</iswc-heading>
    <iswc-button id="abrir" variant="outlined">Abrir diálogo</iswc-button>
    <iswc-dialog id="dialogo" for="abrir" label="Confirmar pedido">
      <p>El pedido 128 sale hoy a las 5:00 p. m.</p>
      <iswc-button slot="footer" variant="outlined" data-dialog="close">Cancelar</iswc-button>
      <iswc-button slot="footer" data-dialog="close">Confirmar</iswc-button>
    </iswc-dialog>
  </iswc-card>
  <iswc-card class="ancho">
    <iswc-heading level="3">Calendario</iswc-heading>
    <iswc-full-calendar view="month" date="2026-12-15" first-day="1"></iswc-full-calendar>
  </iswc-card>
  <iswc-split-panel class="ancho" position="40"><iswc-card slot="start">Panel izquierdo</iswc-card><iswc-card slot="end">Panel derecho</iswc-card></iswc-split-panel>
  <iswc-code class="ancho" lang="js">// Precio con impuesto
const total = (precio, iva = 0.19) =&gt; precio * (1 + iva);
console.log("Total:", total(1200));</iswc-code>
</main>
`);
