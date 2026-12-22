import{d as V}from"../../../../_chunks/chunk-WD4GIVF4.mjs";import{g as so}from"../../../../_chunks/chunk-EHE2V5QS.mjs";import{a as ao,b as no,c,d as l,e as k,f as w,g as d,h as P,i as n}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as wo}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@dbb41bcf0dcc9a03932a84d5178c6405c431f957/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as xo,prop as h,watch as Po}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@dbb41bcf0dcc9a03932a84d5178c6405c431f957/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as Mo}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@dbb41bcf0dcc9a03932a84d5178c6405c431f957/dist/cdn/core/localize.min.mjs";import{html as Y,repetir as Do}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@dbb41bcf0dcc9a03932a84d5178c6405c431f957/dist/cdn/core/plantilla.min.mjs";var go=[{id:"efectivo",nombre:"Efectivo"},{id:"tarjeta",nombre:"Tarjeta"},{id:"transferencia",nombre:"Transferencia"}];function p(a){let s=Number(a);return Number.isFinite(s)?s:0}function R(a){return String(a??"").trim()}function co(a){let s=Array.isArray(a)?a:[],r=[],u=new Set;for(let m of s){if(!m||typeof m!="object")continue;let v=m,b=R(v.id),g=R(v.nombre);if(!b||!g||u.has(b))continue;u.add(b);let M=R(v.nota);r.push({id:b,nombre:g,nota:M||void 0})}return r.length?r:go.map(m=>({...m}))}function W(a,s){let r=R(s);return a.find(u=>u.id===r)??null}function E(a,s){let r=W(a,s);return r?r.id:a[0]?.id??""}function O(a,s){let r=Math.max(0,p(a));return Math.min(Math.max(0,p(s)),r)}function yo(a,s){let r=Math.max(0,p(s));return Math.max(0,p(a))*r/100}function X(a){let s=Math.max(0,p(a?.consumo)),r=O(s,p(a?.descuento)),u=s-r,m=Math.max(0,p(a?.propinaPorcentaje)),v=m>0?yo(u,m):Math.max(0,p(a?.propina)),b=a?.decimals===void 0?2:Math.max(0,Math.trunc(p(a.decimals))),g=V(Math.min(v,u),b),M=R(a?.currency)||"USD";return{consumo:s,descuento:r,propina:g,total:V(u+g,b),base:u,currency:M}}function lo(a){let s=a??{};return{metodo:R(s.metodo),descuento:Math.max(0,p(s.descuento)),propina:Math.max(0,p(s.propina)),propinaPorcentaje:Math.max(0,p(s.propinaPorcentaje))}}function uo(a){return{id:"estado",metodo:a.metodo,descuento:a.descuento,propina:a.propina,propinaPorcentaje:a.propinaPorcentaje}}var po='@charset "UTF-8";:host{--_borde: var(--iswc-border);--_borde-suave: var(--iswc-border-soft);--_fondo: var(--iswc-bg-elev);--_texto: var(--iswc-text);--_texto-suave: var(--iswc-text-soft);--_acento: var(--iswc-accent);display:block;color:var(--_texto);font-family:var(--iswc-sans, inherit)}.base{display:grid;gap:var(--iswc-space-m);padding:var(--iswc-space-m);border:.0625em solid var(--_borde-suave);border-radius:var(--iswc-radius);background:var(--_fondo);box-sizing:border-box}.metodos{display:flex;flex-wrap:wrap;gap:var(--iswc-space-xs) var(--iswc-space-m);margin:0;padding:0;border:0}.leyenda{padding:0;color:var(--_texto-suave);font-size:.8125em;font-weight:600}.metodo{display:inline-flex;align-items:center;gap:var(--iswc-space-2xs);font-size:.875em;cursor:pointer}.metodo-radio{accent-color:var(--_acento);cursor:pointer}.metodo-radio:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}.metodo-radio[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}.metodo-nota{color:var(--_texto-suave);font-size:.8125em}.descuento,.propina{display:flex;flex-wrap:wrap;align-items:center;gap:var(--iswc-space-xs)}.descuento-campo,.propina-campo{flex:1 1 12em;min-inline-size:10em}.boton{padding:.25em .75em;border:.0625em solid var(--_borde);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);cursor:pointer;font-size:.8125em}.boton:hover{background:var(--iswc-control-bg-hover)}.boton:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}.boton[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}.boton-pagar{padding-inline:1.25em;--iswc-fill-flag-base: var(--_acento);--iswc-fill-bg: oklch(from var(--iswc-fill-flag-base) min(l, calc(.5 + clamp(0, round( calc((l - (.65 + c/2))*1000) , 1), 1)) ) c h);--iswc-fill-text: oklch(from var(--iswc-fill-flag-base) calc(1 - clamp(0, round( calc((l - (.65 + c/2))*1000) , 1), 1)) 0 0);--iswc-fill-anti: oklch(from var(--iswc-fill-flag-base) clamp(0, round( calc((l - (.65 + c/2))*1000) , 1), 1) 0 0);--iswc-fill-bg-hover: color-mix(in oklab, var(--iswc-fill-bg) 86%, var(--iswc-fill-anti));--iswc-fill-bg-active: color-mix(in oklab, var(--iswc-fill-bg) 74%, var(--iswc-fill-anti));background:var(--iswc-fill-bg);border-color:transparent;color:var(--iswc-fill-text);font-size:.875em;font-weight:600}.boton-pagar:hover{background:var(--iswc-fill-bg-hover)}.boton-pagar:active{background:var(--iswc-fill-bg-active)}.resumen{padding-block-start:var(--iswc-space-xs);border-block-start:.0625em solid var(--_borde-suave)}.resumen-lista{display:grid;gap:var(--iswc-space-2xs);margin:0}.fila{display:flex;align-items:center;justify-content:space-between;gap:var(--iswc-space-s);font-size:.875em}.fila-etiqueta{color:var(--_texto-suave)}.fila-valor{margin:0;font-variant-numeric:tabular-nums}.fila-final{font-size:1em;font-weight:600}.acciones{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:var(--iswc-space-xs)}';(()=>{var u,m,v,b,g,M,Z,I,oo,eo,to,io,ro,t,C,F,L,U,H,B,Q,G,J,K,S,D,$,j,i,mo,z,q,A,N,T,ho,f,fo,bo,vo,x;Mo("es",{formaDePago:"Forma de pago",descuento:"Descuento",propina:"Propina",consumo:"Consumo",total:"Total",quitarDescuento:"Quitar el descuento",pagar:"Pagar",resumen:"Resumen del cobro"});let a="@der/navegador",s={plural:"cobros",singular:"cobro",schema:{columns:{id:{type:"string",pk:!0,length:40},metodo:{type:"string",length:40},descuento:{type:"float"},propina:{type:"float"},propinaPorcentaje:{type:"float"}}}};class r extends(ro=xo,io=[h({type:"num"})],to=[h()],eo=[h({type:"num"})],oo=[h({type:"json",reflect:!1})],I=[h()],Z=[h({type:"num"})],M=[h({type:"num"})],g=[h({type:"num"})],b=[h({vacio:!0})],v=[h({type:"bool"})],m=[h()],u=[Po("consumo")],ro){constructor(){super(...arguments);c(t,5,this);d(this,i);d(this,C,c(t,8,this,0)),c(t,11,this);d(this,F,c(t,12,this,"USD")),c(t,15,this);d(this,L,c(t,16,this,2)),c(t,19,this);d(this,U,c(t,20,this,[])),c(t,23,this);d(this,H,c(t,24,this,"")),c(t,27,this);d(this,B,c(t,28,this,0)),c(t,31,this);d(this,Q,c(t,32,this,0)),c(t,35,this);d(this,G,c(t,36,this,0)),c(t,39,this);d(this,J,c(t,40,this,"iswc-checkout-sheet")),c(t,43,this);d(this,K,c(t,44,this,!1)),c(t,47,this);d(this,S,c(t,48,this,"")),c(t,51,this);d(this,D,!1);d(this,$,!1);d(this,j,null);d(this,q,o=>{let e=o.detail;P(this,D,!0),this.descuento=Math.max(0,Number(e?.value??0)),n(this,i,x).call(this),n(this,i,f).call(this,"descuento")});d(this,A,o=>{let e=o.detail;P(this,$,!0),this.propina=Math.max(0,Number(e?.amount??0)),this.propinaPorcentaje=e?.mode==="amount"?0:Math.max(0,Number(e?.percent??0)),n(this,i,x).call(this),n(this,i,f).call(this,"propina")});d(this,N,()=>{this.quitarDescuento()});d(this,T,()=>{this.pagar()})}onConnected(){n(this,i,fo).call(this)}onDisconnected(){P(this,j,null)}actualizado(){let o=this.resumen;this.estado("discounted",o.descuento>0),this.estado("tipped",o.propina>0),this.estado("zero",o.consumo<=0),n(this,i,ho).call(this)}alCambiarConsumo(){let o=O(this.consumo,this.descuento);o!==this.descuento&&(this.descuento=o)}get resumen(){return X({consumo:this.consumo,descuento:this.descuento,propina:this.propina,propinaPorcentaje:this.propinaPorcentaje,currency:this.currency,decimals:this.decimals})}get total(){return this.resumen.total}get metodosDisponibles(){return co(this.metodos)}get metodoActual(){return W(this.metodosDisponibles,E(this.metodosDisponibles,this.metodo))}setMetodo(o){if(this.readOnly)return;let e=E(this.metodosDisponibles,o);!e||e===this.metodo||(this.metodo=e,n(this,i,x).call(this),n(this,i,f).call(this,"metodo"))}aplicarDescuento(o){if(this.readOnly)return;let e=O(this.consumo,Number(o));e!==this.descuento&&(this.descuento=e,n(this,i,x).call(this),n(this,i,f).call(this,"descuento"))}quitarDescuento(){this.readOnly||this.descuento<=0||(this.descuento=0,n(this,i,x).call(this),n(this,i,f).call(this,"descuento"))}setPropina(o){if(this.readOnly)return;let e=Math.min(Math.max(0,Number(o)||0),this.resumen.base);e===this.propina&&this.propinaPorcentaje===0||(this.propina=e,this.propinaPorcentaje=0,n(this,i,x).call(this),n(this,i,f).call(this,"propina"))}setPropinaPorcentaje(o){if(this.readOnly)return;let e=Math.max(0,Number(o)||0);e!==this.propinaPorcentaje&&(this.propinaPorcentaje=e,this.propina=e>0?X({consumo:this.consumo,descuento:this.descuento,propinaPorcentaje:e,decimals:this.decimals}).propina:0,n(this,i,x).call(this),n(this,i,f).call(this,"propina"))}pagar(){if(this.readOnly)return!1;let o=this.resumen;if(o.consumo<=0)return!1;let e=this.metodoActual;return this.emit("iswc-checkout-pay",{...o,metodo:e?.id??"",metodoNombre:e?.nombre??""}),n(this,i,f).call(this,"pago"),!0}render(){let o=this.resumen,e=this.metodosDisponibles,_=E(e,this.metodo);return Y`
        <div class="base" part="base">
          <fieldset class="metodos" part="metodos">
            <legend class="leyenda">${this.t("formaDePago")}</legend>
            ${Do(e,y=>y.id,y=>n(this,i,mo).call(this,y,y.id===_))}
          </fieldset>

          <div class="descuento" part="descuento">
            <iswc-money-input
              class="descuento-campo"
              part="descuento-campo"
              label=${this.t("descuento")}
              currency=${this.currency}
              decimals=${String(this.decimals)}
              ?disabled=${this.readOnly}
              @iswc-money-change=${w(this,q)}
            ></iswc-money-input>
            <button
              class="boton boton-quitar"
              part="quitar"
              type="button"
              ?disabled=${this.readOnly||this.descuento<=0}
              @click=${w(this,N)}
            >${this.t("quitarDescuento")}</button>
          </div>

          <div class="propina" part="propina">
            <iswc-tips-input
              class="propina-campo"
              part="propina-campo"
              label=${this.t("propina")}
              base=${String(o.base)}
              currency=${this.currency}
              decimals=${String(this.decimals)}
              percent="0"
              ?disabled=${this.readOnly}
              @iswc-tips-change=${w(this,A)}
            ></iswc-tips-input>
          </div>

          <div class="resumen" part="resumen" role="status" aria-live="polite" aria-label=${this.t("resumen")}>
            <dl class="resumen-lista">
              <div class="fila" part="resumen-consumo">
                <dt class="fila-etiqueta">${this.t("consumo")}</dt>
                <dd class="fila-valor">${n(this,i,z).call(this,o.consumo)}</dd>
              </div>
              <div class="fila" part="resumen-descuento" ?hidden=${o.descuento<=0}>
                <dt class="fila-etiqueta">${this.t("descuento")}</dt>
                <dd class="fila-valor">-${n(this,i,z).call(this,o.descuento)}</dd>
              </div>
              <div class="fila" part="resumen-propina" ?hidden=${o.propina<=0}>
                <dt class="fila-etiqueta">${this.t("propina")}</dt>
                <dd class="fila-valor">${n(this,i,z).call(this,o.propina)}</dd>
              </div>
              <div class="fila fila-final" part="resumen-total">
                <dt class="fila-etiqueta">${this.t("total")}</dt>
                <dd class="fila-valor">${n(this,i,z).call(this,o.total)}</dd>
              </div>
            </dl>
          </div>

          <div class="acciones" part="footer">
            <button
              class="boton boton-pagar"
              part="pagar"
              type="button"
              ?disabled=${this.readOnly||o.consumo<=0}
              @click=${w(this,T)}
            >${this.payLabel||this.t("pagar")}</button>
            <slot name="footer"></slot>
          </div>
        </div>`}}t=ao(ro),C=new WeakMap,F=new WeakMap,L=new WeakMap,U=new WeakMap,H=new WeakMap,B=new WeakMap,Q=new WeakMap,G=new WeakMap,J=new WeakMap,K=new WeakMap,S=new WeakMap,D=new WeakMap,$=new WeakMap,j=new WeakMap,i=new WeakSet,mo=function(o,e){return Y`
        <label class="metodo" part="metodo">
          <input
            class="metodo-radio"
            part="metodo-radio"
            type="radio"
            name="iswc-checkout-metodo"
            value=${o.id}
            .checked=${e}
            ?disabled=${this.readOnly}
            @change=${()=>this.setMetodo(o.id)}
          >
          <span class="metodo-nombre" part="metodo-nombre">${o.nombre}</span>
          ${o.nota?Y`<span class="metodo-nota">${o.nota}</span>`:""}
        </label>`},z=function(o){return so(o,this.currency,this.locale,this.decimals)},q=new WeakMap,A=new WeakMap,N=new WeakMap,T=new WeakMap,ho=function(){if(w(this,D))P(this,D,!1);else{let e=this.shadowRoot?.querySelector("iswc-money-input");e&&typeof e.value=="number"&&e.value!==this.descuento&&(e.value=this.descuento)}if(w(this,$)){P(this,$,!1);return}let o=this.shadowRoot?.querySelector("iswc-tips-input");if(o){if(this.propinaPorcentaje>0){o.percent!==this.propinaPorcentaje&&(o.percent=this.propinaPorcentaje);return}if(this.propina>0){o.amount!==this.propina&&(o.amount=this.propina);return}o.percent!==0&&(o.percent=0)}},f=function(o){this.emit("iswc-checkout-change",{accion:o,resumen:this.resumen,metodo:this.metodoActual?.id??""})},fo=async function(){let o=await n(this,i,vo).call(this);if(P(this,j,o),!o){this.solicitarRender(),n(this,i,f).call(this,"carga");return}let _=(await o.listar(s.plural)).find(y=>String(y.id??"")==="estado");if(_){let y=lo(_);n(this,i,bo).call(this,y)}this.solicitarRender(),n(this,i,f).call(this,"carga")},bo=function(o){let e=this.metodosDisponibles;!this.hasAttribute("metodo")&&o.metodo&&(this.metodo=E(e,o.metodo)),!this.hasAttribute("descuento")&&o.descuento>0&&(this.descuento=O(this.consumo,o.descuento)),!this.hasAttribute("propina")&&o.propina>0&&(this.propina=o.propina),!this.hasAttribute("propina-porcentaje")&&o.propinaPorcentaje>0&&(this.propinaPorcentaje=o.propinaPorcentaje)},vo=async function(){if(!this.base)return null;try{let o=await import(a);if(typeof o.crearMotorNavegador!="function")return null;let e=o.crearMotorNavegador({base:this.base,entidades:[s]});return await e.abrir(),e}catch{return null}},x=async function(){let o=w(this,j);if(!o)return;let e=uo({metodo:this.metodoActual?.id??this.metodo,descuento:this.descuento,propina:this.propina,propinaPorcentaje:this.propinaPorcentaje});try{await o.actualizar(s.plural,"estado",e)||await o.insertar(s.plural,e)}catch{}},l(t,4,"consumo",io,r,C),l(t,4,"currency",to,r,F),l(t,4,"decimals",eo,r,L),l(t,4,"metodos",oo,r,U),l(t,4,"metodo",I,r,H),l(t,4,"descuento",Z,r,B),l(t,4,"propina",M,r,Q),l(t,4,"propinaPorcentaje",g,r,G),l(t,4,"base",b,r,J),l(t,4,"readOnly",v,r,K),l(t,4,"payLabel",m,r,S),l(t,1,"alCambiarConsumo",u,r),no(t,r),k(r,"tag","iswc-checkout-sheet"),k(r,"css",po),k(r,"shadowInit",{mode:"open",delegatesFocus:!0}),k(r,"deps",["iswc-money-input","iswc-tips-input"]),wo(r)})();
