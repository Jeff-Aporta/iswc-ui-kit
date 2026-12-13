import{a as G,b as C,c as J,d as K,e as W}from"../../../../_chunks/chunk-HVU2VLOX.mjs";import{f as B}from"../../../../_chunks/chunk-QXFSKTIB.mjs";import{a as Q,b as U,c as u,d as b,e as z,f as r,g as l,h as p,i as o}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as dt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as ct,prop as x,watch as lt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as ut}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/localize.min.mjs";import{html as Y,repetir as pt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/plantilla.min.mjs";var X='@charset "UTF-8";:host{--_borde: var(--iswc-border);--_borde-suave: var(--iswc-border-soft);--_fondo: var(--iswc-bg-elev);--_texto: var(--iswc-text);--_texto-suave: var(--iswc-text-soft);--_marca: var(--iswc-color-brand);--_peligro: var(--iswc-danger-text);display:block;color:var(--_texto);font-family:var(--iswc-sans, inherit)}.base{display:grid;gap:var(--iswc-space-m)}.lista{display:grid;gap:var(--iswc-space-xs);margin:0;padding:0;list-style:none}.linea{display:grid;grid-template-columns:1fr auto auto auto auto;grid-template-areas:"info cantidad importe nota quitar" "nota-campo nota-campo nota-campo nota-campo nota-campo";align-items:center;gap:var(--iswc-space-xs) var(--iswc-space-s);padding:var(--iswc-space-xs) var(--iswc-space-s);border:.0625em solid var(--_borde-suave);border-radius:var(--iswc-radius);background:var(--_fondo);box-sizing:border-box}.linea-info{grid-area:info;display:flex;flex-direction:column;gap:var(--iswc-space-2xs);min-inline-size:0}.linea-nombre{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.linea-precio{color:var(--_texto-suave);font-size:.8125em;font-variant-numeric:tabular-nums}.cantidad{grid-area:cantidad;display:flex;align-items:center;gap:var(--iswc-space-2xs)}.cantidad-campo{inline-size:3.5em;padding:.125em .25em;border:.0625em solid var(--_borde);border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);font:inherit;font-variant-numeric:tabular-nums;text-align:center}.cantidad-campo:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.cantidad-campo[readonly]{opacity:.75;pointer-events:none}.boton{padding:.125em .5em;border:.0625em solid var(--_borde-suave);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);cursor:pointer;font-size:.875em}.boton:hover{background:var(--iswc-control-bg-hover)}.boton:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.boton[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}.boton-mas,.boton-menos{min-inline-size:1.75em;font-weight:600}.boton-nota{grid-area:nota}.boton-quitar{grid-area:quitar;color:var(--_peligro)}.linea-importe{grid-area:importe;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}.nota{grid-area:nota-campo;display:flex;justify-content:flex-end}.nota-campo{inline-size:100%;max-inline-size:24em;padding:.25em .5em;border:.0625em solid var(--_borde);border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);font:inherit;font-size:.875em;box-sizing:border-box}.nota-campo:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.nota-campo[readonly]{opacity:.75;pointer-events:none}.vacio{padding:var(--iswc-space-m);border:.0625em dashed var(--_borde-suave);border-radius:var(--iswc-radius);color:var(--_texto-suave);font-size:.875em;text-align:center}.totales{display:grid;gap:var(--iswc-space-2xs);padding-block-start:var(--iswc-space-xs);border-block-start:.0625em solid var(--_borde-suave)}.total{display:flex;align-items:center;justify-content:space-between;gap:var(--iswc-space-s);font-size:.875em}.total-etiqueta{color:var(--_texto-suave)}.total-valor{font-variant-numeric:tabular-nums}.total-final{font-size:1em;font-weight:600}.articulos{margin:0;color:var(--_texto-suave);font-size:.8125em;text-align:end}.acciones{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:var(--iswc-space-xs)}.vaciar{padding:.25em .75em;border:.0625em solid var(--_borde);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-radius-sm);color:var(--_texto-suave);cursor:pointer;font-size:.8125em}.vaciar:hover{background:var(--iswc-control-bg-hover);color:var(--_texto)}.vaciar:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.vaciar[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}';(()=>{var M,T,A,j,F,I,V,H,n,D,N,S,O,P,q,e,v,g,L,k,w,i,Z,$,tt,E,at,it,rt,R,f,et,ot,st,y;ut("es",{carrito:"Carrito",carritoVacio:"El carrito est\xE1 vac\xEDo",subtotal:"Subtotal",descuento:"Descuento",total:"Total",articulos:c=>`${c} ${c===1?"art\xEDculo":"art\xEDculos"}`,mas:c=>`A\xF1adir una unidad de ${c}`,menos:c=>`Quitar una unidad de ${c}`,nota:"Nota",notaDe:c=>`Nota de ${c}`,cantidadDe:c=>`Cantidad de ${c}`,precioDe:c=>`Precio de ${c}`,quitarLinea:c=>`Quitar ${c}`,vaciarCarrito:"Vaciar el carrito"});let nt="@der/navegador",_={plural:"lineas",singular:"linea",schema:{columns:{id:{type:"string",pk:!0,length:40},productoId:{type:"string",length:40},nombre:{type:"string",length:80},precio:{type:"float"},cantidad:{type:"int"},nota:{type:"string",length:160},descuento:{type:"float"}}}};class m extends(H=ct,V=[x({type:"json",reflect:!1})],I=[x()],F=[x({type:"num"})],j=[x({vacio:!0})],A=[x()],T=[x({type:"bool"})],M=[lt("lineas")],H){constructor(){super(...arguments);u(n,5,this);l(this,i);l(this,D,u(n,8,this,[])),u(n,11,this);l(this,N,u(n,12,this,"USD")),u(n,15,this);l(this,S,u(n,16,this,2)),u(n,19,this);l(this,O,u(n,20,this,"iswc-cart")),u(n,23,this);l(this,P,u(n,24,this,"")),u(n,27,this);l(this,q,u(n,28,this,!1)),u(n,31,this);l(this,e,[]);l(this,v,new Set);l(this,g,new Set);l(this,L,!1);l(this,k,0);l(this,w,null);l(this,R,()=>{this.limpiar()})}onConnected(){o(this,i,et).call(this)}onDisconnected(){p(this,w,null)}actualizado(){this.estado("empty",r(this,e).length===0)}alCambiarLineas(){r(this,L)||(p(this,e,C(this.lineas)),this.solicitarRender())}get lineasDelCarrito(){return r(this,e).map(t=>({...t}))}get totales(){return K(r(this,e))}get vacio(){return r(this,e).length===0}anadir(t){if(this.readOnly)return null;let a={...t,id:String(t?.id??"").trim()||o(this,i,tt).call(this)},s=G(a,r(this,e).length);return s?(p(this,e,W(r(this,e),s)),this.solicitarRender(),o(this,i,y).call(this),o(this,i,f).call(this,"anadida"),r(this,e).find(d=>d.id===s.id)??s):null}async setCantidad(t,a){if(this.readOnly)return;let s=r(this,e).find(h=>h.id===t);if(!s)return;let d=Math.trunc(Number(a));if(!Number.isFinite(d)||d<1){await this.quitar(t);return}d!==s.cantidad&&(p(this,e,r(this,e).map(h=>h.id===t?{...h,cantidad:d}:h)),this.solicitarRender(),o(this,i,f).call(this,"cantidad"),await o(this,i,y).call(this))}async setNota(t,a){if(this.readOnly)return;let s=r(this,e).find(h=>h.id===t);if(!s)return;let d=String(a??"").trim();d!==(s.nota??"")&&(p(this,e,r(this,e).map(h=>h.id===t?{...h,nota:d||void 0}:h)),this.solicitarRender(),o(this,i,f).call(this,"nota"),await o(this,i,y).call(this))}async quitar(t){this.readOnly||r(this,e).some(a=>a.id===t)&&(p(this,e,r(this,e).filter(a=>a.id!==t)),r(this,v).delete(t),this.solicitarRender(),o(this,i,f).call(this,"eliminada"),await o(this,i,y).call(this))}async limpiar(){this.readOnly||r(this,e).length&&(p(this,e,[]),r(this,v).clear(),this.solicitarRender(),o(this,i,f).call(this,"limpiado"),await o(this,i,y).call(this))}render(){let t=this.totales;return Y`
        <div class="base" part="base">
          <ul class="lista" part="lista" role="list" aria-label=${this.t("carrito")}>
            ${pt(r(this,e),a=>a.id,a=>o(this,i,Z).call(this,a))}
          </ul>
          <div class="vacio" part="vacio" ?hidden=${!this.vacio}>
            <slot name="empty">${this.emptyText||this.t("carritoVacio")}</slot>
          </div>
          <div class="totales" part="totales" role="status" aria-live="polite">
            <div class="total" part="subtotal">
              <span class="total-etiqueta">${this.t("subtotal")}</span>
              <span class="total-valor">${o(this,i,$).call(this,t.subtotal)}</span>
            </div>
            <div class="total" part="descuento" ?hidden=${t.descuento<=0}>
              <span class="total-etiqueta">${this.t("descuento")}</span>
              <span class="total-valor">-${o(this,i,$).call(this,t.descuento)}</span>
            </div>
            <div class="total total-final" part="total">
              <span class="total-etiqueta">${this.t("total")}</span>
              <span class="total-valor">${o(this,i,$).call(this,t.total)}</span>
            </div>
            <p class="articulos" part="articulos">${this.t("articulos",t.articulos)}</p>
          </div>
          <div class="acciones" part="acciones">
            <button
              class="vaciar"
              part="vaciar"
              type="button"
              ?hidden=${this.vacio}
              ?disabled=${this.readOnly}
              @click=${r(this,R)}
            >${this.t("vaciarCarrito")}</button>
            <slot name="footer"></slot>
          </div>
        </div>`}}n=Q(H),D=new WeakMap,N=new WeakMap,S=new WeakMap,O=new WeakMap,P=new WeakMap,q=new WeakMap,e=new WeakMap,v=new WeakMap,g=new WeakMap,L=new WeakMap,k=new WeakMap,w=new WeakMap,i=new WeakSet,Z=function(t){let a=t.moneda??this.currency,s=r(this,v).has(t.id);return Y`
        <li class="linea" part="linea" data-id=${t.id}>
          <div class="linea-info">
            <span class="linea-nombre" part="linea-nombre" aria-label=${this.t("precioDe",t.nombre)}>${t.nombre}</span>
            <span class="linea-precio" part="linea-precio">${o(this,i,$).call(this,t.precio,a)}</span>
          </div>
          <div class="cantidad" part="cantidad">
            <button
              class="boton boton-menos"
              part="boton-menos"
              type="button"
              ?disabled=${this.readOnly}
              aria-label=${this.t("menos",t.nombre)}
              @click=${()=>o(this,i,E).call(this,t,-1)}
            >-</button>
            <input
              class="cantidad-campo"
              part="cantidad-campo"
              type="number"
              inputmode="numeric"
              min="1"
              step="1"
              .value=${String(t.cantidad)}
              ?readonly=${this.readOnly}
              aria-label=${this.t("cantidadDe",t.nombre)}
              @change=${d=>o(this,i,at).call(this,t,d)}
            >
            <button
              class="boton boton-mas"
              part="boton-mas"
              type="button"
              ?disabled=${this.readOnly}
              aria-label=${this.t("mas",t.nombre)}
              @click=${()=>o(this,i,E).call(this,t,1)}
            >+</button>
          </div>
          <span class="linea-importe" part="linea-importe">${o(this,i,$).call(this,J(t),a)}</span>
          <button
            class="boton boton-nota"
            part="boton-nota"
            type="button"
            ?disabled=${this.readOnly}
            aria-expanded=${String(s)}
            aria-label=${this.t("notaDe",t.nombre)}
            @click=${()=>o(this,i,rt).call(this,t.id)}
          >${this.t("nota")}</button>
          <div class="nota" part="nota" ?hidden=${!s}>
            <input
              class="nota-campo"
              part="nota-campo"
              type="text"
              .value=${t.nota??""}
              ?readonly=${this.readOnly}
              aria-label=${this.t("notaDe",t.nombre)}
              @change=${d=>o(this,i,it).call(this,t,d)}
            >
          </div>
          <button
            class="boton boton-quitar"
            part="boton-quitar"
            type="button"
            ?disabled=${this.readOnly}
            aria-label=${this.t("quitarLinea",t.nombre)}
            @click=${()=>this.quitar(t.id)}
          >×</button>
        </li>`},$=function(t,a){return B(t,a??this.currency,this.locale,this.decimals)},tt=function(){return p(this,k,r(this,k)+1),`linea-${Date.now().toString(36)}-${r(this,k)}`},E=function(t,a){this.setCantidad(t.id,t.cantidad+a)},at=function(t,a){let s=a.target,d=Number(s?.value??0);this.setCantidad(t.id,Number.isFinite(d)?d:1)},it=function(t,a){let s=a.target;this.setNota(t.id,s?.value??"")},rt=function(t){this.readOnly||(r(this,v).has(t)?r(this,v).delete(t):r(this,v).add(t),this.solicitarRender())},R=new WeakMap,f=function(t){this.emit("iswc-cart-change",{lineas:this.lineasDelCarrito,totales:this.totales,accion:t})},et=async function(){let t=await o(this,i,ot).call(this);if(p(this,w,t),!t){p(this,e,C(this.lineas)),this.solicitarRender();return}let a=await t.listar(_.plural);if(a.length){p(this,e,C(a.map(s=>o(this,i,st).call(this,s)))),p(this,L,!0);for(let s of a)r(this,g).add(String(s.id??""));this.solicitarRender(),o(this,i,f).call(this,"carga");return}p(this,e,C(this.lineas)),await o(this,i,y).call(this),this.solicitarRender()},ot=async function(){if(!this.base)return null;try{let t=await import(nt);if(typeof t.crearMotorNavegador!="function")return null;let a=t.crearMotorNavegador({base:this.base,entidades:[_]});return await a.abrir(),a}catch{return null}},st=function(t){return{id:String(t.id??""),productoId:String(t.productoId??"")||void 0,nombre:String(t.nombre??""),precio:Number(t.precio??0),cantidad:Number(t.cantidad??1),nota:String(t.nota??"")||void 0,descuento:Number(t.descuento??0)||void 0}},y=async function(){let t=r(this,w);if(t){for(let a of r(this,e)){let s={id:a.id,productoId:a.productoId??"",nombre:a.nombre,precio:a.precio,cantidad:a.cantidad,nota:a.nota??"",descuento:a.descuento??0};try{await t.actualizar(_.plural,a.id,s)||await t.insertar(_.plural,s),r(this,g).add(a.id)}catch{}}for(let a of[...r(this,g)])if(!r(this,e).some(s=>s.id===a)){try{await t.eliminar(_.plural,a)}catch{}r(this,g).delete(a)}}},b(n,4,"lineas",V,m,D),b(n,4,"currency",I,m,N),b(n,4,"decimals",F,m,S),b(n,4,"base",j,m,O),b(n,4,"emptyText",A,m,P),b(n,4,"readOnly",T,m,q),b(n,1,"alCambiarLineas",M,m),U(n,m),z(m,"tag","iswc-cart"),z(m,"css",X),z(m,"shadowInit",{mode:"open",delegatesFocus:!0}),dt(m)})();
