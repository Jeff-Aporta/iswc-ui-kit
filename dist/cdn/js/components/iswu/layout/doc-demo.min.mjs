<<<<<<< HEAD
import"../../../../_chunks/chunk-NTYDDMEE.mjs";import"../../../../_chunks/chunk-EDK3MFAV.mjs";import"../../../../_chunks/chunk-JJSP2L7H.mjs";import"../../../../_chunks/chunk-PPQDEZV3.mjs";import"../../../../_chunks/chunk-Y7JOSPWB.mjs";import"../../../../_chunks/chunk-IXYI35VU.mjs";import"../../../../_chunks/chunk-7BSMDIWT.mjs";import"../../../../_chunks/chunk-FHCGN2HW.mjs";import"../../../../_chunks/chunk-2RZOMVPB.mjs";import"../../../../_chunks/chunk-JAQH67RI.mjs";import"../../../../_chunks/chunk-M4SMULZU.mjs";import"../../../../_chunks/chunk-LM7C6TX5.mjs";import"../../../../_chunks/chunk-TLJMT6DZ.mjs";import"../../../../_chunks/chunk-GHZXRHJP.mjs";import{emit as m,IswcElement as h,define as p}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-element.min.mjs";var v=["iswc-palettes-default","iswc-doc-shell","iswc-doc-presentation"],g=["highlight-pre","demo-code","docs-chrome","cdn-panel","view-sources","demo-file-meta"];function w(){return globalThis.iswcLoader||null}function d(s,t){if(s==null||s.trim()==="")return t;try{let e=JSON.parse(s);if(Array.isArray(e)&&e.every(i=>typeof i=="string"))return e}catch{}return s.split(/[,\s]+/).map(e=>e.trim()).filter(Boolean)}var n=class extends h{static tag="iswc-doc-demo";static shadowInit=null;static deps=["iswc-button","iswc-icon"];#e=!1;#t=!1;static observed=["brand","brand-icon","brand-href","brand-label","nav-label","drawer-label","storage-key-nav","tools-label","page-styles","page-modules","dev"];get ready(){return this.dataset.ready==="1"}whenReady(){return this.ready?Promise.resolve(this):new Promise(t=>{this.addEventListener("iswc-doc-demo-ready",()=>t(this),{once:!0})})}connectedCallback(){super.connectedCallback(),this.querySelector(":scope > .shell-bar")?this.#s():this.#i(),this.#o(),this.#a()}attributeChangedCallback(){this.isConnected&&this.querySelector(":scope > .shell-bar")&&this.#s()}#i(){let t=this.getAttribute("brand")||"ISWC",e=this.getAttribute("brand-icon")||"mdi:apps-box",i=this.getAttribute("brand-href")||"./",o=this.getAttribute("brand-label")||"Inicio (Home)",l=this.getAttribute("nav-label")||"Componentes",a=this.getAttribute("drawer-label")||l,b=this.getAttribute("storage-key-nav")||"iswc-doc-nav",u=this.getAttribute("tools-label")||"Herramientas";this.innerHTML=`
=======
import"../../../../_chunks/chunk-NTYDDMEE.mjs";import"../../../../_chunks/chunk-T2AOYJQP.mjs";import"../../../../_chunks/chunk-EUUM2YAL.mjs";import"../../../../_chunks/chunk-PPQDEZV3.mjs";import"../../../../_chunks/chunk-JF53GTZN.mjs";import"../../../../_chunks/chunk-GATEDYVD.mjs";import"../../../../_chunks/chunk-32PSM6X5.mjs";import"../../../../_chunks/chunk-FPSS2DTQ.mjs";import"../../../../_chunks/chunk-5WJGZA5F.mjs";import"../../../../_chunks/chunk-UIPKV2RC.mjs";import"../../../../_chunks/chunk-PXED3YFB.mjs";import"../../../../_chunks/chunk-2RZOMVPB.mjs";import"../../../../_chunks/chunk-JAQH67RI.mjs";import"../../../../_chunks/chunk-GHZXRHJP.mjs";import{emit as m,IswcElement as h,define as p}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-element.min.mjs";var v=["iswc-palettes-default","iswc-doc-shell","iswc-doc-presentation"],g=["highlight-pre","demo-code","docs-chrome","cdn-panel","view-sources","demo-file-meta"];function w(){return globalThis.iswcLoader||null}function d(s,t){if(s==null||s.trim()==="")return t;try{let e=JSON.parse(s);if(Array.isArray(e)&&e.every(i=>typeof i=="string"))return e}catch{}return s.split(/[,\s]+/).map(e=>e.trim()).filter(Boolean)}var n=class extends h{static tag="iswc-doc-demo";static shadowInit=null;static deps=["iswc-button","iswc-icon"];#e=!1;#t=!1;static observed=["brand","brand-icon","brand-href","brand-label","nav-label","drawer-label","storage-key-nav","tools-label","page-styles","page-modules","dev"];get ready(){return this.dataset.ready==="1"}whenReady(){return this.ready?Promise.resolve(this):new Promise(t=>{this.addEventListener("iswc-doc-demo-ready",()=>t(this),{once:!0})})}connectedCallback(){super.connectedCallback(),this.querySelector(":scope > .shell-bar")?this.#s():this.#i(),this.#o(),this.#a()}attributeChangedCallback(){this.isConnected&&this.querySelector(":scope > .shell-bar")&&this.#s()}#i(){let t=this.getAttribute("brand")||"ISWC",e=this.getAttribute("brand-icon")||"mdi:apps-box",i=this.getAttribute("brand-href")||"./",o=this.getAttribute("brand-label")||"Inicio (Home)",l=this.getAttribute("nav-label")||"Componentes",a=this.getAttribute("drawer-label")||l,b=this.getAttribute("storage-key-nav")||"iswc-doc-nav",u=this.getAttribute("tools-label")||"Herramientas";this.innerHTML=`
>>>>>>> origin/main
      <header class="shell-bar" id="shellBar">
        <a class="shell-brand" id="shellBrand" href="${r(i)}" aria-label="${r(o)}">
          <iswc-icon class="shell-brand__icon" icon="${r(e)}" aria-hidden="true"></iswc-icon>
          <span class="shell-brand__text">${f(t)}</span>
        </a>

        <iswc-button class="shell-menu-btn" id="navToggle" color="text" variant="plain" pill type="button"
                aria-expanded="false" aria-controls="navDrawer"
                aria-label="Abrir el cat\xE1logo de componentes" title="Cat\xE1logo de componentes" hidden>
          <iswc-icon slot="start" icon="mdi:menu"></iswc-icon>
        </iswc-button>

        <iswc-palette-selector id="brandPalette" scope="root" aria-label="Elegir paleta"></iswc-palette-selector>

        <div class="shell-tools" role="toolbar" aria-label="${r(u)}">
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

      <iswc-split-panel id="mainSplit" class="main-split" orientation="horizontal" position-in-pixels="200" primary="start" storage-key="${r(b)}">
        <nav class="shell-nav" slot="start" id="shellNav" aria-label="${r(l)}"></nav>
        <div class="preview-stage" slot="end">
          <iswc-preview-component class="preview-host" id="previewHost" hidden></iswc-preview-component>
          <iframe class="preview-frame" id="previewFrame" title="Vista del componente"></iframe>
        </div>
      </iswc-split-panel>

      <iswc-drawer id="navDrawer" class="shell-nav-drawer" placement="start" light-dismiss
                 label="${r(a)}"></iswc-drawer>
    `}#s(){let t=this.getAttribute("brand");if(t!=null){let a=this.querySelector(".shell-brand__text");a&&(a.textContent=t)}let e=this.getAttribute("brand-icon");if(e!=null){let a=this.querySelector(".shell-brand__icon");a&&a.setAttribute("icon",e)}let i=this.getAttribute("brand-href");if(i!=null){let a=this.querySelector("#shellBrand");a&&a.setAttribute("href",i)}let o=this.getAttribute("storage-key-nav");o!=null&&this.querySelector("#mainSplit")?.setAttribute("storage-key",o);let l=this.getAttribute("tools-label");l!=null&&this.querySelector(".shell-tools")?.setAttribute("aria-label",l)}async#a(){if(this.#e)return;this.#e=!0;let t=w();if(!t){console.warn("[iswc-doc-demo] iswcLoader no disponible");return}let e=d(this.getAttribute("page-styles"),v),i=d(this.getAttribute("page-modules"),[...g]);this.hasAttribute("dev")&&!i.includes("dev-reload")&&i.push("dev-reload");try{t.loadPageStyles(e),await t.loadPageModules(i).catch(o=>console.warn("[iswc-doc-demo] page modules",o))}catch(o){console.error("[iswc-doc-demo] boot",o)}}#o(){this.#t||(this.#t=!0,document.documentElement.dataset.kitShell="1",this.dataset.ready="1",this.dispatchEvent(new CustomEvent("iswc-doc-demo-ready",{bubbles:!0,composed:!0})),window.dispatchEvent(new Event("iswc-gallery-shell-ready")))}},c=class extends h{static tag="iswc-demo";static shadowInit=null;#e=null;connectedCallback(){this.classList.add("demo"),this.#t(),m(this,"iswc-demo-connected")}static observed=["heading"];attributeChangedCallback(){this.isConnected&&this.#t()}#t(){let t=this.getAttribute("heading")||"";if(!t){this.#e?.remove(),this.#e=null;return}if(!this.#e){let e=document.createElement("p");e.className="demo__heading",this.#e=e,this.prepend(e)}this.#e.textContent=t}};function r(s){return s.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")}function f(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}p(n,"IswcDocDemo");p(c,"IswcDemo");
