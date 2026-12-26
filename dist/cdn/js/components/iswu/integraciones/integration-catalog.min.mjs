import"../../../../_chunks/chunk-5U2YTNUE.mjs";import{a as W}from"../../../../_chunks/chunk-LG2NRZWY.mjs";import{a as Y,b as J,c as u,d as h,e as A,f as g,g as f,h as v,i as n}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as vt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as wt,prop as E,watch as F}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as bt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/localize.min.mjs";import{html as S,repetir as nt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/plantilla.min.mjs";var Z={id:"",proveedor:"",pais:"",categoria:"",estado:"pendiente",descripcion:"",version:"",documentacion:"",secretRef:""},pt={CO:"Colombia",MX:"M\xE9xico",US:"Estados Unidos",PE:"Per\xFA",AR:"Argentina",CL:"Chile",EC:"Ecuador",UY:"Uruguay",BR:"Brasil",ES:"Espa\xF1a"},ut={delivery:"Delivery",pagos:"Pagos",facturacion:"Facturaci\xF3n",contabilidad:"Contabilidad",marketing:"Marketing",inventario:"Inventario"},ft={activa:"Activa",pendiente:"Pendiente",error:"Con error"};function l(t){return t==null?"":String(t).trim()}function j(t){return t?{id:l(t.id),proveedor:l(t.proveedor),pais:l(t.pais).toUpperCase(),categoria:l(t.categoria).toLowerCase(),estado:l(t.estado).toLowerCase()||Z.estado,descripcion:l(t.descripcion),version:l(t.version),documentacion:l(t.documentacion),secretRef:l(t.secretRef)}:{...Z}}function tt(t){if(!Array.isArray(t))return[];let e=[];for(let a of t){let c=j(a);c.id&&e.push(c)}return e}function it(t){let e=[];for(let a of t)a.pais&&(e.includes(a.pais)||e.push(a.pais));return e}function et(t){let e=[];for(let a of t)a.categoria&&(e.includes(a.categoria)||e.push(a.categoria));return e}function rt(t){let e=[];for(let a of t)a.estado&&(e.includes(a.estado)||e.push(a.estado));return e}function L(t){return!t.pais&&!t.categoria&&!t.estado}function ot(t,e){let a=l(e?.pais),c=l(e?.categoria),I=l(e?.estado);return t.filter(w=>!(a&&w.pais!==a||c&&w.categoria!==c||I&&w.estado!==I))}function k(t){let e=l(t).toUpperCase();return e?pt[e]??e:""}function M(t){let e=l(t).toLowerCase();return e?ut[e]??e.charAt(0).toUpperCase()+e.slice(1):""}function _(t){let e=l(t).toLowerCase();return e?ft[e]??e.charAt(0).toUpperCase()+e.slice(1):""}var ht={id:{type:"string",pk:!0,length:40},proveedor:{type:"string",length:60},pais:{type:"string",length:8},categoria:{type:"string",length:40},estado:{type:"string",length:20},descripcion:{type:"string",length:200},version:{type:"string",length:20},documentacion:{type:"string",length:200},secret_ref:{type:"string",length:80}},mt=[{plural:"integraciones",singular:"integracion",schema:{columns:{...ht}}}];async function at(t){if(!t)return[];try{return(await(await W(t,mt)).listar("integraciones")).map(c=>j({id:String(c.id??""),proveedor:String(c.proveedor??""),pais:String(c.pais??""),categoria:String(c.categoria??""),estado:String(c.estado??""),descripcion:String(c.descripcion??""),version:String(c.version??""),documentacion:String(c.documentacion??""),secretRef:String(c.secret_ref??"")}))}catch{return[]}}var st=":host{--iswc-integration-catalog-bg: var(--iswc-bg);--iswc-integration-catalog-surface: var(--iswc-bg-elev);--iswc-integration-catalog-border: var(--iswc-control-border);--iswc-integration-catalog-control-bg: var(--iswc-control-bg);--iswc-integration-catalog-control-text: var(--iswc-control-text);--iswc-integration-catalog-radius: var(--iswc-radius-sm);--iswc-integration-catalog-accent: var(--iswc-focus, var(--iswc-accent));display:block;inline-size:100%;box-sizing:border-box;font-family:var(--iswc-sans, inherit);color:var(--iswc-integration-catalog-text, var(--iswc-text))}.base{display:flex;flex-direction:column;gap:.75em}.cabecera{display:flex;flex-wrap:wrap;align-items:baseline;gap:.5em}.titulo{margin:0;font-size:1em;font-weight:600}.conteo{font-size:.8125em;color:var(--iswc-integration-catalog-muted, var(--iswc-text-soft))}.filtros{display:flex;flex-wrap:wrap;align-items:flex-end;gap:.75em}.filtro{display:flex;flex-direction:column;gap:.25em;min-inline-size:8em}.filtro-etiqueta{font-size:.8125em;font-weight:500;color:var(--iswc-integration-catalog-muted, var(--iswc-text-soft))}.filtro-control{box-sizing:border-box;inline-size:100%;min-block-size:var(--iswc-control-height);padding:0 .5em;font:inherit;color:var(--iswc-integration-catalog-control-text);background:var(--iswc-integration-catalog-control-bg);border:.0625em solid var(--iswc-integration-catalog-border);border-radius:var(--iswc-integration-catalog-radius)}.filtro-control:focus-visible,.limpiar:focus-visible,.tarjeta:focus-visible{outline:.125em solid var(--iswc-integration-catalog-accent);outline-offset:.0625em}.limpiar{font:inherit;min-block-size:var(--iswc-control-height);padding:0 .75em;color:var(--iswc-integration-catalog-text, var(--iswc-text));background:transparent;border:.0625em solid var(--iswc-integration-catalog-border);border-radius:var(--iswc-integration-catalog-radius);cursor:pointer}.limpiar:disabled{opacity:.55;pointer-events:none}.lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(16em,1fr));gap:.75em;margin:0;padding:0;list-style:none}.ficha{min-inline-size:0}.tarjeta{cursor:pointer;block-size:100%}.proveedor{font-weight:600}.estado{font-size:.75em;font-weight:600;padding:.15em .5em;border:.0625em solid var(--iswc-integration-catalog-border);border-radius:var(--iswc-integration-catalog-radius);color:var(--iswc-integration-catalog-muted, var(--iswc-text-soft));white-space:nowrap}.estado[data-estado=activa]{color:color-mix(in oklab,var(--iswc-color-success-strong) 45%,var(--iswc-surface-text, var(--iswc-text)));border-color:var(--iswc-color-success)}.estado[data-estado=pendiente]{color:color-mix(in oklab,var(--iswc-color-info-strong) 45%,var(--iswc-surface-text, var(--iswc-text)));border-color:var(--iswc-color-info)}.estado[data-estado=error]{color:color-mix(in oklab,var(--iswc-color-danger-strong) 45%,var(--iswc-surface-text, var(--iswc-text)));border-color:var(--iswc-color-danger)}.descripcion{margin:0;font-size:.875em;color:var(--iswc-integration-catalog-muted, var(--iswc-text-soft))}.datos{display:grid;grid-template-columns:auto 1fr;gap:.25em .75em;margin:.5em 0 0;font-size:.8125em}.dato{display:contents}.dato-etiqueta{color:var(--iswc-integration-catalog-muted, var(--iswc-text-soft))}.dato-valor{margin:0;overflow-wrap:anywhere}.vacio{margin:0;font-size:.875em;color:var(--iswc-integration-catalog-muted, var(--iswc-text-soft))}";(()=>{var e,a,c,I,w,B,H,K,Q,X,o,q,T,N,U,V,p,m,$,b,r,D,ct,y,lt,P,dt,gt,G;bt("es",{catalogoTitle:"Cat\xE1logo de integraciones",pais:"Pa\xEDs",categoria:"Categor\xEDa",estado:"Estado",todos:"Todos",limpiarFiltros:"Quitar los filtros",sinIntegraciones:"No hay integraciones",sinResultado:"Ninguna integraci\xF3n pasa el filtro",sinPais:"Sin pa\xEDs",sinCategoria:"Sin categor\xEDa",sinVersion:"Sin versi\xF3n",resumen:(C,z)=>`${C} de ${z} integraciones`,abrirIntegracion:(C,z)=>`Abrir la ficha de ${C} (${z})`,version:"Versi\xF3n",documentacion:"Documentaci\xF3n"});class t extends(X=wt,Q=[E({vacio:!0})],K=[E({type:"json",reflect:!1})],H=[E()],B=[E()],w=[E({attr:"estado"})],I=[F("integraciones")],c=[F("pais")],a=[F("categoria")],e=[F("estadoIntegracion")],X){constructor(){super(...arguments);u(o,5,this);f(this,r);f(this,q,u(o,8,this,"iswc-integraciones")),u(o,11,this);f(this,T,u(o,12,this,[])),u(o,15,this);f(this,N,u(o,16,this,"")),u(o,19,this);f(this,U,u(o,20,this,"")),u(o,23,this);f(this,V,u(o,24,this,"")),u(o,27,this);f(this,p,[]);f(this,m,"");f(this,$,!1);f(this,b,!1)}onConnected(){v(this,b,!0),this.estado("loading",!0),n(this,r,gt).call(this)}actualizado(){this.estado("loading",g(this,b)),this.estado("empty",this.integracionesVisibles.length===0),this.estado("filtered",!L(this.filtros))}onIntegracionesChanged(){g(this,$)||n(this,r,G).call(this)}onPaisChanged(){this.solicitarRender(),n(this,r,y).call(this)}onCategoriaChanged(){this.solicitarRender(),n(this,r,y).call(this)}onEstadoChanged(){this.solicitarRender(),n(this,r,y).call(this)}get integracionesVisibles(){return ot(g(this,p),this.filtros)}get total(){return g(this,p).length}get filtros(){return{pais:this.pais.trim(),categoria:this.categoria.trim(),estado:this.estadoIntegracion.trim()}}get seleccion(){return g(this,m)?g(this,p).find(i=>i.id===g(this,m))??null:null}limpiarFiltros(){this.pais="",this.categoria="",this.estadoIntegracion="",this.solicitarRender(),n(this,r,y).call(this)}seleccionar(i){let s=g(this,p).find(d=>d.id===i);s&&(v(this,m,i),this.solicitarRender(),this.emit("iswc-integration-select",{integracion:s}))}render(){let i=this.integracionesVisibles,s=!L(this.filtros);return S`
        <div class="base" part="base">
          <header class="cabecera" part="cabecera">
            <h3 class="titulo" part="titulo">${this.t("catalogoTitle")}</h3>
            <span class="conteo" part="conteo" aria-live="polite">${this.t("resumen",i.length,this.total)}</span>
            <slot name="cabecera"></slot>
          </header>
          <div class="filtros" part="filtros">
            ${n(this,r,D).call(this,"pais",this.t("pais"),it(g(this,p)),k)}
            ${n(this,r,D).call(this,"categoria",this.t("categoria"),et(g(this,p)),M)}
            ${n(this,r,D).call(this,"estado",this.t("estado"),rt(g(this,p)),_)}
            <button
              class="limpiar"
              part="limpiar"
              type="button"
              ?disabled=${!s}
              @click=${()=>this.limpiarFiltros()}
            >${this.t("limpiarFiltros")}</button>
          </div>
          <ul class="lista" part="lista">
            ${nt(i,(d,R)=>d.id||`i${R}`,d=>n(this,r,lt).call(this,d))}
          </ul>
          <p class="vacio" part="vacio" ?hidden=${i.length>0}>
            ${s?this.t("sinResultado"):this.t("sinIntegraciones")}
            <slot name="vacio"></slot>
          </p>
        </div>`}}o=Y(X),q=new WeakMap,T=new WeakMap,N=new WeakMap,U=new WeakMap,V=new WeakMap,p=new WeakMap,m=new WeakMap,$=new WeakMap,b=new WeakMap,r=new WeakSet,D=function(i,s,d,R){let O=this.filtros[i];return S`
        <label class="filtro" part="filtro">
          <span class="filtro-etiqueta" part="filtro-etiqueta">${s}</span>
          <select
            class="filtro-control"
            part="filtro-control"
            id=${`filtro-${i}`}
            .value=${O}
            @change=${x=>n(this,r,ct).call(this,i,x.target.value)}
          >
            <option value="">${this.t("todos")}</option>
            ${nt(d,x=>x,x=>S`<option value=${x}>${R(x)}</option>`)}
          </select>
        </label>`},ct=function(i,s){i==="pais"?this.pais=s:i==="categoria"?this.categoria=s:this.estadoIntegracion=s,this.solicitarRender(),n(this,r,y).call(this)},y=function(){this.emit("iswc-integration-filter",{...this.filtros})},lt=function(i){let s=i.estado,d=i.pais,R=g(this,m)===i.id;return S`
        <li class="ficha" part="ficha" data-id=${i.id} data-estado=${s}>
          <iswc-card
            class="tarjeta"
            part="tarjeta"
            variant="outlined"
            role="button"
            tabindex="0"
            aria-pressed=${R?"true":"false"}
            aria-label=${this.t("abrirIntegracion",i.proveedor||i.id,k(d)||this.t("sinPais"))}
            @click=${()=>this.seleccionar(i.id)}
            @keydown=${O=>n(this,r,dt).call(this,O,i.id)}
          >
            <span slot="header" class="proveedor" part="proveedor">${i.proveedor||i.id}</span>
            <span slot="header-actions" class="estado" part="estado" data-estado=${s}>${_(s)}</span>
            <p class="descripcion" part="descripcion">${i.descripcion}</p>
            <dl class="datos" part="datos">
              ${n(this,r,P).call(this,this.t("pais"),k(d)||this.t("sinPais"))}
              ${n(this,r,P).call(this,this.t("categoria"),M(i.categoria)||this.t("sinCategoria"))}
              ${n(this,r,P).call(this,this.t("version"),i.version||this.t("sinVersion"))}
              ${i.documentacion?n(this,r,P).call(this,this.t("documentacion"),i.documentacion):""}
            </dl>
          </iswc-card>
        </li>`},P=function(i,s){return S`
        <div class="dato" part="dato">
          <dt class="dato-etiqueta" part="dato-etiqueta">${i}</dt>
          <dd class="dato-valor" part="dato-valor">${s}</dd>
        </div>`},dt=function(i,s){let d=i;d.key!=="Enter"&&d.key!==" "||(d.preventDefault(),this.seleccionar(s))},gt=async function(){let i=this.base?await at(this.base):[];i.length?(v(this,p,i),v(this,$,!0)):n(this,r,G).call(this),v(this,b,!1),this.solicitarRender(),this.emit("iswc-integration-load",{total:this.total})},G=function(){v(this,p,tt(this.integraciones)),this.solicitarRender()},h(o,4,"base",Q,t,q),h(o,4,"integraciones",K,t,T),h(o,4,"pais",H,t,N),h(o,4,"categoria",B,t,U),h(o,4,"estadoIntegracion",w,t,V),h(o,1,"onIntegracionesChanged",I,t),h(o,1,"onPaisChanged",c,t),h(o,1,"onCategoriaChanged",a,t),h(o,1,"onEstadoChanged",e,t),J(o,t),A(t,"tag","iswc-integration-catalog"),A(t,"css",st),A(t,"shadowInit",{mode:"open",delegatesFocus:!0}),vt(t)})();
