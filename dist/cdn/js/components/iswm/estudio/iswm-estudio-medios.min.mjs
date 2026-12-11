import"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as N}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@71727885caceb0839ba1fd0cdaf91347874e0fff/dist/cdn/core/iswc-element.min.mjs";var x="";import{IswcElement as F}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@71727885caceb0839ba1fd0cdaf91347874e0fff/dist/cdn/core/iswc-element.min.mjs";import{z as r}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@71727885caceb0839ba1fd0cdaf91347874e0fff/dist/cdn/lib/zod.min.mjs";var $=new Set(["id","class","style","slot","part","title","hidden","lang","dir","role","tabindex","accesskey","draggable","contenteditable","spellcheck","translate","inputmode","popover","inert","autofocus","exportparts","is","name"]),y=o=>new Set(Object.keys(o.shape));function P(o,t,e){for(let s of Object.keys(e))t.has(s)||console.warn(`[${o}] prop no identificada: "${s}"`)}var E=!1;function A(o){if(E||typeof MutationObserver>"u"||typeof document>"u")return;E=!0;let t=e=>{let s=e.localName;if(!s.startsWith(`${o}-`))return;let i=customElements.get(s)?.observedAttributes??[];for(let c of e.getAttributeNames())$.has(c)||c.startsWith("data-")||c.startsWith("aria-")||i.includes(c)||console.warn(`[${s}] atributo no identificado: "${c}"`)};new MutationObserver(e=>{for(let s of e){s.type==="attributes"&&s.target instanceof Element&&t(s.target);for(let i of s.addedNodes)i instanceof Element&&t(i)}}).observe(document.documentElement,{subtree:!0,childList:!0,attributes:!0})}var S=r.object({vista:r.string().default("hola")}),D=r.object({modal:r.boolean().default(!1)}),j=r.object({titulo:r.string().default("Estudio de medios")}),z=r.object({icono:r.string(),titulo:r.string().min(1),texto:r.string().min(1)}),Q=r.object({comando:r.string().min(1),para:r.string().min(1)});var M=new Map;function f(o,t){M.set(o,y(t))}f("iswu-app",S);f("iswu-hola",D);f("iswm-estudio-medios",j);function g(o,t){if(!t||typeof t!="object")return;let e=M.get(o);e&&P(o,e,t)}typeof document<"u"&&A("iswu");var L=o=>String(o??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"),I=Symbol("html-crudo");var k=o=>typeof o=="object"&&o!==null&&I in o,h=(o,...t)=>{let e=[],s=[],i="";for(let a=0;a<o.length;a++){if(i+=o[a],a>=t.length)continue;let n=t[a],u=i.match(/\s+\?([\w-]+)=\s*$/);if(u){i=i.slice(0,i.length-u[0].length)+(n===!0?` ${u[1]}`:"");continue}if(n==null||n===!1||n===!0)continue;let m=typeof n=="function"?i.match(/\s+on([a-zA-Z][\w-]*)=\s*$/):null;if(m){i=`${i.slice(0,i.length-m[0].length)} data-ev="${s.length}"`,s.push({evento:m[1].toLowerCase(),fn:n});continue}for(let l of Array.isArray(n)?n:[n])l==null||l===!1||l===!0||(l instanceof Node?(i+=`<template data-nodo="${e.length}"></template>`,e.push(l)):i+=k(l)?l[I]:L(l))}let c=document.createElement("template");c.innerHTML=i;for(let a of[...c.content.querySelectorAll("template[data-nodo]")])a.replaceWith(e[Number(a.dataset.nodo)]??document.createComment("nodo"));for(let a of[...c.content.querySelectorAll("[data-ev]")]){let n=s[Number(a.dataset.ev)];n&&a.addEventListener(n.evento,n.fn),a.removeAttribute("data-ev")}return c.content};var p=class extends F{#t=null;inicial(){return{}}pintar(t,e){}parcial(t,e){return!1}get props(){return this.#t??=this.inicial(),this.#t}set props(t){g(this.localName,t);let e=this.props;this.#t={...e,...t??{}},this.mounted&&(this.parcial(this.#t,e)||this.#e())}onConnected(){this.#o(),this.#e()}#o(){if(!Object.prototype.hasOwnProperty.call(this,"props"))return;let t=this.props;delete this.props,g(this.localName,t),this.#t={...this.props,...t??{}}}#e(){let t=this.shadow;if(t){for(let e of[...t.childNodes])!(e instanceof HTMLStyleElement)&&!(e instanceof HTMLLinkElement)&&e.remove();this.pintar(t,this.props)}}};var R="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20360%20120%22%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22%231f2937%22%20stroke-width%3D%222%22%3E%3Crect%20x%3D%2210%22%20y%3D%2235%22%20width%3D%2290%22%20height%3D%2250%22%20rx%3D%228%22%2F%3E%3Crect%20x%3D%22260%22%20y%3D%2235%22%20width%3D%2290%22%20height%3D%2250%22%20rx%3D%228%22%2F%3E%3Cpath%20d%3D%22M100%2060h160%22%2F%3E%3Cpath%20d%3D%22M252%2054l8%206-8%206%22%2F%3E%3C%2Fg%3E%3Cg%20font-family%3D%22sans-serif%22%20font-size%3D%2213%22%20fill%3D%22%231f2937%22%20text-anchor%3D%22middle%22%3E%3Ctext%20x%3D%2255%22%20y%3D%2265%22%3EOrigen%3C%2Ftext%3E%3Ctext%20x%3D%22305%22%20y%3D%2265%22%3EDestino%3C%2Ftext%3E%3C%2Fg%3E%3C%2Fsvg%3E",d={src:R,alt:"Diagrama de ejemplo: una caja de origen, una flecha y una caja de destino",caption:"Figura 1 \xB7 origen \u2192 destino"},w={nombre:"Jeff Aporta",detalle:"Autor del estudio"},v={value:"https://jeff-aporta.github.io/iswc-ui-kit/",etiqueta:"QR de la LIB"},C=["Vanilla","Deno","Zod","SCSS"];var b=class extends p{static tag="iswm-estudio-medios";static css=x;static observed=["titulo"];static deps=["iswc-card","iswc-tag","iswc-icon","iswc-figure","iswc-person","iswc-qrcode"];inicial(){return{titulo:this.getAttribute("titulo")??"Estudio de medios"}}onAttributeChanged(t,e,s){t==="titulo"&&(this.props={titulo:s??"Estudio de medios"})}pintar(t,e){t.append(h`
      <header class="cabecera" part="cabecera">
        <h1 class="titulo">${e.titulo}</h1>
        <p class="lema">Los componentes de medios del plugin, juntos en una vista.</p>
        <div class="chips">
          ${C.map(s=>h`<iswc-tag color="neutral" variant="outlined" pill>${s}</iswc-tag>`)}
        </div>
      </header>
      <div class="rejilla" part="rejilla">
        <iswc-card variant="outlined" part="tarjeta">
          <span slot="header" class="cab">
            <iswc-icon icon="mdi:package-variant-closed"></iswc-icon>
            <b>Figura</b>
          </span>
          <iswc-figure src="${d.src}" alt="${d.alt}" caption="${d.caption}"></iswc-figure>
        </iswc-card>
        <iswc-card variant="outlined" part="tarjeta">
          <span slot="header" class="cab">
            <iswc-icon icon="mdi:account-group"></iswc-icon>
            <b>Persona</b>
          </span>
          <iswc-person nombre="${w.nombre}" detalle="${w.detalle}"></iswc-person>
        </iswc-card>
        <iswc-card variant="outlined" part="tarjeta">
          <span slot="header" class="cab">
            <iswc-icon icon="mdi:cog-outline"></iswc-icon>
            <b>QR</b>
          </span>
          <iswc-qrcode value="${v.value}"></iswc-qrcode>
          <p class="nota">${v.etiqueta}</p>
        </iswc-card>
      </div>
    `)}};N(b,"IswmEstudioMedios");
