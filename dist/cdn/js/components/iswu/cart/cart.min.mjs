import{a as X,b as L,c as Y,d as Z,e as tt}from"../../../../_chunks/chunk-HVU2VLOX.mjs";import{g as W}from"../../../../_chunks/chunk-EHE2V5QS.mjs";import{a as G,b as K,c as m,d as y,e as S,f as e,g as u,h as d,i as n}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as mt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@222fa7fc1960da733a0d1ab3a25bbad1db729506/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as ht,prop as R,watch as vt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@222fa7fc1960da733a0d1ab3a25bbad1db729506/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as bt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@222fa7fc1960da733a0d1ab3a25bbad1db729506/dist/cdn/core/localize.min.mjs";import{html as at,repetir as gt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@222fa7fc1960da733a0d1ab3a25bbad1db729506/dist/cdn/core/plantilla.min.mjs";var it='@charset "UTF-8";:host{--_borde: var(--iswc-border);--_borde-suave: var(--iswc-border-soft);--_fondo: var(--iswc-bg-elev);--_texto: var(--iswc-text);--_texto-suave: var(--iswc-text-soft);--_marca: var(--iswc-color-brand);--_peligro: var(--iswc-danger-text);display:block;color:var(--_texto);font-family:var(--iswc-sans, inherit)}.base{display:grid;gap:var(--iswc-space-m)}.lista{display:grid;gap:var(--iswc-space-xs);margin:0;padding:0;list-style:none}.linea{display:grid;grid-template-columns:1fr auto auto auto auto;grid-template-areas:"info cantidad importe nota quitar" "nota-campo nota-campo nota-campo nota-campo nota-campo";align-items:center;gap:var(--iswc-space-xs) var(--iswc-space-s);padding:var(--iswc-space-xs) var(--iswc-space-s);border:.0625em solid var(--_borde-suave);border-radius:var(--iswc-radius);background:var(--_fondo);box-sizing:border-box}.linea-info{grid-area:info;display:flex;flex-direction:column;gap:var(--iswc-space-2xs);min-inline-size:0}.linea-nombre{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.linea-precio{color:var(--_texto-suave);font-size:.8125em;font-variant-numeric:tabular-nums}.cantidad{grid-area:cantidad;display:flex;align-items:center;gap:var(--iswc-space-2xs)}.cantidad-campo{inline-size:3.5em;padding:.125em .25em;border:.0625em solid var(--_borde);border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);font:inherit;font-variant-numeric:tabular-nums;text-align:center}.cantidad-campo:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.cantidad-campo[readonly]{opacity:.75;pointer-events:none}.boton{padding:.125em .5em;border:.0625em solid var(--_borde-suave);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);cursor:pointer;font-size:.875em}.boton:hover{background:var(--iswc-control-bg-hover)}.boton:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.boton[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}.boton-mas,.boton-menos{min-inline-size:1.75em;font-weight:600}.boton iswc-icon{display:inline-flex;align-items:center;justify-content:center}.boton-nota{grid-area:nota}.boton-quitar{grid-area:quitar;color:var(--_peligro)}.linea-importe{grid-area:importe;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}.nota{grid-area:nota-campo;display:flex;justify-content:flex-end}.nota[hidden]{display:none}.nota-campo{inline-size:100%;max-inline-size:24em;padding:.25em .5em;border:.0625em solid var(--_borde);border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);font:inherit;font-size:.875em;box-sizing:border-box}.nota-campo:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.nota-campo[readonly]{opacity:.75;pointer-events:none}.vacio{padding:var(--iswc-space-m);border:.0625em dashed var(--_borde-suave);border-radius:var(--iswc-radius);color:var(--_texto-suave);font-size:.875em;text-align:center}.totales{display:grid;gap:var(--iswc-space-2xs);padding-block-start:var(--iswc-space-xs);border-block-start:.0625em solid var(--_borde-suave)}.total{display:flex;align-items:center;justify-content:space-between;gap:var(--iswc-space-s);font-size:.875em}.total[hidden]{display:none}.total-etiqueta{color:var(--_texto-suave)}.total-valor{font-variant-numeric:tabular-nums}.total-final{font-size:1em;font-weight:600}.articulos{margin:0;color:var(--_texto-suave);font-size:.8125em;text-align:end}.acciones{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:var(--iswc-space-xs)}@media(max-width:40em){.linea{grid-template-columns:1fr auto;grid-template-areas:"info importe" "cantidad nota" "nota-campo nota-campo" "quitar quitar"}.boton-quitar{justify-self:end}}.vaciar{padding:.25em .75em;border:.0625em solid var(--_borde);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-radius-sm);color:var(--_texto-suave);cursor:pointer;font-size:.8125em}.vaciar:hover{background:var(--iswc-control-bg-hover);color:var(--_texto)}.vaciar:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.vaciar[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}';(()=>{var F,I,V,B,H,J,Q,U,s,q,O,P,E,M,T,o,v,x,C,N,_,g,f,b,a,A,et,rt,k,ot,j,nt,st,dt,D,w,ct,lt,ut,$;bt("es",{carrito:"Carrito",carritoVacio:"El carrito est\xE1 vac\xEDo",subtotal:"Subtotal",descuento:"Descuento",total:"Total",articulos:p=>`${p} ${p===1?"art\xEDculo":"art\xEDculos"}`,mas:p=>`A\xF1adir una unidad de ${p}`,menos:p=>`Quitar una unidad de ${p}`,nota:"Nota",notaDe:p=>`Nota de ${p}`,cantidadDe:p=>`Cantidad de ${p}`,precioDe:p=>`Precio de ${p}`,quitarLinea:p=>`Quitar ${p}`,vaciarCarrito:"Vaciar el carrito"});let pt="@der/navegador",z={plural:"lineas",singular:"linea",schema:{columns:{id:{type:"string",pk:!0,length:40},productoId:{type:"string",length:40},nombre:{type:"string",length:80},precio:{type:"float"},cantidad:{type:"int"},nota:{type:"string",length:160},descuento:{type:"float"}}}};class h extends(U=ht,Q=[R({type:"json",reflect:!1})],J=[R()],H=[R({type:"num"})],B=[R({vacio:!0})],V=[R()],I=[R({type:"bool"})],F=[vt("lineas")],U){constructor(){super(...arguments);m(s,5,this);u(this,a);u(this,q,m(s,8,this,[])),m(s,11,this);u(this,O,m(s,12,this,"USD")),m(s,15,this);u(this,P,m(s,16,this,2)),m(s,19,this);u(this,E,m(s,20,this,"iswc-cart")),m(s,23,this);u(this,M,m(s,24,this,"")),m(s,27,this);u(this,T,m(s,28,this,!1)),m(s,31,this);u(this,o,[]);u(this,v,new Set);u(this,x,new Set);u(this,C,!1);u(this,N,0);u(this,_,null);u(this,g,null);u(this,f,null);u(this,b,new Map);u(this,D,()=>{this.limpiar()})}async conectar(t){var i;(i=e(this,f))==null||i.call(this),d(this,f,null),d(this,g,t),e(this,b).clear(),t&&(n(this,a,A).call(this,await t.listar(),"carga"),d(this,f,t.suscribir?.(r=>n(this,a,A).call(this,r,"remota"))??null))}get conectado(){return e(this,g)!==null}onConnected(){n(this,a,ct).call(this)}onDisconnected(){var t;(t=e(this,f))==null||t.call(this),d(this,f,null),d(this,_,null)}actualizado(){this.estado("empty",e(this,o).length===0)}alCambiarLineas(){e(this,C)||(d(this,o,L(this.lineas)),this.solicitarRender())}get lineasDelCarrito(){return e(this,o).map(t=>({...t}))}get totales(){return Z(e(this,o))}get vacio(){return e(this,o).length===0}anadir(t){if(this.readOnly)return null;let i={...t,id:String(t?.id??"").trim()||n(this,a,ot).call(this)},r=X(i,e(this,o).length);return r?(d(this,o,tt(e(this,o),r)),this.solicitarRender(),n(this,a,$).call(this),n(this,a,w).call(this,"anadida"),e(this,o).find(c=>c.id===r.id)??r):null}async setCantidad(t,i){if(this.readOnly)return;let r=e(this,o).find(l=>l.id===t);if(!r)return;let c=Math.trunc(Number(i));if(!Number.isFinite(c)||c<1){await this.quitar(t);return}c!==r.cantidad&&(d(this,o,e(this,o).map(l=>l.id===t?{...l,cantidad:c}:l)),this.solicitarRender(),n(this,a,w).call(this,"cantidad"),await n(this,a,$).call(this))}async setNota(t,i){if(this.readOnly)return;let r=e(this,o).find(l=>l.id===t);if(!r)return;let c=String(i??"").trim();c!==(r.nota??"")&&(d(this,o,e(this,o).map(l=>l.id===t?{...l,nota:c||void 0}:l)),this.solicitarRender(),n(this,a,w).call(this,"nota"),await n(this,a,$).call(this))}async quitar(t){this.readOnly||e(this,o).some(i=>i.id===t)&&(d(this,o,e(this,o).filter(i=>i.id!==t)),e(this,v).delete(t),this.solicitarRender(),n(this,a,w).call(this,"eliminada"),await n(this,a,$).call(this))}async limpiar(){this.readOnly||e(this,o).length&&(d(this,o,[]),e(this,v).clear(),this.solicitarRender(),n(this,a,w).call(this,"limpiado"),await n(this,a,$).call(this))}render(){let t=this.totales;return at`
        <div class="base" part="base">
          <ul class="lista" part="lista" role="list" aria-label=${this.t("carrito")}>
            ${gt(e(this,o),i=>i.id,i=>n(this,a,rt).call(this,i))}
          </ul>
          <div class="vacio" part="vacio" ?hidden=${!this.vacio}>
            <slot name="empty">${this.emptyText||this.t("carritoVacio")}</slot>
          </div>
          <div class="totales" part="totales" role="status" aria-live="polite">
            <div class="total" part="subtotal">
              <span class="total-etiqueta">${this.t("subtotal")}</span>
              <span class="total-valor">${n(this,a,k).call(this,t.subtotal)}</span>
            </div>
            <div class="total" part="descuento" ?hidden=${t.descuento<=0}>
              <span class="total-etiqueta">${this.t("descuento")}</span>
              <span class="total-valor">-${n(this,a,k).call(this,t.descuento)}</span>
            </div>
            <div class="total total-final" part="total">
              <span class="total-etiqueta">${this.t("total")}</span>
              <span class="total-valor">${n(this,a,k).call(this,t.total)}</span>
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
              @click=${e(this,D)}
            >${this.t("vaciarCarrito")}</button>
            <slot name="footer"></slot>
          </div>
        </div>`}}s=G(U),q=new WeakMap,O=new WeakMap,P=new WeakMap,E=new WeakMap,M=new WeakMap,T=new WeakMap,o=new WeakMap,v=new WeakMap,x=new WeakMap,C=new WeakMap,N=new WeakMap,_=new WeakMap,g=new WeakMap,f=new WeakMap,b=new WeakMap,a=new WeakSet,A=function(t,i){d(this,o,L(t)),d(this,C,!0),d(this,b,new Map(e(this,o).map(r=>[r.id,JSON.stringify(r)]))),this.solicitarRender(),n(this,a,w).call(this,i)},et=async function(t){let i=new Set(e(this,o).map(r=>r.id));for(let r of e(this,o)){let c=JSON.stringify(r),l=e(this,b).get(r.id);l!==c&&(l===void 0?await t.insertar(r):await t.actualizar(r.id,r),e(this,b).set(r.id,c))}for(let r of[...e(this,b).keys()])i.has(r)||(await t.eliminar(r),e(this,b).delete(r))},rt=function(t){let i=t.moneda??this.currency,r=e(this,v).has(t.id),c=r||!!t.nota;return at`
        <li class="linea" part="linea" data-id=${t.id}>
          <div class="linea-info">
            <span class="linea-nombre" part="linea-nombre" aria-label=${this.t("precioDe",t.nombre)}>${t.nombre}</span>
            <span class="linea-precio" part="linea-precio">${n(this,a,k).call(this,t.precio,i)}</span>
          </div>
          <div class="cantidad" part="cantidad">
            <button
              class="boton boton-menos"
              part="boton-menos"
              type="button"
              ?disabled=${this.readOnly}
              aria-label=${this.t("menos",t.nombre)}
              @click=${()=>n(this,a,j).call(this,t,-1)}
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
              @change=${l=>n(this,a,nt).call(this,t,l)}
            >
            <button
              class="boton boton-mas"
              part="boton-mas"
              type="button"
              ?disabled=${this.readOnly}
              aria-label=${this.t("mas",t.nombre)}
              @click=${()=>n(this,a,j).call(this,t,1)}
            ><iswc-icon icon="mdi:plus" aria-hidden="true"></iswc-icon></button>
          </div>
          <span class="linea-importe" part="linea-importe">${n(this,a,k).call(this,Y(t),i)}</span>
          <button
            class="boton boton-nota"
            part="boton-nota"
            type="button"
            ?disabled=${this.readOnly}
            aria-expanded=${String(r)}
            aria-label=${this.t("notaDe",t.nombre)}
            @click=${()=>n(this,a,dt).call(this,t.id)}
          >${this.t("nota")}</button>
          <div class="nota" part="nota" ?hidden=${!c}>
            <input
              class="nota-campo"
              part="nota-campo"
              type="text"
              .value=${t.nota??""}
              ?readonly=${this.readOnly}
              aria-label=${this.t("notaDe",t.nombre)}
              @change=${l=>n(this,a,st).call(this,t,l)}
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
        </li>`},k=function(t,i){return W(t,i??this.currency,this.locale,this.decimals)},ot=function(){return d(this,N,e(this,N)+1),`linea-${Date.now().toString(36)}-${e(this,N)}`},j=function(t,i){this.setCantidad(t.id,t.cantidad+i)},nt=function(t,i){let r=i.target,c=Number(r?.value??0);this.setCantidad(t.id,Number.isFinite(c)?c:1)},st=function(t,i){let r=i.target;this.setNota(t.id,r?.value??"")},dt=function(t){this.readOnly||(e(this,v).has(t)?e(this,v).delete(t):e(this,v).add(t),this.solicitarRender())},D=new WeakMap,w=function(t){this.emit("iswc-cart-change",{lineas:this.lineasDelCarrito,totales:this.totales,accion:t})},ct=async function(){if(e(this,g))return;let t=await n(this,a,lt).call(this);if(d(this,_,t),!t){d(this,o,L(this.lineas)),this.solicitarRender();return}let i=await t.listar(z.plural);if(i.length){d(this,o,L(i.map(r=>n(this,a,ut).call(this,r)))),d(this,C,!0);for(let r of i)e(this,x).add(String(r.id??""));this.solicitarRender(),n(this,a,w).call(this,"carga");return}d(this,o,L(this.lineas)),await n(this,a,$).call(this),this.solicitarRender()},lt=async function(){if(!this.base)return null;try{let t=await import(pt);if(typeof t.crearMotorNavegador!="function")return null;let i=t.crearMotorNavegador({base:this.base,entidades:[z]});return await i.abrir(),i}catch{return null}},ut=function(t){return{id:String(t.id??""),productoId:String(t.productoId??"")||void 0,nombre:String(t.nombre??""),precio:Number(t.precio??0),cantidad:Number(t.cantidad??1),nota:String(t.nota??"")||void 0,descuento:Number(t.descuento??0)||void 0}},$=async function(){if(e(this,g)){try{await n(this,a,et).call(this,e(this,g))}catch{}return}let t=e(this,_);if(t){for(let i of e(this,o)){let r={id:i.id,productoId:i.productoId??"",nombre:i.nombre,precio:i.precio,cantidad:i.cantidad,nota:i.nota??"",descuento:i.descuento??0};try{await t.actualizar(z.plural,i.id,r)||await t.insertar(z.plural,r),e(this,x).add(i.id)}catch{}}for(let i of[...e(this,x)])if(!e(this,o).some(r=>r.id===i)){try{await t.eliminar(z.plural,i)}catch{}e(this,x).delete(i)}}},y(s,4,"lineas",Q,h,q),y(s,4,"currency",J,h,O),y(s,4,"decimals",H,h,P),y(s,4,"base",B,h,E),y(s,4,"emptyText",V,h,M),y(s,4,"readOnly",I,h,T),y(s,1,"alCambiarLineas",F,h),K(s,h),S(h,"tag","iswc-cart"),S(h,"css",it),S(h,"shadowInit",{mode:"open",delegatesFocus:!0}),S(h,"deps",["iswc-icon"]),mt(h)})();
