import{d as K}from"../../../../_chunks/chunk-SCENMNJ5.mjs";import{g as st}from"../../../../_chunks/chunk-V23C5G4S.mjs";import{a as rt,b as at,c,d as u,e as R,f as w,g as d,h as x,i as a}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as yt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as wt,prop as h,watch as Pt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as xt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/localize.min.mjs";import{html as X,repetir as Mt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/plantilla.min.mjs";var vt=[{id:"efectivo",nombre:"Efectivo"},{id:"tarjeta",nombre:"Tarjeta"},{id:"transferencia",nombre:"Transferencia"}];function l(r){let s=Number(r);return Number.isFinite(s)?s:0}function T(r){return String(r??"").trim()}function ct(r){let s=Array.isArray(r)?r:[],n=[],p=new Set;for(let m of s){if(!m||typeof m!="object")continue;let v=m,b=T(v.id),g=T(v.nombre);if(!b||!g||p.has(b))continue;p.add(b);let M=T(v.nota);n.push({id:b,nombre:g,nota:M||void 0})}return n.length?n:vt.map(m=>({...m}))}function V(r,s){let n=T(s);return r.find(p=>p.id===n)??null}function E(r,s){let n=V(r,s);return n?n.id:r[0]?.id??""}function z(r,s){let n=Math.max(0,l(r));return Math.min(Math.max(0,l(s)),n)}function gt(r,s){let n=Math.max(0,l(s));return Math.max(0,l(r))*n/100}function W(r){let s=Math.max(0,l(r?.consumo)),n=z(s,l(r?.descuento)),p=s-n,m=Math.max(0,l(r?.propinaPorcentaje)),v=m>0?gt(p,m):Math.max(0,l(r?.propina)),b=r?.decimals===void 0?2:Math.max(0,Math.trunc(l(r.decimals))),g=K(Math.min(v,p),b),M=T(r?.currency)||"USD";return{consumo:s,descuento:n,propina:g,total:K(p+g,b),base:p,currency:M}}function dt(r){let s=r??{};return{metodo:T(s.metodo),descuento:Math.max(0,l(s.descuento)),propina:Math.max(0,l(s.propina)),propinaPorcentaje:Math.max(0,l(s.propinaPorcentaje))}}function ut(r){return{id:"estado",metodo:r.metodo,descuento:r.descuento,propina:r.propina,propinaPorcentaje:r.propinaPorcentaje}}var pt='@charset "UTF-8";:host{--_borde: var(--iswc-border);--_borde-suave: var(--iswc-border-soft);--_fondo: var(--iswc-bg-elev);--_texto: var(--iswc-text);--_texto-suave: var(--iswc-text-soft);--_acento: var(--iswc-accent);display:block;color:var(--_texto);font-family:var(--iswc-sans, inherit)}.base{display:grid;gap:var(--iswc-space-m);padding:var(--iswc-space-m);border:.0625em solid var(--_borde-suave);border-radius:var(--iswc-radius);background:var(--_fondo);box-sizing:border-box}.metodos{display:flex;flex-wrap:wrap;gap:var(--iswc-space-xs) var(--iswc-space-m);margin:0;padding:0;border:0}.leyenda{padding:0;color:var(--_texto-suave);font-size:.8125em;font-weight:600}.metodo{display:inline-flex;align-items:center;gap:var(--iswc-space-2xs);font-size:.875em;cursor:pointer}.metodo-radio{accent-color:var(--_acento);cursor:pointer}.metodo-radio:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}.metodo-radio[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}.metodo-nota{color:var(--_texto-suave);font-size:.8125em}.descuento,.propina{display:flex;flex-wrap:wrap;align-items:center;gap:var(--iswc-space-xs)}.descuento-campo,.propina-campo{flex:1 1 12em;min-inline-size:10em}.boton{padding:.25em .75em;border:.0625em solid var(--_borde);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);cursor:pointer;font-size:.8125em}.boton:hover{background:var(--iswc-control-bg-hover)}.boton:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}.boton[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}.boton-pagar{padding-inline:1.25em;background:var(--_acento);border-color:transparent;color:var(--iswc-bg);font-size:.875em;font-weight:600}.boton-pagar:hover{background:var(--_acento);filter:brightness(1.1)}.resumen{padding-block-start:var(--iswc-space-xs);border-block-start:.0625em solid var(--_borde-suave)}.resumen-lista{display:grid;gap:var(--iswc-space-2xs);margin:0}.fila{display:flex;align-items:center;justify-content:space-between;gap:var(--iswc-space-s);font-size:.875em}.fila-etiqueta{color:var(--_texto-suave)}.fila-valor{margin:0;font-variant-numeric:tabular-nums}.fila-final{font-size:1em;font-weight:600}.acciones{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:var(--iswc-space-xs)}';(()=>{var p,m,v,b,g,M,Z,I,tt,et,ot,it,nt,o,O,C,F,L,H,U,Y,B,G,Q,J,$,j,D,i,lt,A,k,q,S,N,mt,f,ht,ft,bt,P;xt("es",{formaDePago:"Forma de pago",descuento:"Descuento",propina:"Propina",consumo:"Consumo",total:"Total",quitarDescuento:"Quitar el descuento",pagar:"Pagar",resumen:"Resumen del cobro"});let r="@der/navegador",s={plural:"cobros",singular:"cobro",schema:{columns:{id:{type:"string",pk:!0,length:40},metodo:{type:"string",length:40},descuento:{type:"float"},propina:{type:"float"},propinaPorcentaje:{type:"float"}}}};class n extends(nt=wt,it=[h({type:"num"})],ot=[h()],et=[h({type:"num"})],tt=[h({type:"json",reflect:!1})],I=[h()],Z=[h({type:"num"})],M=[h({type:"num"})],g=[h({type:"num"})],b=[h({vacio:!0})],v=[h({type:"bool"})],m=[h()],p=[Pt("consumo")],nt){constructor(){super(...arguments);c(o,5,this);d(this,i);d(this,O,c(o,8,this,0)),c(o,11,this);d(this,C,c(o,12,this,"USD")),c(o,15,this);d(this,F,c(o,16,this,2)),c(o,19,this);d(this,L,c(o,20,this,[])),c(o,23,this);d(this,H,c(o,24,this,"")),c(o,27,this);d(this,U,c(o,28,this,0)),c(o,31,this);d(this,Y,c(o,32,this,0)),c(o,35,this);d(this,B,c(o,36,this,0)),c(o,39,this);d(this,G,c(o,40,this,"iswc-checkout-sheet")),c(o,43,this);d(this,Q,c(o,44,this,!1)),c(o,47,this);d(this,J,c(o,48,this,"")),c(o,51,this);d(this,$,!1);d(this,j,!1);d(this,D,null);d(this,k,t=>{let e=t.detail;x(this,$,!0),this.descuento=Math.max(0,Number(e?.value??0)),a(this,i,P).call(this),a(this,i,f).call(this,"descuento")});d(this,q,t=>{let e=t.detail;x(this,j,!0),this.propina=Math.max(0,Number(e?.amount??0)),this.propinaPorcentaje=e?.mode==="amount"?0:Math.max(0,Number(e?.percent??0)),a(this,i,P).call(this),a(this,i,f).call(this,"propina")});d(this,S,()=>{this.quitarDescuento()});d(this,N,()=>{this.pagar()})}onConnected(){a(this,i,ht).call(this)}onDisconnected(){x(this,D,null)}actualizado(){let t=this.resumen;this.estado("discounted",t.descuento>0),this.estado("tipped",t.propina>0),this.estado("zero",t.consumo<=0),a(this,i,mt).call(this)}onChangeConsumption(){let t=z(this.consumo,this.descuento);t!==this.descuento&&(this.descuento=t)}get resumen(){return W({consumo:this.consumo,descuento:this.descuento,propina:this.propina,propinaPorcentaje:this.propinaPorcentaje,currency:this.currency,decimals:this.decimals})}get total(){return this.resumen.total}get methodsAvailable(){return ct(this.metodos)}get methodCurrent(){return V(this.methodsAvailable,E(this.methodsAvailable,this.metodo))}get setMethod(){return this.setMethod.bind(this)}get setMetodo(){return this.setMethod.bind(this)}setMethod(t){if(this.readOnly)return;let e=E(this.methodsAvailable,t);!e||e===this.metodo||(this.metodo=e,a(this,i,P).call(this),a(this,i,f).call(this,"metodo"))}get applyDiscount(){return this.applyDiscount.bind(this)}get aplicarDescuento(){return this.applyDiscount.bind(this)}applyDiscount(t){if(this.readOnly)return;let e=z(this.consumo,Number(t));e!==this.descuento&&(this.descuento=e,a(this,i,P).call(this),a(this,i,f).call(this,"descuento"))}quitarDescuento(){this.readOnly||this.descuento<=0||(this.descuento=0,a(this,i,P).call(this),a(this,i,f).call(this,"descuento"))}get setTip(){return this.setTip.bind(this)}get setPropina(){return this.setTip.bind(this)}setTip(t){if(this.readOnly)return;let e=Math.min(Math.max(0,Number(t)||0),this.resumen.base);e===this.propina&&this.propinaPorcentaje===0||(this.propina=e,this.propinaPorcentaje=0,a(this,i,P).call(this),a(this,i,f).call(this,"propina"))}get setTipPercentage(){return this.setTipPercentage.bind(this)}get setPropinaPorcentaje(){return this.setTipPercentage.bind(this)}setTipPercentage(t){if(this.readOnly)return;let e=Math.max(0,Number(t)||0);e!==this.propinaPorcentaje&&(this.propinaPorcentaje=e,this.propina=e>0?W({consumo:this.consumo,descuento:this.descuento,propinaPorcentaje:e,decimals:this.decimals}).propina:0,a(this,i,P).call(this),a(this,i,f).call(this,"propina"))}pagar(){if(this.readOnly)return!1;let t=this.resumen;if(t.consumo<=0)return!1;let e=this.methodCurrent;return this.emit("iswc-checkout-pay",{...t,metodo:e?.id??"",methodName:e?.nombre??""}),a(this,i,f).call(this,"pago"),!0}render(){let t=this.resumen,e=this.methodsAvailable,_=E(e,this.metodo);return X`
        <div class="base" part="base">
          <fieldset class="metodos" part="metodos">
            <legend class="leyenda">${this.t("formaDePago")}</legend>
            ${Mt(e,y=>y.id,y=>a(this,i,lt).call(this,y,y.id===_))}
          </fieldset>

          <div class="descuento" part="descuento">
            <iswc-money-input
              class="descuento-campo"
              part="descuento-campo"
              label=${this.t("descuento")}
              currency=${this.currency}
              decimals=${String(this.decimals)}
              ?disabled=${this.readOnly}
              @iswc-money-change=${w(this,k)}
            ></iswc-money-input>
            <button
              class="boton boton-quitar"
              part="quitar"
              type="button"
              ?disabled=${this.readOnly||this.descuento<=0}
              @click=${w(this,S)}
            >${this.t("quitarDescuento")}</button>
          </div>

          <div class="propina" part="propina">
            <iswc-tips-input
              class="propina-campo"
              part="propina-campo"
              label=${this.t("propina")}
              base=${String(t.base)}
              currency=${this.currency}
              decimals=${String(this.decimals)}
              percent="0"
              ?disabled=${this.readOnly}
              @iswc-tips-change=${w(this,q)}
            ></iswc-tips-input>
          </div>

          <div class="resumen" part="resumen" role="status" aria-live="polite" aria-label=${this.t("resumen")}>
            <dl class="resumen-lista">
              <div class="fila" part="resumen-consumo">
                <dt class="fila-etiqueta">${this.t("consumo")}</dt>
                <dd class="fila-valor">${a(this,i,A).call(this,t.consumo)}</dd>
              </div>
              <div class="fila" part="resumen-descuento" ?hidden=${t.descuento<=0}>
                <dt class="fila-etiqueta">${this.t("descuento")}</dt>
                <dd class="fila-valor">-${a(this,i,A).call(this,t.descuento)}</dd>
              </div>
              <div class="fila" part="resumen-propina" ?hidden=${t.propina<=0}>
                <dt class="fila-etiqueta">${this.t("propina")}</dt>
                <dd class="fila-valor">${a(this,i,A).call(this,t.propina)}</dd>
              </div>
              <div class="fila fila-final" part="resumen-total">
                <dt class="fila-etiqueta">${this.t("total")}</dt>
                <dd class="fila-valor">${a(this,i,A).call(this,t.total)}</dd>
              </div>
            </dl>
          </div>

          <div class="acciones" part="footer">
            <button
              class="boton boton-pagar"
              part="pagar"
              type="button"
              ?disabled=${this.readOnly||t.consumo<=0}
              @click=${w(this,N)}
            >${this.payLabel||this.t("pagar")}</button>
            <slot name="footer"></slot>
          </div>
        </div>`}}o=rt(nt),O=new WeakMap,C=new WeakMap,F=new WeakMap,L=new WeakMap,H=new WeakMap,U=new WeakMap,Y=new WeakMap,B=new WeakMap,G=new WeakMap,Q=new WeakMap,J=new WeakMap,$=new WeakMap,j=new WeakMap,D=new WeakMap,i=new WeakSet,lt=function(t,e){return X`
        <label class="metodo" part="metodo">
          <input
            class="metodo-radio"
            part="metodo-radio"
            type="radio"
            name="iswc-checkout-metodo"
            value=${t.id}
            .checked=${e}
            ?disabled=${this.readOnly}
            @change=${()=>this.setMethod(t.id)}
          >
          <span class="metodo-nombre" part="metodo-nombre">${t.nombre}</span>
          ${t.nota?X`<span class="metodo-nota">${t.nota}</span>`:""}
        </label>`},A=function(t){return st(t,this.currency,this.locale,this.decimals)},k=new WeakMap,q=new WeakMap,S=new WeakMap,N=new WeakMap,mt=function(){if(w(this,$))x(this,$,!1);else{let e=this.shadowRoot?.querySelector("iswc-money-input");e&&typeof e.value=="number"&&e.value!==this.descuento&&(e.value=this.descuento)}if(w(this,j)){x(this,j,!1);return}let t=this.shadowRoot?.querySelector("iswc-tips-input");if(t){if(this.propinaPorcentaje>0){t.percent!==this.propinaPorcentaje&&(t.percent=this.propinaPorcentaje);return}if(this.propina>0){t.amount!==this.propina&&(t.amount=this.propina);return}t.percent!==0&&(t.percent=0)}},f=function(t){this.emit("iswc-checkout-change",{accion:t,resumen:this.resumen,metodo:this.methodCurrent?.id??""})},ht=async function(){let t=await a(this,i,bt).call(this);if(x(this,D,t),!t){this.solicitarRender(),a(this,i,f).call(this,"carga");return}let _=(await t.listar(s.plural)).find(y=>String(y.id??"")==="estado");if(_){let y=dt(_);a(this,i,ft).call(this,y)}this.solicitarRender(),a(this,i,f).call(this,"carga")},ft=function(t){let e=this.methodsAvailable;!this.hasAttribute("metodo")&&t.metodo&&(this.metodo=E(e,t.metodo)),!this.hasAttribute("descuento")&&t.descuento>0&&(this.descuento=z(this.consumo,t.descuento)),!this.hasAttribute("propina")&&t.propina>0&&(this.propina=t.propina),!this.hasAttribute("propina-porcentaje")&&t.propinaPorcentaje>0&&(this.propinaPorcentaje=t.propinaPorcentaje)},bt=async function(){if(!this.base)return null;try{let t=await import(r);if(typeof t.crearMotorNavegador!="function")return null;let e=t.crearMotorNavegador({base:this.base,entidades:[s]});return await e.abrir(),e}catch{return null}},P=async function(){let t=w(this,D);if(!t)return;let e=ut({metodo:this.methodCurrent?.id??this.metodo,descuento:this.descuento,propina:this.propina,propinaPorcentaje:this.propinaPorcentaje});try{await t.actualizar(s.plural,"estado",e)||await t.insertar(s.plural,e)}catch{}},u(o,4,"consumo",it,n,O),u(o,4,"currency",ot,n,C),u(o,4,"decimals",et,n,F),u(o,4,"metodos",tt,n,L),u(o,4,"metodo",I,n,H),u(o,4,"descuento",Z,n,U),u(o,4,"propina",M,n,Y),u(o,4,"propinaPorcentaje",g,n,B),u(o,4,"base",b,n,G),u(o,4,"readOnly",v,n,Q),u(o,4,"payLabel",m,n,J),u(o,1,"onChangeConsumption",p,n),at(o,n),R(n,"tag","iswc-checkout-sheet"),R(n,"css",pt),R(n,"shadowInit",{mode:"open",delegatesFocus:!0}),R(n,"deps",["iswc-money-input","iswc-tips-input"]),yt(n)})();
