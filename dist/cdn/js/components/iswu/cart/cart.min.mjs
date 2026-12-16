import{a as G,b as R,c as J,d as K,e as W}from"../../../../_chunks/chunk-HVU2VLOX.mjs";import{g as U}from"../../../../_chunks/chunk-EHE2V5QS.mjs";import{a as H,b as Q,c as p,d as b,e as C,f as e,g as u,h as m,i as o}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as dt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@3c3f0501e1764be498f43425eea7241fef80f009/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as ct,prop as x,watch as lt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@3c3f0501e1764be498f43425eea7241fef80f009/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as ut}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@3c3f0501e1764be498f43425eea7241fef80f009/dist/cdn/core/localize.min.mjs";import{html as Y,repetir as pt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@3c3f0501e1764be498f43425eea7241fef80f009/dist/cdn/core/plantilla.min.mjs";var X='@charset "UTF-8";:host{--_borde: var(--iswc-border);--_borde-suave: var(--iswc-border-soft);--_fondo: var(--iswc-bg-elev);--_texto: var(--iswc-text);--_texto-suave: var(--iswc-text-soft);--_marca: var(--iswc-color-brand);--_peligro: var(--iswc-danger-text);display:block;color:var(--_texto);font-family:var(--iswc-sans, inherit)}.base{display:grid;gap:var(--iswc-space-m)}.lista{display:grid;gap:var(--iswc-space-xs);margin:0;padding:0;list-style:none}.linea{display:grid;grid-template-columns:1fr auto auto auto auto;grid-template-areas:"info cantidad importe nota quitar" "nota-campo nota-campo nota-campo nota-campo nota-campo";align-items:center;gap:var(--iswc-space-xs) var(--iswc-space-s);padding:var(--iswc-space-xs) var(--iswc-space-s);border:.0625em solid var(--_borde-suave);border-radius:var(--iswc-radius);background:var(--_fondo);box-sizing:border-box}.linea-info{grid-area:info;display:flex;flex-direction:column;gap:var(--iswc-space-2xs);min-inline-size:0}.linea-nombre{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.linea-precio{color:var(--_texto-suave);font-size:.8125em;font-variant-numeric:tabular-nums}.cantidad{grid-area:cantidad;display:flex;align-items:center;gap:var(--iswc-space-2xs)}.cantidad-campo{inline-size:3.5em;padding:.125em .25em;border:.0625em solid var(--_borde);border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);font:inherit;font-variant-numeric:tabular-nums;text-align:center}.cantidad-campo:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.cantidad-campo[readonly]{opacity:.75;pointer-events:none}.boton{padding:.125em .5em;border:.0625em solid var(--_borde-suave);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);cursor:pointer;font-size:.875em}.boton:hover{background:var(--iswc-control-bg-hover)}.boton:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.boton[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}.boton-mas,.boton-menos{min-inline-size:1.75em;font-weight:600}.boton iswc-icon{display:inline-flex;align-items:center;justify-content:center}.boton-nota{grid-area:nota}.boton-quitar{grid-area:quitar;color:var(--_peligro)}.linea-importe{grid-area:importe;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}.nota{grid-area:nota-campo;display:flex;justify-content:flex-end}.nota[hidden]{display:none}.nota-campo{inline-size:100%;max-inline-size:24em;padding:.25em .5em;border:.0625em solid var(--_borde);border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);font:inherit;font-size:.875em;box-sizing:border-box}.nota-campo:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.nota-campo[readonly]{opacity:.75;pointer-events:none}.vacio{padding:var(--iswc-space-m);border:.0625em dashed var(--_borde-suave);border-radius:var(--iswc-radius);color:var(--_texto-suave);font-size:.875em;text-align:center}.totales{display:grid;gap:var(--iswc-space-2xs);padding-block-start:var(--iswc-space-xs);border-block-start:.0625em solid var(--_borde-suave)}.total{display:flex;align-items:center;justify-content:space-between;gap:var(--iswc-space-s);font-size:.875em}.total[hidden]{display:none}.total-etiqueta{color:var(--_texto-suave)}.total-valor{font-variant-numeric:tabular-nums}.total-final{font-size:1em;font-weight:600}.articulos{margin:0;color:var(--_texto-suave);font-size:.8125em;text-align:end}.acciones{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:var(--iswc-space-xs)}@media(max-width:40em){.linea{grid-template-columns:1fr auto;grid-template-areas:"info importe" "cantidad nota" "nota-campo nota-campo" "quitar quitar"}.boton-quitar{justify-self:end}}.vaciar{padding:.25em .75em;border:.0625em solid var(--_borde);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-radius-sm);color:var(--_texto-suave);cursor:pointer;font-size:.8125em}.vaciar:hover{background:var(--iswc-control-bg-hover);color:var(--_texto)}.vaciar:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.vaciar[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}';(()=>{var M,T,A,j,F,I,V,B,s,D,N,q,S,O,P,r,v,g,L,k,w,a,Z,$,tt,E,it,at,et,z,f,rt,ot,nt,y;ut("es",{carrito:"Carrito",carritoVacio:"El carrito est\xE1 vac\xEDo",subtotal:"Subtotal",descuento:"Descuento",total:"Total",articulos:d=>`${d} ${d===1?"art\xEDculo":"art\xEDculos"}`,mas:d=>`A\xF1adir una unidad de ${d}`,menos:d=>`Quitar una unidad de ${d}`,nota:"Nota",notaDe:d=>`Nota de ${d}`,cantidadDe:d=>`Cantidad de ${d}`,precioDe:d=>`Precio de ${d}`,quitarLinea:d=>`Quitar ${d}`,vaciarCarrito:"Vaciar el carrito"});let st="@der/navegador",_={plural:"lineas",singular:"linea",schema:{columns:{id:{type:"string",pk:!0,length:40},productoId:{type:"string",length:40},nombre:{type:"string",length:80},precio:{type:"float"},cantidad:{type:"int"},nota:{type:"string",length:160},descuento:{type:"float"}}}};class h extends(B=ct,V=[x({type:"json",reflect:!1})],I=[x()],F=[x({type:"num"})],j=[x({vacio:!0})],A=[x()],T=[x({type:"bool"})],M=[lt("lineas")],B){constructor(){super(...arguments);p(s,5,this);u(this,a);u(this,D,p(s,8,this,[])),p(s,11,this);u(this,N,p(s,12,this,"USD")),p(s,15,this);u(this,q,p(s,16,this,2)),p(s,19,this);u(this,S,p(s,20,this,"iswc-cart")),p(s,23,this);u(this,O,p(s,24,this,"")),p(s,27,this);u(this,P,p(s,28,this,!1)),p(s,31,this);u(this,r,[]);u(this,v,new Set);u(this,g,new Set);u(this,L,!1);u(this,k,0);u(this,w,null);u(this,z,()=>{this.limpiar()})}onConnected(){o(this,a,rt).call(this)}onDisconnected(){m(this,w,null)}actualizado(){this.estado("empty",e(this,r).length===0)}alCambiarLineas(){e(this,L)||(m(this,r,R(this.lineas)),this.solicitarRender())}get lineasDelCarrito(){return e(this,r).map(t=>({...t}))}get totales(){return K(e(this,r))}get vacio(){return e(this,r).length===0}anadir(t){if(this.readOnly)return null;let i={...t,id:String(t?.id??"").trim()||o(this,a,tt).call(this)},n=G(i,e(this,r).length);return n?(m(this,r,W(e(this,r),n)),this.solicitarRender(),o(this,a,y).call(this),o(this,a,f).call(this,"anadida"),e(this,r).find(c=>c.id===n.id)??n):null}async setCantidad(t,i){if(this.readOnly)return;let n=e(this,r).find(l=>l.id===t);if(!n)return;let c=Math.trunc(Number(i));if(!Number.isFinite(c)||c<1){await this.quitar(t);return}c!==n.cantidad&&(m(this,r,e(this,r).map(l=>l.id===t?{...l,cantidad:c}:l)),this.solicitarRender(),o(this,a,f).call(this,"cantidad"),await o(this,a,y).call(this))}async setNota(t,i){if(this.readOnly)return;let n=e(this,r).find(l=>l.id===t);if(!n)return;let c=String(i??"").trim();c!==(n.nota??"")&&(m(this,r,e(this,r).map(l=>l.id===t?{...l,nota:c||void 0}:l)),this.solicitarRender(),o(this,a,f).call(this,"nota"),await o(this,a,y).call(this))}async quitar(t){this.readOnly||e(this,r).some(i=>i.id===t)&&(m(this,r,e(this,r).filter(i=>i.id!==t)),e(this,v).delete(t),this.solicitarRender(),o(this,a,f).call(this,"eliminada"),await o(this,a,y).call(this))}async limpiar(){this.readOnly||e(this,r).length&&(m(this,r,[]),e(this,v).clear(),this.solicitarRender(),o(this,a,f).call(this,"limpiado"),await o(this,a,y).call(this))}render(){let t=this.totales;return Y`
        <div class="base" part="base">
          <ul class="lista" part="lista" role="list" aria-label=${this.t("carrito")}>
            ${pt(e(this,r),i=>i.id,i=>o(this,a,Z).call(this,i))}
          </ul>
          <div class="vacio" part="vacio" ?hidden=${!this.vacio}>
            <slot name="empty">${this.emptyText||this.t("carritoVacio")}</slot>
          </div>
          <div class="totales" part="totales" role="status" aria-live="polite">
            <div class="total" part="subtotal">
              <span class="total-etiqueta">${this.t("subtotal")}</span>
              <span class="total-valor">${o(this,a,$).call(this,t.subtotal)}</span>
            </div>
            <div class="total" part="descuento" ?hidden=${t.descuento<=0}>
              <span class="total-etiqueta">${this.t("descuento")}</span>
              <span class="total-valor">-${o(this,a,$).call(this,t.descuento)}</span>
            </div>
            <div class="total total-final" part="total">
              <span class="total-etiqueta">${this.t("total")}</span>
              <span class="total-valor">${o(this,a,$).call(this,t.total)}</span>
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
              @click=${e(this,z)}
            >${this.t("vaciarCarrito")}</button>
            <slot name="footer"></slot>
          </div>
        </div>`}}s=H(B),D=new WeakMap,N=new WeakMap,q=new WeakMap,S=new WeakMap,O=new WeakMap,P=new WeakMap,r=new WeakMap,v=new WeakMap,g=new WeakMap,L=new WeakMap,k=new WeakMap,w=new WeakMap,a=new WeakSet,Z=function(t){let i=t.moneda??this.currency,n=e(this,v).has(t.id),c=n||!!t.nota;return Y`
        <li class="linea" part="linea" data-id=${t.id}>
          <div class="linea-info">
            <span class="linea-nombre" part="linea-nombre" aria-label=${this.t("precioDe",t.nombre)}>${t.nombre}</span>
            <span class="linea-precio" part="linea-precio">${o(this,a,$).call(this,t.precio,i)}</span>
          </div>
          <div class="cantidad" part="cantidad">
            <button
              class="boton boton-menos"
              part="boton-menos"
              type="button"
              ?disabled=${this.readOnly}
              aria-label=${this.t("menos",t.nombre)}
              @click=${()=>o(this,a,E).call(this,t,-1)}
            ><iswc-icon icon="mdi:minus" aria-hidden="true"></iswc-icon></button>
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
              @change=${l=>o(this,a,it).call(this,t,l)}
            >
            <button
              class="boton boton-mas"
              part="boton-mas"
              type="button"
              ?disabled=${this.readOnly}
              aria-label=${this.t("mas",t.nombre)}
              @click=${()=>o(this,a,E).call(this,t,1)}
            ><iswc-icon icon="mdi:plus" aria-hidden="true"></iswc-icon></button>
          </div>
          <span class="linea-importe" part="linea-importe">${o(this,a,$).call(this,J(t),i)}</span>
          <button
            class="boton boton-nota"
            part="boton-nota"
            type="button"
            ?disabled=${this.readOnly}
            aria-expanded=${String(n)}
            aria-label=${this.t("notaDe",t.nombre)}
            @click=${()=>o(this,a,et).call(this,t.id)}
          >${this.t("nota")}</button>
          <div class="nota" part="nota" ?hidden=${!c}>
            <input
              class="nota-campo"
              part="nota-campo"
              type="text"
              .value=${t.nota??""}
              ?readonly=${this.readOnly}
              aria-label=${this.t("notaDe",t.nombre)}
              @change=${l=>o(this,a,at).call(this,t,l)}
            >
          </div>
          <button
            class="boton boton-quitar"
            part="boton-quitar"
            type="button"
            ?disabled=${this.readOnly}
            aria-label=${this.t("quitarLinea",t.nombre)}
            @click=${()=>this.quitar(t.id)}
          ><iswc-icon icon="mdi:close" aria-hidden="true"></iswc-icon></button>
        </li>`},$=function(t,i){return U(t,i??this.currency,this.locale,this.decimals)},tt=function(){return m(this,k,e(this,k)+1),`linea-${Date.now().toString(36)}-${e(this,k)}`},E=function(t,i){this.setCantidad(t.id,t.cantidad+i)},it=function(t,i){let n=i.target,c=Number(n?.value??0);this.setCantidad(t.id,Number.isFinite(c)?c:1)},at=function(t,i){let n=i.target;this.setNota(t.id,n?.value??"")},et=function(t){this.readOnly||(e(this,v).has(t)?e(this,v).delete(t):e(this,v).add(t),this.solicitarRender())},z=new WeakMap,f=function(t){this.emit("iswc-cart-change",{lineas:this.lineasDelCarrito,totales:this.totales,accion:t})},rt=async function(){let t=await o(this,a,ot).call(this);if(m(this,w,t),!t){m(this,r,R(this.lineas)),this.solicitarRender();return}let i=await t.listar(_.plural);if(i.length){m(this,r,R(i.map(n=>o(this,a,nt).call(this,n)))),m(this,L,!0);for(let n of i)e(this,g).add(String(n.id??""));this.solicitarRender(),o(this,a,f).call(this,"carga");return}m(this,r,R(this.lineas)),await o(this,a,y).call(this),this.solicitarRender()},ot=async function(){if(!this.base)return null;try{let t=await import(st);if(typeof t.crearMotorNavegador!="function")return null;let i=t.crearMotorNavegador({base:this.base,entidades:[_]});return await i.abrir(),i}catch{return null}},nt=function(t){return{id:String(t.id??""),productoId:String(t.productoId??"")||void 0,nombre:String(t.nombre??""),precio:Number(t.precio??0),cantidad:Number(t.cantidad??1),nota:String(t.nota??"")||void 0,descuento:Number(t.descuento??0)||void 0}},y=async function(){let t=e(this,w);if(t){for(let i of e(this,r)){let n={id:i.id,productoId:i.productoId??"",nombre:i.nombre,precio:i.precio,cantidad:i.cantidad,nota:i.nota??"",descuento:i.descuento??0};try{await t.actualizar(_.plural,i.id,n)||await t.insertar(_.plural,n),e(this,g).add(i.id)}catch{}}for(let i of[...e(this,g)])if(!e(this,r).some(n=>n.id===i)){try{await t.eliminar(_.plural,i)}catch{}e(this,g).delete(i)}}},b(s,4,"lineas",V,h,D),b(s,4,"currency",I,h,N),b(s,4,"decimals",F,h,q),b(s,4,"base",j,h,S),b(s,4,"emptyText",A,h,O),b(s,4,"readOnly",T,h,P),b(s,1,"alCambiarLineas",M,h),Q(s,h),C(h,"tag","iswc-cart"),C(h,"css",X),C(h,"shadowInit",{mode:"open",delegatesFocus:!0}),C(h,"deps",["iswc-icon"]),dt(h)})();
