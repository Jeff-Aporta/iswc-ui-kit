// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<header>
  <h1><code>&lt;iswc-tree&gt;</code>: el orden de la carta se rearrange y se guarda</h1>
  <p>Arrastra un item (o usa <kbd>Alt</kbd>+<kbd>↑</kbd>/<kbd>↓</kbd>) para cambiar el orden; el orden se guarda en la base de datos del navegador (motor de DER). Al recargar la página vuelve igual.</p>
</header>

<section>
  <h2>Con guardado (<code>store-key="carta-demo"</code>)</h2>
  <div class="caja" id="caja"></div>
  <p><button type="button" id="restablecer">Restablecer el orden guardado</button></p>
</section>

<section>
  <h2>Sin guardado (solo reordenar)</h2>
  <div class="caja">
    <iswc-tree selection="multiple" reorderable>
      <iswc-tree-item id="sin-guardar-a" expanded>
        <iswc-icon slot="icon" icon="mdi:folder"></iswc-icon>
        Primero
        <iswc-tree-item id="sin-guardar-a1">uno</iswc-tree-item>
        <iswc-tree-item id="sin-guardar-a2">dos</iswc-tree-item>
      </iswc-tree-item>
      <iswc-tree-item id="sin-guardar-b">
        <iswc-icon slot="icon" icon="mdi:folder"></iswc-icon>
        Segundo
      </iswc-tree-item>
    </iswc-tree>
  </div>
</section>

<section>
  <h2>Estados</h2>
  <div class="caja">
    <iswc-tree selection="single">
      <iswc-tree-item selected>seleccionado</iswc-tree-item>
      <iswc-tree-item disabled>deshabilitado</iswc-tree-item>
      <iswc-tree-item has-children expanded>
        <iswc-icon slot="icon" icon="mdi:folder"></iswc-icon>
        con hijos declarados
      </iswc-tree-item>
      <iswc-tree-item>
        <iswc-icon slot="icon" icon="mdi:file-document"></iswc-icon>
        hoja
      </iswc-tree-item>
    </iswc-tree>
  </div>
</section>

<section>
  <h2>Registro</h2>
  <ul id="log"></ul>
  <p id="error"></p>
</section>
`);
