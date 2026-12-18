import{g as D}from"../../../../_chunks/chunk-V23C5G4S.mjs";import"../../../../_chunks/chunk-ILAM5GF3.mjs";import"../../../../_chunks/chunk-5L5QKAA6.mjs";import{a as M,b as N,c,d as p,e as $,f as _,g as n,i as g}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as Q}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as V,prop as b}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as W}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/localize.min.mjs";import{html as f,repetir as q}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/plantilla.min.mjs";function O(r){return String(r??"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim()}function F(r){let l=[];for(let v of r){let d=String(v?.categoria??"").trim();d&&(l.includes(d)||l.push(d))}return l}function R(r,l,v){let d=O(l),h=String(v??"").trim();return(r??[]).filter(m=>!m||h&&String(m.categoria??"").trim()!==h?!1:d?O(`${m.nombre??""} ${m.descripcion??""} ${m.categoria??""}`).includes(d):!0)}var U='@charset "UTF-8";:host{--iswc-catalog-grid-columns: 13em;--_borde: var(--iswc-border);--_borde-suave: var(--iswc-border-soft);--_fondo: var(--iswc-bg-elev);--_texto: var(--iswc-text);--_texto-suave: var(--iswc-text-soft);--_marca: var(--iswc-color-brand);--_marca-suave: var(--iswc-brand-soft);--_marca-texto: var(--iswc-brand-text);--_peligro-suave: var(--iswc-danger-soft);--_peligro-texto: var(--iswc-danger-text);display:block;color:var(--_texto);font-family:var(--iswc-sans, inherit)}.base{display:grid;gap:var(--iswc-space-m)}.toolbar{display:flex;flex-wrap:wrap;align-items:end;gap:var(--iswc-space-s)}.buscador{flex:1 1 14em;min-inline-size:12em}.categorias{display:flex;flex-wrap:wrap;gap:var(--iswc-space-2xs)}.categoria{padding:.25em .75em;border:.0625em solid var(--_borde-suave);background:transparent;color:inherit;font:inherit;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border-radius:var(--iswc-radius-sm);color:var(--_texto-suave);cursor:pointer;font-size:.875em;padding-block:.25em}.categoria:hover{background:var(--iswc-control-bg-hover);color:var(--_texto)}.categoria:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.categoria[aria-pressed=true]{background:var(--_marca-suave);border-color:var(--_marca);color:var(--_marca-texto)}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--iswc-catalog-grid-columns),1fr));gap:var(--iswc-space-m)}.item{display:flex;flex-direction:column;gap:var(--iswc-space-xs);padding:var(--iswc-space-s);border:.0625em solid var(--_borde);border-radius:var(--iswc-radius);background:var(--_fondo);block-size:100%;box-sizing:border-box}.item-media{inline-size:100%;block-size:7em;object-fit:cover;border-radius:var(--iswc-radius-sm)}.item-body{display:flex;flex-direction:column;gap:var(--iswc-space-2xs);flex:1}.item-name{margin:0;font-size:1em;font-weight:600}.item-description{margin:0;color:var(--_texto-suave);font-size:.875em}.item-foot{display:flex;align-items:center;justify-content:space-between;gap:var(--iswc-space-2xs);margin-block-start:auto}.item-price{font-weight:600;font-variant-numeric:tabular-nums}.item-badge{padding:.0625em .5em;border-radius:var(--iswc-radius-sm);background:var(--_peligro-suave);color:var(--_peligro-texto);font-size:.75em;font-weight:600;text-transform:uppercase}.item.agotado{opacity:.75}.item-action{padding:.375em .75em;border:.0625em solid var(--_marca);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-radius-sm);background:var(--_marca);color:var(--iswc-on-brand);cursor:pointer;font-size:.875em}.item-action:hover{background:var(--iswc-color-brand-stronger)}.item-action:focus-visible{outline:2px solid var(--iswc-accent);outline-offset:-2px}.item-action[disabled]{opacity:.55;pointer-events:none;cursor:not-allowed}.vacio{color:var(--_texto-suave);font-size:.875em;padding:var(--iswc-space-m);border:.0625em dashed var(--_borde-suave);border-radius:var(--iswc-radius);text-align:center}';(()=>{var l,v,d,h,m,k,A,i,z,C,S,E,T,L,s,P,B,J,x,y,w,j;W("es",{buscarProducto:"Buscar producto",filtroProductos:"Filtrar productos",categorias:"Categor\xEDas",todasLasCategorias:"Todas",agotado:"Agotado",sinCoincidencias:"No hay productos que coincidan con el filtro",elegir:"Elegir",elegirProducto:H=>`Elegir ${H}`});class r extends(A=V,k=[b({type:"json",reflect:!1})],m=[b()],h=[b()],d=[b()],v=[b({type:"num"})],l=[b()],A){constructor(){super();n(this,s);n(this,z,c(i,8,this,[])),c(i,11,this);n(this,C,c(i,12,this,"")),c(i,15,this);n(this,S,c(i,16,this,"")),c(i,19,this);n(this,E,c(i,20,this,"USD")),c(i,23,this);n(this,T,c(i,24,this,2)),c(i,27,this);n(this,L,c(i,28,this,"")),c(i,31,this);n(this,x,t=>{t.stopPropagation();let a=t.target,e=typeof a?.value=="string"?a.value:"";e!==this.search&&(this.search=e,g(this,s,j).call(this))});n(this,y,t=>{let e=t.currentTarget?.getAttribute("data-categoria")??"";e!==this.category&&(this.category=e,g(this,s,j).call(this))});n(this,w,t=>{let u=t.currentTarget?.closest("[data-id]")?.getAttribute("data-id")??"",o=this.visibles.find(K=>K.id===u);o&&this.emit("iswc-catalog-pick",{id:o.id,producto:o})});this.shadowRoot?.addEventListener("iswc-input",_(this,x))}get visibles(){return R(g(this,s,P).call(this),this.search,this.category)}get categorias(){return F(g(this,s,P).call(this))}get total(){return this.visibles.length}render(){let t=g(this,s,P).call(this),a=R(t,this.search,this.category),e=F(t),u=a.length===0;return f`
        <div class="base" part="base">
          <div class="toolbar" part="toolbar">
            <iswc-input
              class="buscador"
              part="search"
              type="search"
              label=${this.t("buscarProducto")}
              placeholder=${this.t("filtroProductos")}
              .value=${this.search}
            ></iswc-input>
            <div class="categorias" part="categories" role="group" aria-label=${this.t("categorias")}>
              ${q(["",...e],o=>o,o=>g(this,s,J).call(this,o))}
            </div>
          </div>
          <div class="grid" part="grid" role="list">
            ${q(a,o=>o.id,o=>g(this,s,B).call(this,o))}
          </div>
          <div class="vacio" part="empty" ?hidden=${!u}>
            <slot name="empty">${this.emptyText||this.t("sinCoincidencias")}</slot>
          </div>
        </div>`}actualizado(){this.estado("empty",this.visibles.length===0),this.estado("filtered",this.search.trim()!==""||this.category.trim()!=="")}}i=M(A),z=new WeakMap,C=new WeakMap,S=new WeakMap,E=new WeakMap,T=new WeakMap,L=new WeakMap,s=new WeakSet,P=function(){let t=Array.isArray(this.productos)?this.productos:[],a=[];for(let e of t){if(!e||typeof e!="object")continue;let u=String(e.nombre??"").trim();if(!u)continue;let o=Number(e.precio);a.push({id:String(e.id??u),nombre:u,categoria:String(e.categoria??"").trim(),precio:Number.isFinite(o)?o:0,disponible:e.disponible!==!1,descripcion:e.descripcion?String(e.descripcion):void 0,imagen:e.imagen?String(e.imagen):void 0,moneda:e.moneda?String(e.moneda):void 0})}return a},B=function(t){let a=D(t.precio,t.moneda??this.currency,this.locale,this.decimals);return f`
        <article class=${`item ${t.disponible?"":"agotado"}`} part="item" role="listitem" data-id=${t.id}>
          ${t.imagen?f`<img class="item-media" part="item-media" src=${t.imagen} alt="" loading="lazy">`:null}
          <div class="item-body">
            <h3 class="item-name" part="item-name">${t.nombre}</h3>
            ${t.descripcion?f`<p class="item-description" part="item-description">${t.descripcion}</p>`:null}
            <div class="item-foot">
              <span class="item-price" part="item-price">${a}</span>
              ${t.disponible?null:f`<span class="item-badge" part="item-badge">${this.t("agotado")}</span>`}
            </div>
            <button
              class="item-action"
              part="item-action"
              type="button"
              ?disabled=${!t.disponible}
              aria-label=${this.t("elegirProducto",t.nombre)}
              @click=${_(this,w)}
            >${this.t("elegir")}</button>
          </div>
        </article>`},J=function(t){let a=t===""?this.t("todasLasCategorias"):t;return f`
        <button
          class="categoria"
          part="category"
          type="button"
          data-categoria=${t}
          aria-pressed=${String(this.category===t)}
          @click=${_(this,y)}
        >${a}</button>`},x=new WeakMap,y=new WeakMap,w=new WeakMap,j=function(){this.emit("iswc-catalog-filter",{search:this.search,category:this.category,count:this.visibles.length})},p(i,4,"productos",k,r,z),p(i,4,"search",m,r,C),p(i,4,"category",h,r,S),p(i,4,"currency",d,r,E),p(i,4,"decimals",v,r,T),p(i,4,"emptyText",l,r,L),N(i,r),$(r,"tag","iswc-catalog-grid"),$(r,"css",U),$(r,"shadowInit",{mode:"open",delegatesFocus:!0}),Q(r)})();
