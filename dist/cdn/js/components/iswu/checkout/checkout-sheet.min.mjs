import{d as V}from"../../../../_chunks/chunk-WD4GIVF4.mjs";import{f as se}from"../../../../_chunks/chunk-QXFSKTIB.mjs";import{a as ne,b as ae,c,d as u,e as E,f as P,g as d,h as x,i as a}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as ye}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as Pe,prop as h,watch as we}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as xe}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/localize.min.mjs";import{html as Y,repetir as Me}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/plantilla.min.mjs";var ve=[{id:"efectivo",nombre:"Efectivo"},{id:"tarjeta",nombre:"Tarjeta"},{id:"transferencia",nombre:"Transferencia"}];function l(n){let s=Number(n);return Number.isFinite(s)?s:0}function R(n){return String(n??"").trim()}function ce(n){let s=Array.isArray(n)?n:[],i=[],p=new Set;for(let m of s){if(!m||typeof m!="object")continue;let v=m,f=R(v.id),g=R(v.nombre);if(!f||!g||p.has(f))continue;p.add(f);let M=R(v.nota);i.push({id:f,nombre:g,nota:M||void 0})}return i.length?i:ve.map(m=>({...m}))}function W(n,s){let i=R(s);return n.find(p=>p.id===i)??null}function O(n,s){let i=W(n,s);return i?i.id:n[0]?.id??""}function k(n,s){let i=Math.max(0,l(n));return Math.min(Math.max(0,l(s)),i)}function ge(n,s){let i=Math.max(0,l(s));return Math.max(0,l(n))*i/100}function X(n){let s=Math.max(0,l(n?.consumo)),i=k(s,l(n?.descuento)),p=s-i,m=Math.max(0,l(n?.propinaPorcentaje)),v=m>0?ge(p,m):Math.max(0,l(n?.propina)),f=n?.decimals===void 0?2:Math.max(0,Math.trunc(l(n.decimals))),g=V(Math.min(v,p),f),M=R(n?.currency)||"USD";return{consumo:s,descuento:i,propina:g,total:V(p+g,f),base:p,currency:M}}function de(n){let s=n??{};return{metodo:R(s.metodo),descuento:Math.max(0,l(s.descuento)),propina:Math.max(0,l(s.propina)),propinaPorcentaje:Math.max(0,l(s.propinaPorcentaje))}}function ue(n){return{id:"estado",metodo:n.metodo,descuento:n.descuento,propina:n.propina,propinaPorcentaje:n.propinaPorcentaje}}var pe='@charset "UTF-8";:host{--_borde: var(--iswc-border);--_borde-suave: var(--iswc-border-soft);--_fondo: var(--iswc-bg-elev);--_texto: var(--iswc-text);--_texto-suave: var(--iswc-text-soft);--_acento: var(--iswc-accent);display:block;color:var(--_texto);font-family:var(--iswc-sans, inherit)}.base{display:grid;gap:var(--iswc-space-m);padding:var(--iswc-space-m);border:.0625em solid var(--_borde-suave);border-radius:var(--iswc-radius);background:var(--_fondo);box-sizing:border-box}.metodos{display:flex;flex-wrap:wrap;gap:var(--iswc-space-xs) var(--iswc-space-m);margin:0;padding:0;border:0}.leyenda{padding:0;color:var(--_texto-suave);font-size:.8125em;font-weight:600}.metodo{display:inline-flex;align-items:center;gap:var(--iswc-space-2xs);font-size:.875em;cursor:pointer}.metodo-radio{accent-color:var(--_acento);cursor:pointer}.metodo-radio:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}.metodo-radio[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}.metodo-nota{color:var(--_texto-suave);font-size:.8125em}.descuento,.propina{display:flex;flex-wrap:wrap;align-items:center;gap:var(--iswc-space-xs)}.descuento-campo,.propina-campo{flex:1 1 12em;min-inline-size:10em}.boton{padding:.25em .75em;border:.0625em solid var(--_borde);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);cursor:pointer;font-size:.8125em}.boton:hover{background:var(--iswc-control-bg-hover)}.boton:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}.boton[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}.boton-pagar{padding-inline:1.25em;background:var(--_acento);border-color:transparent;color:var(--iswc-bg);font-size:.875em;font-weight:600}.boton-pagar:hover{background:var(--_acento);filter:brightness(1.1)}.resumen{padding-block-start:var(--iswc-space-xs);border-block-start:.0625em solid var(--_borde-suave)}.resumen-lista{display:grid;gap:var(--iswc-space-2xs);margin:0}.fila{display:flex;align-items:center;justify-content:space-between;gap:var(--iswc-space-s);font-size:.875em}.fila-etiqueta{color:var(--_texto-suave)}.fila-valor{margin:0;font-variant-numeric:tabular-nums}.fila-final{font-size:1em;font-weight:600}.acciones{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:var(--iswc-space-xs)}';(()=>{var p,m,v,f,g,M,Z,I,ee,oe,te,re,ie,t,C,F,L,U,H,B,Q,G,J,K,S,D,$,j,r,le,z,q,A,N,T,me,b,he,be,fe,w;xe("es",{formaDePago:"Forma de pago",descuento:"Descuento",propina:"Propina",consumo:"Consumo",total:"Total",quitarDescuento:"Quitar el descuento",pagar:"Pagar",resumen:"Resumen del cobro"});let n="@der/navegador",s={plural:"cobros",singular:"cobro",schema:{columns:{id:{type:"string",pk:!0,length:40},metodo:{type:"string",length:40},descuento:{type:"float"},propina:{type:"float"},propinaPorcentaje:{type:"float"}}}};class i extends(ie=Pe,re=[h({type:"num"})],te=[h()],oe=[h({type:"num"})],ee=[h({type:"json",reflect:!1})],I=[h()],Z=[h({type:"num"})],M=[h({type:"num"})],g=[h({type:"num"})],f=[h({vacio:!0})],v=[h({type:"bool"})],m=[h()],p=[we("consumo")],ie){constructor(){super(...arguments);c(t,5,this);d(this,r);d(this,C,c(t,8,this,0)),c(t,11,this);d(this,F,c(t,12,this,"USD")),c(t,15,this);d(this,L,c(t,16,this,2)),c(t,19,this);d(this,U,c(t,20,this,[])),c(t,23,this);d(this,H,c(t,24,this,"")),c(t,27,this);d(this,B,c(t,28,this,0)),c(t,31,this);d(this,Q,c(t,32,this,0)),c(t,35,this);d(this,G,c(t,36,this,0)),c(t,39,this);d(this,J,c(t,40,this,"iswc-checkout-sheet")),c(t,43,this);d(this,K,c(t,44,this,!1)),c(t,47,this);d(this,S,c(t,48,this,"")),c(t,51,this);d(this,D,!1);d(this,$,!1);d(this,j,null);d(this,q,e=>{let o=e.detail;x(this,D,!0),this.descuento=Math.max(0,Number(o?.value??0)),a(this,r,w).call(this),a(this,r,b).call(this,"descuento")});d(this,A,e=>{let o=e.detail;x(this,$,!0),this.propina=Math.max(0,Number(o?.amount??0)),this.propinaPorcentaje=o?.mode==="amount"?0:Math.max(0,Number(o?.percent??0)),a(this,r,w).call(this),a(this,r,b).call(this,"propina")});d(this,N,()=>{this.quitarDescuento()});d(this,T,()=>{this.pagar()})}onConnected(){a(this,r,he).call(this)}onDisconnected(){x(this,j,null)}actualizado(){let e=this.resumen;this.estado("discounted",e.descuento>0),this.estado("tipped",e.propina>0),this.estado("zero",e.consumo<=0),a(this,r,me).call(this)}alCambiarConsumo(){let e=k(this.consumo,this.descuento);e!==this.descuento&&(this.descuento=e)}get resumen(){return X({consumo:this.consumo,descuento:this.descuento,propina:this.propina,propinaPorcentaje:this.propinaPorcentaje,currency:this.currency,decimals:this.decimals})}get total(){return this.resumen.total}get metodosDisponibles(){return ce(this.metodos)}get metodoActual(){return W(this.metodosDisponibles,O(this.metodosDisponibles,this.metodo))}setMetodo(e){if(this.readOnly)return;let o=O(this.metodosDisponibles,e);!o||o===this.metodo||(this.metodo=o,a(this,r,w).call(this),a(this,r,b).call(this,"metodo"))}aplicarDescuento(e){if(this.readOnly)return;let o=k(this.consumo,Number(e));o!==this.descuento&&(this.descuento=o,a(this,r,w).call(this),a(this,r,b).call(this,"descuento"))}quitarDescuento(){this.readOnly||this.descuento<=0||(this.descuento=0,a(this,r,w).call(this),a(this,r,b).call(this,"descuento"))}setPropina(e){if(this.readOnly)return;let o=Math.min(Math.max(0,Number(e)||0),this.resumen.base);o===this.propina&&this.propinaPorcentaje===0||(this.propina=o,this.propinaPorcentaje=0,a(this,r,w).call(this),a(this,r,b).call(this,"propina"))}setPropinaPorcentaje(e){if(this.readOnly)return;let o=Math.max(0,Number(e)||0);o!==this.propinaPorcentaje&&(this.propinaPorcentaje=o,this.propina=o>0?X({consumo:this.consumo,descuento:this.descuento,propinaPorcentaje:o,decimals:this.decimals}).propina:0,a(this,r,w).call(this),a(this,r,b).call(this,"propina"))}pagar(){if(this.readOnly)return!1;let e=this.resumen;if(e.consumo<=0)return!1;let o=this.metodoActual;return this.emit("iswc-checkout-pay",{...e,metodo:o?.id??"",metodoNombre:o?.nombre??""}),a(this,r,b).call(this,"pago"),!0}render(){let e=this.resumen,o=this.metodosDisponibles,_=O(o,this.metodo);return Y`
        <div class="base" part="base">
          <fieldset class="metodos" part="metodos">
            <legend class="leyenda">${this.t("formaDePago")}</legend>
            ${Me(o,y=>y.id,y=>a(this,r,le).call(this,y,y.id===_))}
          </fieldset>

          <div class="descuento" part="descuento">
            <iswc-money-input
              class="descuento-campo"
              part="descuento-campo"
              label=${this.t("descuento")}
              currency=${this.currency}
              decimals=${String(this.decimals)}
              ?disabled=${this.readOnly}
              @iswc-money-change=${P(this,q)}
            ></iswc-money-input>
            <button
              class="boton boton-quitar"
              part="quitar"
              type="button"
              ?disabled=${this.readOnly||this.descuento<=0}
              @click=${P(this,N)}
            >${this.t("quitarDescuento")}</button>
          </div>

          <div class="propina" part="propina">
            <iswc-tips-input
              class="propina-campo"
              part="propina-campo"
              label=${this.t("propina")}
              base=${String(e.base)}
              currency=${this.currency}
              decimals=${String(this.decimals)}
              percent="0"
              ?disabled=${this.readOnly}
              @iswc-tips-change=${P(this,A)}
            ></iswc-tips-input>
          </div>

          <div class="resumen" part="resumen" role="status" aria-live="polite" aria-label=${this.t("resumen")}>
            <dl class="resumen-lista">
              <div class="fila" part="resumen-consumo">
                <dt class="fila-etiqueta">${this.t("consumo")}</dt>
                <dd class="fila-valor">${a(this,r,z).call(this,e.consumo)}</dd>
              </div>
              <div class="fila" part="resumen-descuento" ?hidden=${e.descuento<=0}>
                <dt class="fila-etiqueta">${this.t("descuento")}</dt>
                <dd class="fila-valor">-${a(this,r,z).call(this,e.descuento)}</dd>
              </div>
              <div class="fila" part="resumen-propina" ?hidden=${e.propina<=0}>
                <dt class="fila-etiqueta">${this.t("propina")}</dt>
                <dd class="fila-valor">${a(this,r,z).call(this,e.propina)}</dd>
              </div>
              <div class="fila fila-final" part="resumen-total">
                <dt class="fila-etiqueta">${this.t("total")}</dt>
                <dd class="fila-valor">${a(this,r,z).call(this,e.total)}</dd>
              </div>
            </dl>
          </div>

          <div class="acciones" part="footer">
            <button
              class="boton boton-pagar"
              part="pagar"
              type="button"
              ?disabled=${this.readOnly||e.consumo<=0}
              @click=${P(this,T)}
            >${this.payLabel||this.t("pagar")}</button>
            <slot name="footer"></slot>
          </div>
        </div>`}}t=ne(ie),C=new WeakMap,F=new WeakMap,L=new WeakMap,U=new WeakMap,H=new WeakMap,B=new WeakMap,Q=new WeakMap,G=new WeakMap,J=new WeakMap,K=new WeakMap,S=new WeakMap,D=new WeakMap,$=new WeakMap,j=new WeakMap,r=new WeakSet,le=function(e,o){return Y`
        <label class="metodo" part="metodo">
          <input
            class="metodo-radio"
            part="metodo-radio"
            type="radio"
            name="iswc-checkout-metodo"
            value=${e.id}
            .checked=${o}
            ?disabled=${this.readOnly}
            @change=${()=>this.setMetodo(e.id)}
          >
          <span class="metodo-nombre" part="metodo-nombre">${e.nombre}</span>
          ${e.nota?Y`<span class="metodo-nota">${e.nota}</span>`:""}
        </label>`},z=function(e){return se(e,this.currency,this.locale,this.decimals)},q=new WeakMap,A=new WeakMap,N=new WeakMap,T=new WeakMap,me=function(){if(P(this,D))x(this,D,!1);else{let o=this.shadowRoot?.querySelector("iswc-money-input");o&&typeof o.value=="number"&&o.value!==this.descuento&&(o.value=this.descuento)}if(P(this,$)){x(this,$,!1);return}let e=this.shadowRoot?.querySelector("iswc-tips-input");if(e){if(this.propinaPorcentaje>0){e.percent!==this.propinaPorcentaje&&(e.percent=this.propinaPorcentaje);return}if(this.propina>0){e.amount!==this.propina&&(e.amount=this.propina);return}e.percent!==0&&(e.percent=0)}},b=function(e){this.emit("iswc-checkout-change",{accion:e,resumen:this.resumen,metodo:this.metodoActual?.id??""})},he=async function(){let e=await a(this,r,fe).call(this);if(x(this,j,e),!e){this.solicitarRender(),a(this,r,b).call(this,"carga");return}let _=(await e.listar(s.plural)).find(y=>String(y.id??"")==="estado");if(_){let y=de(_);a(this,r,be).call(this,y)}this.solicitarRender(),a(this,r,b).call(this,"carga")},be=function(e){let o=this.metodosDisponibles;!this.hasAttribute("metodo")&&e.metodo&&(this.metodo=O(o,e.metodo)),!this.hasAttribute("descuento")&&e.descuento>0&&(this.descuento=k(this.consumo,e.descuento)),!this.hasAttribute("propina")&&e.propina>0&&(this.propina=e.propina),!this.hasAttribute("propina-porcentaje")&&e.propinaPorcentaje>0&&(this.propinaPorcentaje=e.propinaPorcentaje)},fe=async function(){if(!this.base)return null;try{let e=await import(n);if(typeof e.crearMotorNavegador!="function")return null;let o=e.crearMotorNavegador({base:this.base,entidades:[s]});return await o.abrir(),o}catch{return null}},w=async function(){let e=P(this,j);if(!e)return;let o=ue({metodo:this.metodoActual?.id??this.metodo,descuento:this.descuento,propina:this.propina,propinaPorcentaje:this.propinaPorcentaje});try{await e.actualizar(s.plural,"estado",o)||await e.insertar(s.plural,o)}catch{}},u(t,4,"consumo",re,i,C),u(t,4,"currency",te,i,F),u(t,4,"decimals",oe,i,L),u(t,4,"metodos",ee,i,U),u(t,4,"metodo",I,i,H),u(t,4,"descuento",Z,i,B),u(t,4,"propina",M,i,Q),u(t,4,"propinaPorcentaje",g,i,G),u(t,4,"base",f,i,J),u(t,4,"readOnly",v,i,K),u(t,4,"payLabel",m,i,S),u(t,1,"alCambiarConsumo",p,i),ae(t,i),E(i,"tag","iswc-checkout-sheet"),E(i,"css",pe),E(i,"shadowInit",{mode:"open",delegatesFocus:!0}),E(i,"deps",["iswc-money-input","iswc-tips-input"]),ye(i)})();
