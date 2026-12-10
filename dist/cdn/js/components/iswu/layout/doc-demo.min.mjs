import"../../../../_chunks/chunk-DAWPS5D2.mjs";import"../../../../_chunks/chunk-JU6DMJ7H.mjs";import"../../../../_chunks/chunk-BOJVUMBL.mjs";import"../../../../_chunks/chunk-KLO3MHPD.mjs";import"../../../../_chunks/chunk-PB336FSX.mjs";import"../../../../_chunks/chunk-F24FSJSV.mjs";import"../../../../_chunks/chunk-FWDOYSD7.mjs";import"../../../../_chunks/chunk-VNQ5DARM.mjs";import"../../../../_chunks/chunk-X5AJM55W.mjs";import"../../../../_chunks/chunk-55R4UYKK.mjs";import"../../../../_chunks/chunk-KCQH7OJ2.mjs";import"../../../../_chunks/chunk-QTZRP2QO.mjs";import"../../../../_chunks/chunk-HBSAYTZ5.mjs";import"../../../../_chunks/chunk-JAQH67RI.mjs";import"../../../../_chunks/chunk-GHZXRHJP.mjs";import{IswcElement as h,define as b}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@71727885caceb0839ba1fd0cdaf91347874e0fff/dist/cdn/core/iswc-element.min.mjs";var u=["iswc-palettes-default","iswc-doc-shell","iswc-doc-presentation"],m=["highlight-pre","demo-code","docs-chrome","cdn-panel","view-sources","demo-file-meta"];function w(){return globalThis.iswcLoader||null}function c(s,e){if(s==null||s.trim()==="")return e;try{let t=JSON.parse(s);if(Array.isArray(t)&&t.every(i=>typeof i=="string"))return t}catch{}return s.split(/[,\s]+/).map(t=>t.trim()).filter(Boolean)}var n=class extends h{static tag="iswc-doc-demo";static shadowInit=null;static deps=["iswc-button","iswc-icon"];#e=!1;#t=!1;static observed=["brand","brand-icon","brand-href","brand-label","nav-label","drawer-label","storage-key-nav","tools-label","page-styles","page-modules","dev"];get ready(){return this.dataset.ready==="1"}whenReady(){return this.ready?Promise.resolve(this):new Promise(e=>{this.addEventListener("iswc-doc-demo-ready",()=>e(this),{once:!0})})}connectedCallback(){super.connectedCallback(),this.querySelector(":scope > .shell-bar")?this.#s():this.#i(),this.#r(),this.#a()}attributeChangedCallback(){this.isConnected&&this.querySelector(":scope > .shell-bar")&&this.#s()}#i(){let e=this.getAttribute("brand")||"ISWC",t=this.getAttribute("brand-icon")||"mdi:apps-box",i=this.getAttribute("brand-href")||"./",r=this.getAttribute("brand-label")||"Inicio (Home)",l=this.getAttribute("nav-label")||"Componentes",a=this.getAttribute("drawer-label")||l,d=this.getAttribute("storage-key-nav")||"iswc-doc-nav",p=this.getAttribute("tools-label")||"Herramientas";this.innerHTML=`
      <header class="shell-bar" id="shellBar">
        <a class="shell-brand" id="shellBrand" href="${o(i)}" aria-label="${o(r)}">
          <iswc-icon class="shell-brand__icon" icon="${o(t)}" aria-hidden="true"></iswc-icon>
          <span class="shell-brand__text">${g(e)}</span>
        </a>

        <iswc-button class="shell-menu-btn" id="navToggle" color="text" variant="plain" pill type="button"
                aria-expanded="false" aria-controls="navDrawer"
                aria-label="Abrir el cat\xE1logo de componentes" title="Cat\xE1logo de componentes" hidden>
          <iswc-icon slot="start" icon="mdi:menu"></iswc-icon>
        </iswc-button>

        <iswc-palette-selector id="brandPalette" scope="root" aria-label="Elegir paleta"></iswc-palette-selector>

        <div class="shell-tools" role="toolbar" aria-label="${o(p)}">
          <iswc-button class="shell-icon-btn shell-tool-btn" id="panelsCompactBtn" color="text" variant="plain" pill type="button"
                  aria-pressed="false"
                  aria-label="Compactar paneles laterales" title="Compactar paneles laterales">
            <iswc-icon slot="start" icon="mdi:arrow-collapse-horizontal"></iswc-icon>
          </iswc-button>
        </div>

        <iswc-button class="shell-icon-btn" id="fullscreenBtn" color="text" variant="plain" pill type="button" aria-label="Abrir preview en pantalla completa" title="Abrir preview en pantalla completa">
          <iswc-icon slot="start" icon="mdi:open-in-new"></iswc-icon>
        </iswc-button>

        <iswc-theme-toggle id="themeToggle" scope="root" dark="true"></iswc-theme-toggle>
      </header>

      <iswc-split-panel id="mainSplit" class="main-split" orientation="horizontal" position-in-pixels="200" primary="start" storage-key="${o(d)}">
        <nav class="shell-nav" slot="start" id="shellNav" aria-label="${o(l)}"></nav>
        <div class="preview-stage" slot="end">
          <iswc-preview-component class="preview-host" id="previewHost" hidden></iswc-preview-component>
          <iframe class="preview-frame" id="previewFrame" title="Vista del componente"></iframe>
        </div>
      </iswc-split-panel>

      <iswc-drawer id="navDrawer" class="shell-nav-drawer" placement="start" light-dismiss
                 label="${o(a)}"></iswc-drawer>
    `}#s(){let e=this.getAttribute("brand");if(e!=null){let a=this.querySelector(".shell-brand__text");a&&(a.textContent=e)}let t=this.getAttribute("brand-icon");if(t!=null){let a=this.querySelector(".shell-brand__icon");a&&a.setAttribute("icon",t)}let i=this.getAttribute("brand-href");if(i!=null){let a=this.querySelector("#shellBrand");a&&a.setAttribute("href",i)}let r=this.getAttribute("storage-key-nav");r!=null&&this.querySelector("#mainSplit")?.setAttribute("storage-key",r);let l=this.getAttribute("tools-label");l!=null&&this.querySelector(".shell-tools")?.setAttribute("aria-label",l)}async#a(){if(this.#e)return;this.#e=!0;let e=w();if(!e){console.warn("[iswc-doc-demo] iswcLoader no disponible");return}let t=c(this.getAttribute("page-styles"),u),i=c(this.getAttribute("page-modules"),[...m]);this.hasAttribute("dev")&&!i.includes("dev-reload")&&i.push("dev-reload");try{e.loadPageStyles(t),await e.loadPageModules(i).catch(r=>console.warn("[iswc-doc-demo] page modules",r))}catch(r){console.error("[iswc-doc-demo] boot",r)}}#r(){this.#t||(this.#t=!0,document.documentElement.dataset.kitShell="1",this.dataset.ready="1",this.dispatchEvent(new CustomEvent("iswc-doc-demo-ready",{bubbles:!0,composed:!0})),window.dispatchEvent(new Event("iswc-gallery-shell-ready")))}};function o(s){return s.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")}function g(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}b(n,"IswcDocDemo");
