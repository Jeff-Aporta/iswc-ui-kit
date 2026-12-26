import"../../../../_chunks/chunk-3T7X33ES.mjs";import"../../../../_chunks/chunk-QD4XG6QM.mjs";import"../../../../_chunks/chunk-EQQXJF76.mjs";import"../../../../_chunks/chunk-ARIBAVG7.mjs";import"../../../../_chunks/chunk-GVPWMK2Z.mjs";import"../../../../_chunks/chunk-5ZRU4JE6.mjs";import"../../../../_chunks/chunk-S6PPPFPZ.mjs";import"../../../../_chunks/chunk-FW75KAAX.mjs";import"../../../../_chunks/chunk-RLRLHP3C.mjs";import"../../../../_chunks/chunk-GYVRCQG2.mjs";import"../../../../_chunks/chunk-I3PXXHLS.mjs";import"../../../../_chunks/chunk-5JD4Y4TX.mjs";import"../../../../_chunks/chunk-6FHVB76K.mjs";import"../../../../_chunks/chunk-PTWNNIIU.mjs";import"../../../../_chunks/chunk-RX5RWVS3.mjs";import"../../../../_chunks/chunk-OLK75XXO.mjs";import"../../../../_chunks/chunk-JAQH67RI.mjs";import"../../../../_chunks/chunk-BVGLIJEM.mjs";import"../../../../_chunks/chunk-GHZXRHJP.mjs";import{emit as m,IswcElement as h,define as p}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@f50d0523c680e52d29be8ceb1c6b2c0a260ff03a/dist/cdn/core/iswc-element.min.mjs";var v=["iswc-palettes-default","iswc-doc-shell","iswc-doc-presentation"],g=["highlight-pre","demo-code","docs-chrome","cdn-panel","view-sources","demo-file-meta"];function w(){return globalThis.iswcLoader||null}function d(i,t){if(i==null||i.trim()==="")return t;try{let e=JSON.parse(i);if(Array.isArray(e)&&e.every(s=>typeof s=="string"))return e}catch{}return i.split(/[,\s]+/).map(e=>e.trim()).filter(Boolean)}var n=class extends h{static tag="iswc-doc-demo";static shadowInit=null;static deps=["iswc-button","iswc-icon"];#e=!1;#t=!1;static observed=["brand","brand-icon","brand-href","brand-label","nav-label","drawer-label","storage-key-nav","tools-label","page-styles","page-modules","dev"];get ready(){return this.dataset.ready==="1"}whenReady(){return this.ready?Promise.resolve(this):new Promise(t=>{this.addEventListener("iswc-doc-demo-ready",()=>t(this),{once:!0})})}connectedCallback(){super.connectedCallback(),this.querySelector(":scope > .shell-bar")?this.#i():this.#s(),this.#r(),this.#a()}attributeChangedCallback(){this.isConnected&&this.querySelector(":scope > .shell-bar")&&this.#i()}#s(){let t=this.getAttribute("brand")||"ISWC",e=this.getAttribute("brand-icon")||"mdi:apps-box",s=this.getAttribute("brand-href")||"./",r=this.getAttribute("brand-label")||"Inicio (Home)",l=this.getAttribute("nav-label")||"Componentes",a=this.getAttribute("drawer-label")||l,b=this.getAttribute("storage-key-nav")||"iswc-doc-nav",u=this.getAttribute("tools-label")||"Herramientas";this.innerHTML=`
      <header class="shell-bar" id="shellBar">
        <a class="shell-brand" id="shellBrand" href="${o(s)}" aria-label="${o(r)}">
          <iswc-icon class="shell-brand__icon" icon="${o(e)}" aria-hidden="true"></iswc-icon>
          <span class="shell-brand__text">${f(t)}</span>
        </a>

        <iswc-button class="shell-menu-btn" id="navToggle" color="text" variant="plain" pill type="button"
                aria-expanded="false" aria-controls="navDrawer"
                aria-label="Abrir el cat\xE1logo de componentes" title="Cat\xE1logo de componentes" hidden>
          <iswc-icon slot="start" icon="mdi:menu"></iswc-icon>
        </iswc-button>

        <iswc-palette-selector id="brandPalette" scope="root" aria-label="Elegir paleta"></iswc-palette-selector>

        <div class="shell-tools" role="toolbar" aria-label="${o(u)}">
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

      <iswc-split-panel id="mainSplit" class="main-split" orientation="horizontal" position-in-pixels="200" primary="start" storage-key="${o(b)}">
        <nav class="shell-nav" slot="start" id="shellNav" aria-label="${o(l)}"></nav>
        <div class="preview-stage" slot="end">
          <iswc-preview-component class="preview-host" id="previewHost" hidden></iswc-preview-component>
          <iframe class="preview-frame" id="previewFrame" title="Vista del componente"></iframe>
        </div>
      </iswc-split-panel>

      <iswc-drawer id="navDrawer" class="shell-nav-drawer" placement="start" light-dismiss
                 label="${o(a)}"></iswc-drawer>
    `}#i(){let t=this.getAttribute("brand");if(t!=null){let a=this.querySelector(".shell-brand__text");a&&(a.textContent=t)}let e=this.getAttribute("brand-icon");if(e!=null){let a=this.querySelector(".shell-brand__icon");a&&a.setAttribute("icon",e)}let s=this.getAttribute("brand-href");if(s!=null){let a=this.querySelector("#shellBrand");a&&a.setAttribute("href",s)}let r=this.getAttribute("storage-key-nav");r!=null&&this.querySelector("#mainSplit")?.setAttribute("storage-key",r);let l=this.getAttribute("tools-label");l!=null&&this.querySelector(".shell-tools")?.setAttribute("aria-label",l)}async#a(){if(this.#e)return;this.#e=!0;let t=w();if(!t){console.warn("[iswc-doc-demo] iswcLoader no disponible");return}let e=d(this.getAttribute("page-styles"),v),s=d(this.getAttribute("page-modules"),[...g]);this.hasAttribute("dev")&&!s.includes("dev-reload")&&s.push("dev-reload");try{t.loadPageStyles(e),await t.loadPageModules(s).catch(r=>console.warn("[iswc-doc-demo] page modules",r))}catch(r){console.error("[iswc-doc-demo] boot",r)}}#r(){this.#t||(this.#t=!0,document.documentElement.dataset.kitShell="1",this.dataset.ready="1",this.dispatchEvent(new CustomEvent("iswc-doc-demo-ready",{bubbles:!0,composed:!0})),window.dispatchEvent(new Event("iswc-gallery-shell-ready")))}},c=class extends h{static tag="iswc-demo";static shadowInit=null;#e=null;connectedCallback(){this.classList.add("demo"),this.#t(),m(this,"iswc-demo-connected")}static observed=["heading"];attributeChangedCallback(){this.isConnected&&this.#t()}#t(){let t=this.getAttribute("heading")||"";if(!t){this.#e?.remove(),this.#e=null;return}if(!this.#e){let e=document.createElement("p");e.className="demo__heading",this.#e=e,this.prepend(e)}this.#e.textContent=t}};function o(i){return i.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")}function f(i){return i.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}p(n,"IswcDocDemo");p(c,"IswcDemo");
