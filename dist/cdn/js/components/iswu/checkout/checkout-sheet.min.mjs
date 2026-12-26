import{d as V}from"../../../../_chunks/chunk-WD4GIVF4.mjs";import{g as no}from"../../../../_chunks/chunk-EHE2V5QS.mjs";import{a as io,b as so,c,d as p,e as _,f as x,g as d,h as P,i as s}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as xo}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as yo,prop as b,watch as Po}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as Mo}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/localize.min.mjs";import{html as Y,repetir as Do}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/plantilla.min.mjs";var go=[{id:"efectivo",nombre:"Efectivo"},{id:"tarjeta",nombre:"Tarjeta"},{id:"transferencia",nombre:"Transferencia"}];function u(i){let n=Number(i);return Number.isFinite(n)?n:0}function R(i){return String(i??"").trim()}function co(i){let n=Array.isArray(i)?i:[],a=[],l=new Set;for(let m of n){if(!m||typeof m!="object")continue;let v=m,h=R(v.id),g=R(v.nombre);if(!h||!g||l.has(h))continue;l.add(h);let M=R(v.nota);a.push({id:h,nombre:g,nota:M||void 0})}return a.length?a:go.map(m=>({...m}))}function W(i,n){let a=R(n);return i.find(l=>l.id===a)??null}function E(i,n){let a=W(i,n);return a?a.id:i[0]?.id??""}function O(i,n){let a=Math.max(0,u(i));return Math.min(Math.max(0,u(n)),a)}function wo(i,n){let a=Math.max(0,u(n));return Math.max(0,u(i))*a/100}function X(i){let n=Math.max(0,u(i?.consumo)),a=O(n,u(i?.descuento)),l=n-a,m=Math.max(0,u(i?.propinaPorcentaje)),v=m>0?wo(l,m):Math.max(0,u(i?.propina)),h=i?.decimals===void 0?2:Math.max(0,Math.trunc(u(i.decimals))),g=V(Math.min(v,l),h),M=R(i?.currency)||"USD";return{consumo:n,descuento:a,propina:g,total:V(l+g,h),base:l,currency:M}}function po(i){let n=i??{};return{metodo:R(n.metodo),descuento:Math.max(0,u(n.descuento)),propina:Math.max(0,u(n.propina)),propinaPorcentaje:Math.max(0,u(n.propinaPorcentaje))}}function lo(i){return{id:"estado",metodo:i.metodo,descuento:i.descuento,propina:i.propina,propinaPorcentaje:i.propinaPorcentaje}}var uo='@charset "UTF-8";:host{color-scheme:var(--iswc-paper-scheme);--iswc-bg: var(--iswc-paper-bg);--iswc-bg-soft: var(--iswc-paper-bg-soft);--iswc-bg-elev: var(--iswc-paper-bg-elev);--iswc-border: var(--iswc-paper-border);--iswc-border-soft: var(--iswc-paper-border-soft);--iswc-code-bg: var(--iswc-paper-code-bg);--iswc-code-text: var(--iswc-paper-code-text);--iswc-control-bg: var(--iswc-paper-control-bg);--iswc-control-bg-hover: var(--iswc-paper-control-bg-hover);--iswc-control-bg-active: var(--iswc-paper-control-bg-active);--iswc-control-border: var(--iswc-paper-control-border);--iswc-control-text: var(--iswc-paper-control-text);--iswc-text: var(--iswc-paper-text);--iswc-text-soft: var(--iswc-paper-text-soft);--iswc-text-dim: var(--iswc-paper-text-dim);--iswc-shadow: var(--iswc-paper-shadow);--iswc-brand-text: var(--iswc-paper-brand-text);--iswc-brand-soft: var(--iswc-paper-brand-soft);--iswc-brand-soft-active: var(--iswc-paper-brand-soft-active);--iswc-success-soft: var(--iswc-paper-success-soft);--iswc-warning-soft: var(--iswc-paper-warning-soft);--iswc-danger-soft: var(--iswc-paper-danger-soft);--iswc-info-soft: var(--iswc-paper-info-soft);--iswc-surface-bg: var(--iswc-paper-bg);--iswc-surface-text: oklch(from var(--iswc-surface-bg) clamp(0, round(calc((var(--iswc-bg2font-umbral, .65) + c * .5 - l) * 1000), 1), 1) 0 0);--iswc-text: var(--iswc-surface-text);--iswc-text-soft: color-mix(in oklab, var(--iswc-surface-text) 72%, var(--iswc-surface-bg));--iswc-text-dim: color-mix(in oklab, var(--iswc-surface-text) 68%, var(--iswc-surface-bg));--iswc-text-page: var(--iswc-text);--iswc-text-page-soft: var(--iswc-text-soft);--iswc-text-page-dim: var(--iswc-text-dim);--iswc-control-text: oklch(from var(--iswc-control-bg) clamp(0, round(calc((var(--iswc-bg2font-umbral, .65) + c * .5 - l) * 1000), 1), 1) 0 0);--iswc-brand-text: color-mix(in oklab, var(--iswc-color-brand) 45%, var(--iswc-surface-text));--iswc-success-text: color-mix(in oklab, var(--iswc-color-success) 50%, var(--iswc-surface-text));--iswc-warning-text: color-mix(in oklab, var(--iswc-color-warning) 50%, var(--iswc-surface-text));--iswc-danger-text: color-mix(in oklab, var(--iswc-color-danger) 50%, var(--iswc-surface-text));--iswc-info-text: color-mix(in oklab, var(--iswc-color-info) 50%, var(--iswc-surface-text));color:var(--iswc-surface-text);--_borde: var(--iswc-border);--_borde-suave: var(--iswc-border-soft);--_fondo: var(--iswc-bg-elev);--_texto: var(--iswc-text);--_texto-suave: var(--iswc-text-soft);--_acento: var(--iswc-accent);display:block;color:var(--_texto);font-family:var(--iswc-sans, inherit)}.base{display:grid;gap:var(--iswc-space-m);padding:var(--iswc-space-m);border:.0625em solid var(--_borde-suave);border-radius:var(--iswc-radius);background:var(--_fondo);box-sizing:border-box}.metodos{display:flex;flex-wrap:wrap;gap:var(--iswc-space-xs) var(--iswc-space-m);margin:0;padding:0;border:0}.leyenda{padding:0;color:var(--_texto-suave);font-size:.8125em;font-weight:600}.metodo{display:inline-flex;align-items:center;gap:var(--iswc-space-2xs);font-size:.875em;cursor:pointer}.metodo-radio{accent-color:var(--_acento);cursor:pointer}.metodo-radio:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}.metodo-radio[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}.metodo-nota{color:var(--_texto-suave);font-size:.8125em}.descuento,.propina{display:flex;flex-wrap:wrap;align-items:center;gap:var(--iswc-space-xs)}.descuento-campo,.propina-campo{flex:1 1 12em;min-inline-size:10em}.boton{padding:.25em .75em;border:.0625em solid var(--_borde);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);cursor:pointer;font-size:.8125em}.boton:hover{background:var(--iswc-control-bg-hover)}.boton:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}.boton[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}.boton-pagar{padding-inline:1.25em;--_relleno: oklch(from var(--_acento) calc(l*(1 - (.25*clamp(0, round(calc((var(--iswc-bg2font-umbral, .65) + c * .5 - l) * 1000), 1), 1)))) c h);background:var(--_relleno);color:oklch(from var(--_acento) clamp(0,round(calc((var(--iswc-bg2font-umbral, .65) + c * .5 - l) * 1000),1),1) 0 0);border-color:transparent;font-size:.875em;font-weight:600}.boton-pagar:hover{background:var(--_acento);filter:brightness(1.1)}.resumen{padding-block-start:var(--iswc-space-xs);border-block-start:.0625em solid var(--_borde-suave)}.resumen-lista{display:grid;gap:var(--iswc-space-2xs);margin:0}.fila{display:flex;align-items:center;justify-content:space-between;gap:var(--iswc-space-s);font-size:.875em}.fila-etiqueta{color:var(--_texto-suave)}.fila-valor{margin:0;font-variant-numeric:tabular-nums}.fila-final{font-size:1em;font-weight:600}.acciones{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:var(--iswc-space-xs)}';(()=>{var l,m,v,h,g,M,Z,I,oo,eo,to,ro,ao,t,C,F,L,U,H,B,Q,G,J,K,S,D,$,j,r,mo,z,q,A,N,T,bo,f,fo,ho,vo,y;Mo("es",{formaDePago:"Forma de pago",descuento:"Descuento",propina:"Propina",consumo:"Consumo",total:"Total",quitarDescuento:"Quitar el descuento",pagar:"Pagar",resumen:"Resumen del cobro"});let i="@der/navegador",n={plural:"cobros",singular:"cobro",schema:{columns:{id:{type:"string",pk:!0,length:40},metodo:{type:"string",length:40},descuento:{type:"float"},propina:{type:"float"},propinaPorcentaje:{type:"float"}}}};class a extends(ao=yo,ro=[b({type:"num"})],to=[b()],eo=[b({type:"num"})],oo=[b({type:"json",reflect:!1})],I=[b()],Z=[b({type:"num"})],M=[b({type:"num"})],g=[b({type:"num"})],h=[b({vacio:!0})],v=[b({type:"bool"})],m=[b()],l=[Po("consumo")],ao){constructor(){super(...arguments);c(t,5,this);d(this,r);d(this,C,c(t,8,this,0)),c(t,11,this);d(this,F,c(t,12,this,"USD")),c(t,15,this);d(this,L,c(t,16,this,2)),c(t,19,this);d(this,U,c(t,20,this,[])),c(t,23,this);d(this,H,c(t,24,this,"")),c(t,27,this);d(this,B,c(t,28,this,0)),c(t,31,this);d(this,Q,c(t,32,this,0)),c(t,35,this);d(this,G,c(t,36,this,0)),c(t,39,this);d(this,J,c(t,40,this,"iswc-checkout-sheet")),c(t,43,this);d(this,K,c(t,44,this,!1)),c(t,47,this);d(this,S,c(t,48,this,"")),c(t,51,this);d(this,D,!1);d(this,$,!1);d(this,j,null);d(this,q,o=>{let e=o.detail;P(this,D,!0),this.descuento=Math.max(0,Number(e?.value??0)),s(this,r,y).call(this),s(this,r,f).call(this,"descuento")});d(this,A,o=>{let e=o.detail;P(this,$,!0),this.propina=Math.max(0,Number(e?.amount??0)),this.propinaPorcentaje=e?.mode==="amount"?0:Math.max(0,Number(e?.percent??0)),s(this,r,y).call(this),s(this,r,f).call(this,"propina")});d(this,N,()=>{this.quitarDescuento()});d(this,T,()=>{this.pagar()})}onConnected(){s(this,r,fo).call(this)}onDisconnected(){P(this,j,null)}actualizado(){let o=this.resumen;this.estado("discounted",o.descuento>0),this.estado("tipped",o.propina>0),this.estado("zero",o.consumo<=0),s(this,r,bo).call(this)}alCambiarConsumo(){let o=O(this.consumo,this.descuento);o!==this.descuento&&(this.descuento=o)}get resumen(){return X({consumo:this.consumo,descuento:this.descuento,propina:this.propina,propinaPorcentaje:this.propinaPorcentaje,currency:this.currency,decimals:this.decimals})}get total(){return this.resumen.total}get metodosDisponibles(){return co(this.metodos)}get metodoActual(){return W(this.metodosDisponibles,E(this.metodosDisponibles,this.metodo))}setMetodo(o){if(this.readOnly)return;let e=E(this.metodosDisponibles,o);!e||e===this.metodo||(this.metodo=e,s(this,r,y).call(this),s(this,r,f).call(this,"metodo"))}aplicarDescuento(o){if(this.readOnly)return;let e=O(this.consumo,Number(o));e!==this.descuento&&(this.descuento=e,s(this,r,y).call(this),s(this,r,f).call(this,"descuento"))}quitarDescuento(){this.readOnly||this.descuento<=0||(this.descuento=0,s(this,r,y).call(this),s(this,r,f).call(this,"descuento"))}setPropina(o){if(this.readOnly)return;let e=Math.min(Math.max(0,Number(o)||0),this.resumen.base);e===this.propina&&this.propinaPorcentaje===0||(this.propina=e,this.propinaPorcentaje=0,s(this,r,y).call(this),s(this,r,f).call(this,"propina"))}setPropinaPorcentaje(o){if(this.readOnly)return;let e=Math.max(0,Number(o)||0);e!==this.propinaPorcentaje&&(this.propinaPorcentaje=e,this.propina=e>0?X({consumo:this.consumo,descuento:this.descuento,propinaPorcentaje:e,decimals:this.decimals}).propina:0,s(this,r,y).call(this),s(this,r,f).call(this,"propina"))}pagar(){if(this.readOnly)return!1;let o=this.resumen;if(o.consumo<=0)return!1;let e=this.metodoActual;return this.emit("iswc-checkout-pay",{...o,metodo:e?.id??"",metodoNombre:e?.nombre??""}),s(this,r,f).call(this,"pago"),!0}render(){let o=this.resumen,e=this.metodosDisponibles,k=E(e,this.metodo);return Y`
        <div class="base" part="base">
          <fieldset class="metodos" part="metodos">
            <legend class="leyenda">${this.t("formaDePago")}</legend>
            ${Do(e,w=>w.id,w=>s(this,r,mo).call(this,w,w.id===k))}
          </fieldset>

          <div class="descuento" part="descuento">
            <iswc-money-input
              class="descuento-campo"
              part="descuento-campo"
              label=${this.t("descuento")}
              currency=${this.currency}
              decimals=${String(this.decimals)}
              ?disabled=${this.readOnly}
              @iswc-money-change=${x(this,q)}
            ></iswc-money-input>
            <button
              class="boton boton-quitar"
              part="quitar"
              type="button"
              ?disabled=${this.readOnly||this.descuento<=0}
              @click=${x(this,N)}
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
              @iswc-tips-change=${x(this,A)}
            ></iswc-tips-input>
          </div>

          <div class="resumen" part="resumen" role="status" aria-live="polite" aria-label=${this.t("resumen")}>
            <dl class="resumen-lista">
              <div class="fila" part="resumen-consumo">
                <dt class="fila-etiqueta">${this.t("consumo")}</dt>
                <dd class="fila-valor">${s(this,r,z).call(this,o.consumo)}</dd>
              </div>
              <div class="fila" part="resumen-descuento" ?hidden=${o.descuento<=0}>
                <dt class="fila-etiqueta">${this.t("descuento")}</dt>
                <dd class="fila-valor">-${s(this,r,z).call(this,o.descuento)}</dd>
              </div>
              <div class="fila" part="resumen-propina" ?hidden=${o.propina<=0}>
                <dt class="fila-etiqueta">${this.t("propina")}</dt>
                <dd class="fila-valor">${s(this,r,z).call(this,o.propina)}</dd>
              </div>
              <div class="fila fila-final" part="resumen-total">
                <dt class="fila-etiqueta">${this.t("total")}</dt>
                <dd class="fila-valor">${s(this,r,z).call(this,o.total)}</dd>
              </div>
            </dl>
          </div>

          <div class="acciones" part="footer">
            <button
              class="boton boton-pagar"
              part="pagar"
              type="button"
              ?disabled=${this.readOnly||o.consumo<=0}
              @click=${x(this,T)}
            >${this.payLabel||this.t("pagar")}</button>
            <slot name="footer"></slot>
          </div>
        </div>`}}t=io(ao),C=new WeakMap,F=new WeakMap,L=new WeakMap,U=new WeakMap,H=new WeakMap,B=new WeakMap,Q=new WeakMap,G=new WeakMap,J=new WeakMap,K=new WeakMap,S=new WeakMap,D=new WeakMap,$=new WeakMap,j=new WeakMap,r=new WeakSet,mo=function(o,e){return Y`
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
        </label>`},z=function(o){return no(o,this.currency,this.locale,this.decimals)},q=new WeakMap,A=new WeakMap,N=new WeakMap,T=new WeakMap,bo=function(){if(x(this,D))P(this,D,!1);else{let e=this.shadowRoot?.querySelector("iswc-money-input");e&&typeof e.value=="number"&&e.value!==this.descuento&&(e.value=this.descuento)}if(x(this,$)){P(this,$,!1);return}let o=this.shadowRoot?.querySelector("iswc-tips-input");if(o){if(this.propinaPorcentaje>0){o.percent!==this.propinaPorcentaje&&(o.percent=this.propinaPorcentaje);return}if(this.propina>0){o.amount!==this.propina&&(o.amount=this.propina);return}o.percent!==0&&(o.percent=0)}},f=function(o){this.emit("iswc-checkout-change",{accion:o,resumen:this.resumen,metodo:this.metodoActual?.id??""})},fo=async function(){let o=await s(this,r,vo).call(this);if(P(this,j,o),!o){this.solicitarRender(),s(this,r,f).call(this,"carga");return}let k=(await o.listar(n.plural)).find(w=>String(w.id??"")==="estado");if(k){let w=po(k);s(this,r,ho).call(this,w)}this.solicitarRender(),s(this,r,f).call(this,"carga")},ho=function(o){let e=this.metodosDisponibles;!this.hasAttribute("metodo")&&o.metodo&&(this.metodo=E(e,o.metodo)),!this.hasAttribute("descuento")&&o.descuento>0&&(this.descuento=O(this.consumo,o.descuento)),!this.hasAttribute("propina")&&o.propina>0&&(this.propina=o.propina),!this.hasAttribute("propina-porcentaje")&&o.propinaPorcentaje>0&&(this.propinaPorcentaje=o.propinaPorcentaje)},vo=async function(){if(!this.base)return null;try{let o=await import(i);if(typeof o.crearMotorNavegador!="function")return null;let e=o.crearMotorNavegador({base:this.base,entidades:[n]});return await e.abrir(),e}catch{return null}},y=async function(){let o=x(this,j);if(!o)return;let e=lo({metodo:this.metodoActual?.id??this.metodo,descuento:this.descuento,propina:this.propina,propinaPorcentaje:this.propinaPorcentaje});try{await o.actualizar(n.plural,"estado",e)||await o.insertar(n.plural,e)}catch{}},p(t,4,"consumo",ro,a,C),p(t,4,"currency",to,a,F),p(t,4,"decimals",eo,a,L),p(t,4,"metodos",oo,a,U),p(t,4,"metodo",I,a,H),p(t,4,"descuento",Z,a,B),p(t,4,"propina",M,a,Q),p(t,4,"propinaPorcentaje",g,a,G),p(t,4,"base",h,a,J),p(t,4,"readOnly",v,a,K),p(t,4,"payLabel",m,a,S),p(t,1,"alCambiarConsumo",l,a),so(t,a),_(a,"tag","iswc-checkout-sheet"),_(a,"css",uo),_(a,"shadowInit",{mode:"open",delegatesFocus:!0}),_(a,"deps",["iswc-money-input","iswc-tips-input"]),xo(a)})();
