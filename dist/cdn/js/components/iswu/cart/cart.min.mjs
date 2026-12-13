import{f as X}from"../../../../_chunks/chunk-QXFSKTIB.mjs";import{a as K,b as W,c as b,d as x,e as O,f as e,g as v,h as f,i as s}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as pt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as mt,prop as k,watch as ht}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as vt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/localize.min.mjs";import{html as rt,repetir as bt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/plantilla.min.mjs";function D(r){let c=Number(r);return Number.isFinite(c)?c:0}function F(r){let c=Math.trunc(D(r));return c>0?c:1}function V(r,c=0){if(!r||typeof r!="object")return null;let o=String(r.nombre??"").trim();if(!o)return null;let p=String(r.productoId??"").trim(),m=String(r.nota??"").trim(),w=String(r.moneda??"").trim(),M=Math.max(0,D(r.descuento));return{id:String(r.id??"").trim()||`linea-${c+1}`,productoId:p||void 0,nombre:o,precio:Math.max(0,D(r.precio)),cantidad:F(r.cantidad),nota:m||void 0,descuento:M||void 0,moneda:w||void 0}}function N(r){let c=Array.isArray(r)?r:[],o=[];for(let p of c){let m=V(p,o.length);m&&o.push(m)}return o}function H(r){return D(r.precio)*F(r.cantidad)}function Y(r){return Math.min(Math.max(0,D(r.descuento)),H(r))}function Z(r){return H(r)-Y(r)}function tt(r){let c=Array.isArray(r)?r:[],o=0,p=0,m=0;for(let w of c)o+=H(w),p+=Y(w),m+=F(w.cantidad);return{subtotal:o,descuento:p,total:o-p,articulos:m,lineas:c.length}}function at(r,c){let o=r.map(p=>({...p}));if(c.productoId){let p=o.findIndex(m=>m.productoId===c.productoId);if(p>=0){let m=o[p];return o[p]={...m,cantidad:m.cantidad+c.cantidad},o}}return o.push({...c}),o}var it='@charset "UTF-8";:host{--_borde: var(--iswc-border);--_borde-suave: var(--iswc-border-soft);--_fondo: var(--iswc-bg-elev);--_texto: var(--iswc-text);--_texto-suave: var(--iswc-text-soft);--_marca: var(--iswc-color-brand);--_peligro: var(--iswc-danger-text);display:block;color:var(--_texto);font-family:var(--iswc-sans, inherit)}.base{display:grid;gap:var(--iswc-space-m)}.lista{display:grid;gap:var(--iswc-space-xs);margin:0;padding:0;list-style:none}.linea{display:grid;grid-template-columns:1fr auto auto auto auto;grid-template-areas:"info cantidad importe nota quitar" "nota-campo nota-campo nota-campo nota-campo nota-campo";align-items:center;gap:var(--iswc-space-xs) var(--iswc-space-s);padding:var(--iswc-space-xs) var(--iswc-space-s);border:.0625em solid var(--_borde-suave);border-radius:var(--iswc-radius);background:var(--_fondo);box-sizing:border-box}.linea-info{grid-area:info;display:flex;flex-direction:column;gap:var(--iswc-space-2xs);min-inline-size:0}.linea-nombre{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.linea-precio{color:var(--_texto-suave);font-size:.8125em;font-variant-numeric:tabular-nums}.cantidad{grid-area:cantidad;display:flex;align-items:center;gap:var(--iswc-space-2xs)}.cantidad-campo{inline-size:3.5em;padding:.125em .25em;border:.0625em solid var(--_borde);border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);font:inherit;font-variant-numeric:tabular-nums;text-align:center}.cantidad-campo:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.cantidad-campo[readonly]{opacity:.75;pointer-events:none}.boton{padding:.125em .5em;border:.0625em solid var(--_borde-suave);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);cursor:pointer;font-size:.875em}.boton:hover{background:var(--iswc-control-bg-hover)}.boton:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.boton[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}.boton-mas,.boton-menos{min-inline-size:1.75em;font-weight:600}.boton-nota{grid-area:nota}.boton-quitar{grid-area:quitar;color:var(--_peligro)}.linea-importe{grid-area:importe;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}.nota{grid-area:nota-campo;display:flex;justify-content:flex-end}.nota-campo{inline-size:100%;max-inline-size:24em;padding:.25em .5em;border:.0625em solid var(--_borde);border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--_texto);font:inherit;font-size:.875em;box-sizing:border-box}.nota-campo:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.nota-campo[readonly]{opacity:.75;pointer-events:none}.vacio{padding:var(--iswc-space-m);border:.0625em dashed var(--_borde-suave);border-radius:var(--iswc-radius);color:var(--_texto-suave);font-size:.875em;text-align:center}.totales{display:grid;gap:var(--iswc-space-2xs);padding-block-start:var(--iswc-space-xs);border-block-start:.0625em solid var(--_borde-suave)}.total{display:flex;align-items:center;justify-content:space-between;gap:var(--iswc-space-s);font-size:.875em}.total-etiqueta{color:var(--_texto-suave)}.total-valor{font-variant-numeric:tabular-nums}.total-final{font-size:1em;font-weight:600}.articulos{margin:0;color:var(--_texto-suave);font-size:.8125em;text-align:end}.acciones{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:var(--iswc-space-xs)}.vaciar{padding:.25em .75em;border:.0625em solid var(--_borde);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-radius-sm);color:var(--_texto-suave);cursor:pointer;font-size:.8125em}.vaciar:hover{background:var(--iswc-control-bg-hover);color:var(--_texto)}.vaciar:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.vaciar[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}';(()=>{var p,m,w,M,U,B,G,J,l,q,E,T,I,A,j,n,y,$,z,S,_,i,et,R,ot,Q,nt,st,dt,P,L,ct,lt,ut,C;vt("es",{carrito:"Carrito",carritoVacio:"El carrito est\xE1 vac\xEDo",subtotal:"Subtotal",descuento:"Descuento",total:"Total",articulos:h=>`${h} ${h===1?"art\xEDculo":"art\xEDculos"}`,mas:h=>`A\xF1adir una unidad de ${h}`,menos:h=>`Quitar una unidad de ${h}`,nota:"Nota",notaDe:h=>`Nota de ${h}`,cantidadDe:h=>`Cantidad de ${h}`,precioDe:h=>`Precio de ${h}`,quitarLinea:h=>`Quitar ${h}`,vaciarCarrito:"Vaciar el carrito"});let r="@der/navegador",c={plural:"lineas",singular:"linea",schema:{columns:{id:{type:"string",pk:!0,length:40},productoId:{type:"string",length:40},nombre:{type:"string",length:80},precio:{type:"float"},cantidad:{type:"int"},nota:{type:"string",length:160},descuento:{type:"float"}}}};class o extends(J=mt,G=[k({type:"json",reflect:!1})],B=[k()],U=[k({type:"num"})],M=[k({vacio:!0})],w=[k()],m=[k({type:"bool"})],p=[ht("lineas")],J){constructor(){super(...arguments);b(l,5,this);v(this,i);v(this,q,b(l,8,this,[])),b(l,11,this);v(this,E,b(l,12,this,"USD")),b(l,15,this);v(this,T,b(l,16,this,2)),b(l,19,this);v(this,I,b(l,20,this,"iswc-cart")),b(l,23,this);v(this,A,b(l,24,this,"")),b(l,27,this);v(this,j,b(l,28,this,!1)),b(l,31,this);v(this,n,[]);v(this,y,new Set);v(this,$,new Set);v(this,z,!1);v(this,S,0);v(this,_,null);v(this,P,()=>{this.limpiar()})}onConnected(){s(this,i,ct).call(this)}onDisconnected(){f(this,_,null)}actualizado(){this.estado("empty",e(this,n).length===0)}alCambiarLineas(){e(this,z)||(f(this,n,N(this.lineas)),this.solicitarRender())}get lineasDelCarrito(){return e(this,n).map(t=>({...t}))}get totales(){return tt(e(this,n))}get vacio(){return e(this,n).length===0}anadir(t){if(this.readOnly)return null;let a={...t,id:String(t?.id??"").trim()||s(this,i,ot).call(this)},d=V(a,e(this,n).length);return d?(f(this,n,at(e(this,n),d)),this.solicitarRender(),s(this,i,C).call(this),s(this,i,L).call(this,"anadida"),e(this,n).find(u=>u.id===d.id)??d):null}async setCantidad(t,a){if(this.readOnly)return;let d=e(this,n).find(g=>g.id===t);if(!d)return;let u=Math.trunc(Number(a));if(!Number.isFinite(u)||u<1){await this.quitar(t);return}u!==d.cantidad&&(f(this,n,e(this,n).map(g=>g.id===t?{...g,cantidad:u}:g)),this.solicitarRender(),await s(this,i,C).call(this),s(this,i,L).call(this,"cantidad"))}async setNota(t,a){if(this.readOnly)return;let d=e(this,n).find(g=>g.id===t);if(!d)return;let u=String(a??"").trim();u!==(d.nota??"")&&(f(this,n,e(this,n).map(g=>g.id===t?{...g,nota:u||void 0}:g)),this.solicitarRender(),await s(this,i,C).call(this),s(this,i,L).call(this,"nota"))}async quitar(t){this.readOnly||e(this,n).some(a=>a.id===t)&&(f(this,n,e(this,n).filter(a=>a.id!==t)),e(this,y).delete(t),this.solicitarRender(),await s(this,i,C).call(this),s(this,i,L).call(this,"eliminada"))}async limpiar(){this.readOnly||e(this,n).length&&(f(this,n,[]),e(this,y).clear(),this.solicitarRender(),await s(this,i,C).call(this),s(this,i,L).call(this,"limpiado"))}render(){let t=this.totales;return rt`
        <div class="base" part="base">
          <ul class="lista" part="lista" role="list" aria-label=${this.t("carrito")}>
            ${bt(e(this,n),a=>a.id,a=>s(this,i,et).call(this,a))}
          </ul>
          <div class="vacio" part="vacio" ?hidden=${!this.vacio}>
            <slot name="empty">${this.emptyText||this.t("carritoVacio")}</slot>
          </div>
          <div class="totales" part="totales" role="status" aria-live="polite">
            <div class="total" part="subtotal">
              <span class="total-etiqueta">${this.t("subtotal")}</span>
              <span class="total-valor">${s(this,i,R).call(this,t.subtotal)}</span>
            </div>
            <div class="total" part="descuento" ?hidden=${t.descuento<=0}>
              <span class="total-etiqueta">${this.t("descuento")}</span>
              <span class="total-valor">-${s(this,i,R).call(this,t.descuento)}</span>
            </div>
            <div class="total total-final" part="total">
              <span class="total-etiqueta">${this.t("total")}</span>
              <span class="total-valor">${s(this,i,R).call(this,t.total)}</span>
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
              @click=${e(this,P)}
            >${this.t("vaciarCarrito")}</button>
            <slot name="footer"></slot>
          </div>
        </div>`}}l=K(J),q=new WeakMap,E=new WeakMap,T=new WeakMap,I=new WeakMap,A=new WeakMap,j=new WeakMap,n=new WeakMap,y=new WeakMap,$=new WeakMap,z=new WeakMap,S=new WeakMap,_=new WeakMap,i=new WeakSet,et=function(t){let a=t.moneda??this.currency,d=e(this,y).has(t.id);return rt`
        <li class="linea" part="linea" data-id=${t.id}>
          <div class="linea-info">
            <span class="linea-nombre" part="linea-nombre" aria-label=${this.t("precioDe",t.nombre)}>${t.nombre}</span>
            <span class="linea-precio" part="linea-precio">${s(this,i,R).call(this,t.precio,a)}</span>
          </div>
          <div class="cantidad" part="cantidad">
            <button
              class="boton boton-menos"
              part="boton-menos"
              type="button"
              ?disabled=${this.readOnly}
              aria-label=${this.t("menos",t.nombre)}
              @click=${()=>s(this,i,Q).call(this,t,-1)}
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
              @change=${u=>s(this,i,nt).call(this,t,u)}
            >
            <button
              class="boton boton-mas"
              part="boton-mas"
              type="button"
              ?disabled=${this.readOnly}
              aria-label=${this.t("mas",t.nombre)}
              @click=${()=>s(this,i,Q).call(this,t,1)}
            >+</button>
          </div>
          <span class="linea-importe" part="linea-importe">${s(this,i,R).call(this,Z(t),a)}</span>
          <button
            class="boton boton-nota"
            part="boton-nota"
            type="button"
            ?disabled=${this.readOnly}
            aria-expanded=${String(d)}
            aria-label=${this.t("notaDe",t.nombre)}
            @click=${()=>s(this,i,dt).call(this,t.id)}
          >${this.t("nota")}</button>
          <div class="nota" part="nota" ?hidden=${!d}>
            <input
              class="nota-campo"
              part="nota-campo"
              type="text"
              .value=${t.nota??""}
              ?readonly=${this.readOnly}
              aria-label=${this.t("notaDe",t.nombre)}
              @change=${u=>s(this,i,st).call(this,t,u)}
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
        </li>`},R=function(t,a){return X(t,a??this.currency,this.locale,this.decimals)},ot=function(){return f(this,S,e(this,S)+1),`linea-${Date.now().toString(36)}-${e(this,S)}`},Q=function(t,a){this.setCantidad(t.id,t.cantidad+a)},nt=function(t,a){let d=a.target,u=Number(d?.value??0);this.setCantidad(t.id,Number.isFinite(u)?u:1)},st=function(t,a){let d=a.target;this.setNota(t.id,d?.value??"")},dt=function(t){this.readOnly||(e(this,y).has(t)?e(this,y).delete(t):e(this,y).add(t),this.solicitarRender())},P=new WeakMap,L=function(t){this.emit("iswc-cart-change",{lineas:this.lineasDelCarrito,totales:this.totales,accion:t})},ct=async function(){let t=await s(this,i,lt).call(this);if(f(this,_,t),!t){f(this,n,N(this.lineas)),this.solicitarRender();return}let a=await t.listar(c.plural);if(a.length){f(this,n,N(a.map(d=>s(this,i,ut).call(this,d)))),f(this,z,!0);for(let d of a)e(this,$).add(String(d.id??""));this.solicitarRender(),s(this,i,L).call(this,"carga");return}f(this,n,N(this.lineas)),await s(this,i,C).call(this),this.solicitarRender()},lt=async function(){if(!this.base)return null;try{let t=await import(r);if(typeof t.crearMotorNavegador!="function")return null;let a=t.crearMotorNavegador({base:this.base,entidades:[c]});return await a.abrir(),a}catch{return null}},ut=function(t){return{id:String(t.id??""),productoId:String(t.productoId??"")||void 0,nombre:String(t.nombre??""),precio:Number(t.precio??0),cantidad:Number(t.cantidad??1),nota:String(t.nota??"")||void 0,descuento:Number(t.descuento??0)||void 0}},C=async function(){let t=e(this,_);if(t){for(let a of e(this,n)){let d={id:a.id,productoId:a.productoId??"",nombre:a.nombre,precio:a.precio,cantidad:a.cantidad,nota:a.nota??"",descuento:a.descuento??0};try{await t.actualizar(c.plural,a.id,d)||await t.insertar(c.plural,d),e(this,$).add(a.id)}catch{}}for(let a of[...e(this,$)])if(!e(this,n).some(d=>d.id===a)){try{await t.eliminar(c.plural,a)}catch{}e(this,$).delete(a)}}},x(l,4,"lineas",G,o,q),x(l,4,"currency",B,o,E),x(l,4,"decimals",U,o,T),x(l,4,"base",M,o,I),x(l,4,"emptyText",w,o,A),x(l,4,"readOnly",m,o,j),x(l,1,"alCambiarLineas",p,o),W(l,o),O(o,"tag","iswc-cart"),O(o,"css",it),O(o,"shadowInit",{mode:"open",delegatesFocus:!0}),pt(o)})();
