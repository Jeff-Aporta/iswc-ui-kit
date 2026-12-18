import{d as D}from"../../../../_chunks/chunk-SCENMNJ5.mjs";import{g as dt}from"../../../../_chunks/chunk-V23C5G4S.mjs";import{a as mt,b as ut,c as p,d as g,e as T,f as Q,g as y,h as V,i}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as At}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as Pt,prop as M,watch as q}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as _t}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/localize.min.mjs";import{html as F,repetir as $t}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/plantilla.min.mjs";var x="equal",b="amount",pt=[x,b],Z=2,I=20;function _(m){let a=Number(m);return Number.isFinite(a)?a:0}function v(m){let a=Number(m);if(!Number.isFinite(a))return Z;let o=Math.trunc(a);return o<1?1:Math.min(I,o)}function B(m,a,o){let c=Math.max(0,Math.min(6,Math.trunc(_(o)))),d=v(a),h=10**c,P=Math.round(_(m)*h),l=Math.floor(P/d),w=P-l*d,R=[];for(let $=0;$<d;$++)R.push((l+($<w?1:0))/h);return R}function k(m){let a=String(m??"").split(","),o=[];for(let c of a){let d=c.trim();if(!d)continue;let h=Number(d);o.push(Number.isFinite(h)?h:0)}return o}function C(m){return m.map(a=>String(_(a))).join(",")}function N(m,a){let o=v(a),c=[];for(let d=0;d<o;d++)c.push(_(m[d]));return c}function tt(m,a){let o=0;for(let c of m)o+=_(c);return D(o,a)}function et(m,a,o){let c=tt(m,o),d=D(_(a)-c,o);return{asignado:c,pendiente:d}}function lt(m,a,o){let c=m.map(l=>_(l)),{pendiente:d}=et(c,a,o);if(d<=0)return c;let h=c.map((l,w)=>l<=0?w:-1).filter(l=>l>=0);h.length||(h=c.map((l,w)=>w));let P=B(d,h.length,o);for(let l=0;l<h.length;l++){let w=h[l];c[w]=D(c[w]+P[l],o)}return c}function ht(m){let a=String(m??"").split(","),o=[];for(let c of a)o.push(c.trim());return o}var bt='@charset "UTF-8";:host{--_borde: var(--iswc-border);--_borde-suave: var(--iswc-border-soft);--_fondo: var(--iswc-bg-elev);--_texto: var(--iswc-text);--_texto-suave: var(--iswc-text-soft);--_texto-tenue: var(--iswc-text-dim);--_acento: var(--iswc-accent);--_aviso: var(--iswc-color-warning, var(--iswc-color-danger));display:block;color:var(--_texto);font-family:var(--iswc-sans, inherit)}.base{display:grid;gap:var(--iswc-space-m);padding:var(--iswc-space-m);border:.0625em solid var(--_borde-suave);border-radius:var(--iswc-radius);background:var(--_fondo);box-sizing:border-box}.cabecera{display:flex;flex-wrap:wrap;align-items:end;gap:var(--iswc-space-m)}.total{display:flex;flex-direction:column;gap:var(--iswc-space-2xs)}.total-etiqueta{color:var(--_texto-suave);font-size:.8125em;font-weight:600}.total-valor{font-size:1.25em;font-weight:600;font-variant-numeric:tabular-nums}.modos{display:inline-flex;gap:.25em;padding:.15em;border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg-hover, var(--iswc-bg));inline-size:fit-content}.modo{background:transparent;color:inherit;font:inherit;padding:.3em .75em;border-radius:calc(var(--iswc-radius-sm) * .75);font-size:.875em;font-family:inherit;color:var(--_texto-suave);cursor:pointer}.modo[aria-checked=true]{background:var(--iswc-control-bg);color:var(--iswc-control-text);box-shadow:var(--iswc-shadow)}.modo:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}.personas{display:inline-flex;align-items:center;gap:var(--iswc-space-xs);font-size:.875em;color:var(--_texto-suave)}.personas-campo{inline-size:4.5em;padding:.25em .5em;border:.0625em solid var(--_borde);border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--iswc-control-text);font:inherit;font-variant-numeric:tabular-nums}.personas-campo:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}.reparto{display:grid;gap:var(--iswc-space-xs);margin:0;padding:0;list-style:none}.parte{display:flex;align-items:center;justify-content:space-between;gap:var(--iswc-space-m);padding:var(--iswc-space-xs) var(--iswc-space-s);border:.0625em solid var(--_borde-suave);border-radius:var(--iswc-radius-sm);background:var(--iswc-bg)}.parte-nombre{min-inline-size:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.9375em}.parte-campo{inline-size:12em;max-inline-size:50%}.parte-monto{font-size:.9375em;font-variant-numeric:tabular-nums;font-weight:600}.resumen{display:flex;flex-wrap:wrap;gap:var(--iswc-space-m);font-size:.8125em;color:var(--_texto-tenue);font-variant-numeric:tabular-nums}.resumen-pendiente{color:var(--_aviso)}.completar{background:transparent;color:inherit;font:inherit;justify-self:start;padding:.4em .9em;border:.0625em solid var(--_acento);border-radius:var(--iswc-radius-sm);font-size:.875em;font-family:inherit;color:var(--_acento);cursor:pointer}.completar:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}';(()=>{var c,d,h,P,l,w,R,$,st,rt,nt,it,at,n,j,W,X,H,Y,G,J,K,E,e,vt,S,U,ot,ft,gt,L,yt,A,wt,xt,Mt,z;_t("es",{total:"Total",modo:"Modo de reparto",modoIgual:"Partes iguales",modoMonto:"Por monto",personas:"Personas",reparto:"Reparto de la cuenta",asignado:"Asignado",pendiente:"Pendiente",completar:"Completar el reparto",personaPorDefecto:ct=>`Persona ${ct}`});let m="@der/navegador",a={plural:"repartos",singular:"reparto",schema:{columns:{id:{type:"string",pk:!0,length:40},modo:{type:"string",length:20},personas:{type:"number",length:6},montos:{type:"string",length:200}}}};class o extends(at=Pt,it=[M({type:"num"})],nt=[M({enum:pt})],rt=[M({type:"num"})],st=[M()],$=[M({reflect:!1})],R=[M()],w=[M({type:"num"})],l=[M({vacio:!0})],P=[q("mode")],h=[q("people")],d=[q("total")],c=[q("names")],at){constructor(){super(...arguments);p(n,5,this);y(this,e);y(this,j,p(n,8,this,0)),p(n,11,this);y(this,W,p(n,12,this,x)),p(n,15,this);y(this,X,p(n,16,this,Z)),p(n,19,this);y(this,H,p(n,20,this,"")),p(n,23,this);y(this,Y,p(n,24,this,"")),p(n,27,this);y(this,G,p(n,28,this,"USD")),p(n,31,this);y(this,J,p(n,32,this,2)),p(n,35,this);y(this,K,p(n,36,this,"iswc-split-bill")),p(n,39,this);y(this,E,null);y(this,L,()=>{this.completar()})}onConnected(){i(this,e,wt).call(this)}onDisconnected(){V(this,E,null)}actualizado(){i(this,e,yt).call(this),this.estado("equal",this.mode===x),this.estado("amount",this.mode===b),this.estado("pending",this.pendiente>0),this.estado("zero",this.total<=0)}get reparto(){let t=v(this.people),r=ht(this.names),s=i(this,e,S).call(this),u=[];for(let f=0;f<t;f++)u.push({nombre:r[f]||this.t("personaPorDefecto",f+1),monto:s[f]??0});return u}get asignado(){return this.mode===x?D(this.total,this.decimals):tt(i(this,e,S).call(this),this.decimals)}get pendiente(){return this.mode===x?0:et(i(this,e,S).call(this),this.total,this.decimals).pendiente}get resumen(){return{mode:this.mode,total:this.total,personas:v(this.people),reparto:this.reparto,asignado:this.asignado,pendiente:this.pendiente,currency:this.currency,decimals:this.decimals}}get setAmount(){return this.setAmount.bind(this)}get setMonto(){return this.setAmount.bind(this)}setAmount(t,r){if(this.mode!==b)return;let s=v(this.people),u=N(k(this.montos),s),f=Math.trunc(Number(t));if(f<0||f>=s)return;let O=Number.isFinite(Number(r))?Number(r):0;u[f]!==O&&(u[f]=O,this.montos=C(u),i(this,e,z).call(this),i(this,e,A).call(this))}completar(){if(this.mode!==b)return;let t=v(this.people),r=lt(N(k(this.montos),t),this.total,this.decimals),s=C(r);s!==this.montos&&(this.montos=s,i(this,e,z).call(this),i(this,e,A).call(this))}render(){let t=this.reparto,r=this.mode===b;return F`
        <div class="base" part="base">
          <div class="cabecera" part="cabecera">
            <span class="total" part="total">
              <span class="total-etiqueta">${this.t("total")}</span>
              <span class="total-valor" part="total-valor">${i(this,e,U).call(this,this.total)}</span>
            </span>

            <div class="modos" part="modos" role="radiogroup" aria-label=${this.t("modo")}>
              <button
                class="modo"
                part="modo"
                type="button"
                role="radio"
                aria-checked=${String(this.mode===x)}
                data-modo=${x}
                @click=${()=>i(this,e,ot).call(this,x)}
              >${this.t("modoIgual")}</button>
              <button
                class="modo"
                part="modo"
                type="button"
                role="radio"
                aria-checked=${String(this.mode===b)}
                data-modo=${b}
                @click=${()=>i(this,e,ot).call(this,b)}
              >${this.t("modoMonto")}</button>
            </div>

            <label class="personas" part="personas">
              <span class="personas-etiqueta">${this.t("personas")}</span>
              <input
                class="personas-campo"
                part="personas-campo"
                type="number"
                min="1"
                max=${String(I)}
                .value=${String(v(this.people))}
                @change=${s=>i(this,e,ft).call(this,s)}
              >
            </label>
          </div>

          <ul class="reparto" part="reparto" aria-label=${this.t("reparto")}>
            ${$t(t,(s,u)=>u,(s,u)=>i(this,e,vt).call(this,s,u))}
          </ul>

          <div class="resumen" part="resumen" role="status" aria-live="polite">
            <span class="resumen-asignado" part="resumen-asignado">${this.t("asignado")}: ${i(this,e,U).call(this,this.asignado)}</span>
            <span class="resumen-pendiente" part="resumen-pendiente" ?hidden=${this.pendiente<=0}>
              ${this.t("pendiente")}: ${i(this,e,U).call(this,this.pendiente)}
            </span>
          </div>

          ${r&&this.pendiente>0?F`<button class="completar" part="completar" type="button" @click=${Q(this,L)}>${this.t("completar")}</button>`:""}
        </div>`}onChangeMode(){if(this.mode===b){let t=v(this.people),r=N(k(this.montos),t),s=C(r);s!==this.montos&&(this.montos=s)}i(this,e,z).call(this),i(this,e,A).call(this)}onChangePeople(){let t=v(this.people);if(t!==this.people&&(this.people=t),this.mode===b){let r=N(k(this.montos),t),s=C(r);s!==this.montos&&(this.montos=s)}i(this,e,z).call(this),i(this,e,A).call(this)}onChangeTotal(){i(this,e,z).call(this),i(this,e,A).call(this)}onChangeNames(){i(this,e,A).call(this)}}n=mt(at),j=new WeakMap,W=new WeakMap,X=new WeakMap,H=new WeakMap,Y=new WeakMap,G=new WeakMap,J=new WeakMap,K=new WeakMap,E=new WeakMap,e=new WeakSet,vt=function(t,r){let s=this.mode===b;return F`
        <li class="parte" part="parte">
          <span class="parte-nombre" part="parte-nombre">${t.nombre}</span>
          ${s?F`<iswc-money-input
                class="parte-campo"
                part="parte-campo"
                label=${t.nombre}
                currency=${this.currency}
                decimals=${String(this.decimals)}
                @iswc-money-change=${u=>i(this,e,gt).call(this,r,u)}
              ></iswc-money-input>`:F`<span class="parte-monto" part="parte-monto">${i(this,e,U).call(this,t.monto)}</span>`}
        </li>`},S=function(){let t=v(this.people);return this.mode===x?B(this.total,t,this.decimals):N(k(this.montos),t)},U=function(t){return dt(t,this.currency,this.locale,this.decimals)},ot=function(t){t!==this.mode&&(this.mode=t)},ft=function(t){let r=t.target;this.people=v(r?.value??this.people)},gt=function(t,r){let s=r.detail;this.setAmount(t,Number(s?.value??0))},L=new WeakMap,yt=function(){if(this.mode!==b)return;let t=this.shadowRoot?.querySelectorAll("iswc-money-input")??[],r=i(this,e,S).call(this),s=0;for(let u of t){let f=r[s]??0,O=u.value;typeof O=="number"&&O!==f&&(u.value=f),s++}},A=function(){this.emit("iswc-split-bill-change",this.resumen)},wt=async function(){let t=await i(this,e,Mt).call(this);if(V(this,E,t),t){let s=(await t.listar(a.plural)).find(u=>String(u.id??"")==="estado");s&&i(this,e,xt).call(this,s)}this.solicitarRender(),i(this,e,A).call(this)},xt=function(t){let r=String(t.modo??"");!this.hasAttribute("mode")&&(r===x||r===b)&&(this.mode=r);let s=Number(t.personas??0);!this.hasAttribute("people")&&Number.isFinite(s)&&s>0&&(this.people=v(s));let u=String(t.montos??"");!this.hasAttribute("montos")&&u&&(this.montos=u)},Mt=async function(){if(!this.base)return null;try{let t=await import(m);if(typeof t.crearMotorNavegador!="function")return null;let r=t.crearMotorNavegador({base:this.base,entidades:[a]});return await r.abrir(),r}catch{return null}},z=async function(){let t=Q(this,E);if(!t)return;let r={id:"estado",modo:this.mode,personas:v(this.people),montos:this.montos};try{await t.actualizar(a.plural,"estado",r)||await t.insertar(a.plural,r)}catch{}},g(n,4,"total",it,o,j),g(n,4,"mode",nt,o,W),g(n,4,"people",rt,o,X),g(n,4,"names",st,o,H),g(n,4,"montos",$,o,Y),g(n,4,"currency",R,o,G),g(n,4,"decimals",w,o,J),g(n,4,"base",l,o,K),g(n,1,"onChangeMode",P,o),g(n,1,"onChangePeople",h,o),g(n,1,"onChangeTotal",d,o),g(n,1,"onChangeNames",c,o),ut(n,o),T(o,"tag","iswc-split-bill"),T(o,"css",bt),T(o,"shadowInit",{mode:"open",delegatesFocus:!0}),T(o,"deps",["iswc-money-input"]),At(o)})();
