import{d as N}from"../../../../_chunks/chunk-WD4GIVF4.mjs";import{f as lt}from"../../../../_chunks/chunk-QXFSKTIB.mjs";import{a as mt,b as pt,c as d,d as g,e as C,f as V,g as w,h as W,i as n}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as Pt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as Rt,prop as M,watch as U}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as _t}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/localize.min.mjs";import{html as T,repetir as $t}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/plantilla.min.mjs";var y="equal",b="amount",dt=[y,b],Y=2,Z=20;function _(m){let i=Number(m);return Number.isFinite(i)?i:0}function v(m){let i=Number(m);if(!Number.isFinite(i))return Y;let o=Math.trunc(i);return o<1?1:Math.min(Z,o)}function B(m,i,o){let c=Math.max(0,Math.min(6,Math.trunc(_(o)))),l=v(i),h=10**c,R=Math.round(_(m)*h),u=Math.floor(R/l),x=R-u*l,D=[];for(let $=0;$<l;$++)D.push((u+($<x?1:0))/h);return D}function O(m){let i=String(m??"").split(","),o=[];for(let c of i){let l=c.trim();if(!l)continue;let h=Number(l);o.push(Number.isFinite(h)?h:0)}return o}function S(m){return m.map(i=>String(_(i))).join(",")}function E(m,i){let o=v(i),c=[];for(let l=0;l<o;l++)c.push(_(m[l]));return c}function tt(m,i){let o=0;for(let c of m)o+=_(c);return N(o,i)}function et(m,i,o){let c=tt(m,o),l=N(_(i)-c,o);return{asignado:c,pendiente:l}}function ut(m,i,o){let c=m.map(u=>_(u)),{pendiente:l}=et(c,i,o);if(l<=0)return c;let h=c.map((u,x)=>u<=0?x:-1).filter(u=>u>=0);h.length||(h=c.map((u,x)=>x));let R=B(l,h.length,o);for(let u=0;u<h.length;u++){let x=h[u];c[x]=N(c[x]+R[u],o)}return c}function ht(m){let i=String(m??"").split(","),o=[];for(let c of i)o.push(c.trim());return o}var bt='@charset "UTF-8";:host{--_borde: var(--iswc-border);--_borde-suave: var(--iswc-border-soft);--_fondo: var(--iswc-bg-elev);--_texto: var(--iswc-text);--_texto-suave: var(--iswc-text-soft);--_texto-tenue: var(--iswc-text-dim);--_acento: var(--iswc-accent);--_aviso: var(--iswc-color-warning, var(--iswc-color-danger));display:block;color:var(--_texto);font-family:var(--iswc-sans, inherit)}.base{display:grid;gap:var(--iswc-space-m);padding:var(--iswc-space-m);border:.0625em solid var(--_borde-suave);border-radius:var(--iswc-radius);background:var(--_fondo);box-sizing:border-box}.cabecera{display:flex;flex-wrap:wrap;align-items:end;gap:var(--iswc-space-m)}.total{display:flex;flex-direction:column;gap:var(--iswc-space-2xs)}.total-etiqueta{color:var(--_texto-suave);font-size:.8125em;font-weight:600}.total-valor{font-size:1.25em;font-weight:600;font-variant-numeric:tabular-nums}.modos{display:inline-flex;gap:.25em;padding:.15em;border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg-hover, var(--iswc-bg));inline-size:fit-content}.modo{background:transparent;color:inherit;font:inherit;padding:.3em .75em;border-radius:calc(var(--iswc-radius-sm) * .75);font-size:.875em;font-family:inherit;color:var(--_texto-suave);cursor:pointer}.modo[aria-checked=true]{background:var(--iswc-control-bg);color:var(--iswc-control-text);box-shadow:0 .0625em .25em #0000002e}.modo:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}.personas{display:inline-flex;align-items:center;gap:var(--iswc-space-xs);font-size:.875em;color:var(--_texto-suave)}.personas-campo{inline-size:4.5em;padding:.25em .5em;border:.0625em solid var(--_borde);border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--iswc-control-text);font:inherit;font-variant-numeric:tabular-nums}.personas-campo:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}.reparto{display:grid;gap:var(--iswc-space-xs);margin:0;padding:0;list-style:none}.parte{display:flex;align-items:center;justify-content:space-between;gap:var(--iswc-space-m);padding:var(--iswc-space-xs) var(--iswc-space-s);border:.0625em solid var(--_borde-suave);border-radius:var(--iswc-radius-sm);background:var(--iswc-bg)}.parte-nombre{min-inline-size:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.9375em}.parte-campo{inline-size:12em;max-inline-size:50%}.parte-monto{font-size:.9375em;font-variant-numeric:tabular-nums;font-weight:600}.resumen{display:flex;flex-wrap:wrap;gap:var(--iswc-space-m);font-size:.8125em;color:var(--_texto-tenue);font-variant-numeric:tabular-nums}.resumen-pendiente{color:var(--_aviso)}.completar{background:transparent;color:inherit;font:inherit;justify-self:start;padding:.4em .9em;border:.0625em solid var(--_acento);border-radius:var(--iswc-radius-sm);font-size:.875em;font-family:inherit;color:var(--_acento);cursor:pointer}.completar:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}';(()=>{var c,l,h,R,u,x,D,$,rt,st,at,nt,it,a,L,G,X,H,I,J,K,Q,k,e,vt,F,j,ot,ft,gt,q,wt,P,xt,yt,Mt,z;_t("es",{total:"Total",modo:"Modo de reparto",modoIgual:"Partes iguales",modoMonto:"Por monto",personas:"Personas",reparto:"Reparto de la cuenta",asignado:"Asignado",pendiente:"Pendiente",completar:"Completar el reparto",personaPorDefecto:ct=>`Persona ${ct}`});let m="@der/navegador",i={plural:"repartos",singular:"reparto",schema:{columns:{id:{type:"string",pk:!0,length:40},modo:{type:"string",length:20},personas:{type:"number",length:6},montos:{type:"string",length:200}}}};class o extends(it=Rt,nt=[M({type:"num"})],at=[M({enum:dt})],st=[M({type:"num"})],rt=[M()],$=[M({reflect:!1})],D=[M()],x=[M({type:"num"})],u=[M({vacio:!0})],R=[U("mode")],h=[U("people")],l=[U("total")],c=[U("names")],it){constructor(){super(...arguments);d(a,5,this);w(this,e);w(this,L,d(a,8,this,0)),d(a,11,this);w(this,G,d(a,12,this,y)),d(a,15,this);w(this,X,d(a,16,this,Y)),d(a,19,this);w(this,H,d(a,20,this,"")),d(a,23,this);w(this,I,d(a,24,this,"")),d(a,27,this);w(this,J,d(a,28,this,"USD")),d(a,31,this);w(this,K,d(a,32,this,2)),d(a,35,this);w(this,Q,d(a,36,this,"iswc-split-bill")),d(a,39,this);w(this,k,null);w(this,q,()=>{this.completar()})}onConnected(){n(this,e,xt).call(this)}onDisconnected(){W(this,k,null)}actualizado(){n(this,e,wt).call(this),this.estado("equal",this.mode===y),this.estado("amount",this.mode===b),this.estado("pending",this.pendiente>0),this.estado("zero",this.total<=0)}get reparto(){let t=v(this.people),s=ht(this.names),r=n(this,e,F).call(this),p=[];for(let f=0;f<t;f++)p.push({nombre:s[f]||this.t("personaPorDefecto",f+1),monto:r[f]??0});return p}get asignado(){return this.mode===y?N(this.total,this.decimals):tt(n(this,e,F).call(this),this.decimals)}get pendiente(){return this.mode===y?0:et(n(this,e,F).call(this),this.total,this.decimals).pendiente}get resumen(){return{mode:this.mode,total:this.total,personas:v(this.people),reparto:this.reparto,asignado:this.asignado,pendiente:this.pendiente,currency:this.currency,decimals:this.decimals}}setMonto(t,s){if(this.mode!==b)return;let r=v(this.people),p=E(O(this.montos),r),f=Math.trunc(Number(t));if(f<0||f>=r)return;let A=Number.isFinite(Number(s))?Number(s):0;p[f]!==A&&(p[f]=A,this.montos=S(p),n(this,e,z).call(this),n(this,e,P).call(this))}completar(){if(this.mode!==b)return;let t=v(this.people),s=ut(E(O(this.montos),t),this.total,this.decimals),r=S(s);r!==this.montos&&(this.montos=r,n(this,e,z).call(this),n(this,e,P).call(this))}render(){let t=this.reparto,s=this.mode===b;return T`
        <div class="base" part="base">
          <div class="cabecera" part="cabecera">
            <span class="total" part="total">
              <span class="total-etiqueta">${this.t("total")}</span>
              <span class="total-valor" part="total-valor">${n(this,e,j).call(this,this.total)}</span>
            </span>

            <div class="modos" part="modos" role="radiogroup" aria-label=${this.t("modo")}>
              <button
                class="modo"
                part="modo"
                type="button"
                role="radio"
                aria-checked=${String(this.mode===y)}
                data-modo=${y}
                @click=${()=>n(this,e,ot).call(this,y)}
              >${this.t("modoIgual")}</button>
              <button
                class="modo"
                part="modo"
                type="button"
                role="radio"
                aria-checked=${String(this.mode===b)}
                data-modo=${b}
                @click=${()=>n(this,e,ot).call(this,b)}
              >${this.t("modoMonto")}</button>
            </div>

            <label class="personas" part="personas">
              <span class="personas-etiqueta">${this.t("personas")}</span>
              <input
                class="personas-campo"
                part="personas-campo"
                type="number"
                min="1"
                max=${String(Z)}
                .value=${String(v(this.people))}
                @change=${r=>n(this,e,ft).call(this,r)}
              >
            </label>
          </div>

          <ul class="reparto" part="reparto" aria-label=${this.t("reparto")}>
            ${$t(t,(r,p)=>p,(r,p)=>n(this,e,vt).call(this,r,p))}
          </ul>

          <div class="resumen" part="resumen" role="status" aria-live="polite">
            <span class="resumen-asignado" part="resumen-asignado">${this.t("asignado")}: ${n(this,e,j).call(this,this.asignado)}</span>
            <span class="resumen-pendiente" part="resumen-pendiente" ?hidden=${this.pendiente<=0}>
              ${this.t("pendiente")}: ${n(this,e,j).call(this,this.pendiente)}
            </span>
          </div>

          ${s&&this.pendiente>0?T`<button class="completar" part="completar" type="button" @click=${V(this,q)}>${this.t("completar")}</button>`:""}
        </div>`}alCambiarModo(){if(this.mode===b){let t=v(this.people),s=E(O(this.montos),t),r=S(s);r!==this.montos&&(this.montos=r)}n(this,e,z).call(this),n(this,e,P).call(this)}alCambiarPersonas(){let t=v(this.people);if(t!==this.people&&(this.people=t),this.mode===b){let s=E(O(this.montos),t),r=S(s);r!==this.montos&&(this.montos=r)}n(this,e,z).call(this),n(this,e,P).call(this)}alCambiarTotal(){n(this,e,z).call(this),n(this,e,P).call(this)}alCambiarNombres(){n(this,e,P).call(this)}}a=mt(it),L=new WeakMap,G=new WeakMap,X=new WeakMap,H=new WeakMap,I=new WeakMap,J=new WeakMap,K=new WeakMap,Q=new WeakMap,k=new WeakMap,e=new WeakSet,vt=function(t,s){let r=this.mode===b;return T`
        <li class="parte" part="parte">
          <span class="parte-nombre" part="parte-nombre">${t.nombre}</span>
          ${r?T`<iswc-money-input
                class="parte-campo"
                part="parte-campo"
                label=${t.nombre}
                currency=${this.currency}
                decimals=${String(this.decimals)}
                @iswc-money-change=${p=>n(this,e,gt).call(this,s,p)}
              ></iswc-money-input>`:T`<span class="parte-monto" part="parte-monto">${n(this,e,j).call(this,t.monto)}</span>`}
        </li>`},F=function(){let t=v(this.people);return this.mode===y?B(this.total,t,this.decimals):E(O(this.montos),t)},j=function(t){return lt(t,this.currency,this.locale,this.decimals)},ot=function(t){t!==this.mode&&(this.mode=t)},ft=function(t){let s=t.target;this.people=v(s?.value??this.people)},gt=function(t,s){let r=s.detail;this.setMonto(t,Number(r?.value??0))},q=new WeakMap,wt=function(){if(this.mode!==b)return;let t=this.shadowRoot?.querySelectorAll("iswc-money-input")??[],s=n(this,e,F).call(this),r=0;for(let p of t){let f=s[r]??0,A=p.value;typeof A=="number"&&A!==f&&(p.value=f),r++}},P=function(){this.emit("iswc-split-bill-change",this.resumen)},xt=async function(){let t=await n(this,e,Mt).call(this);if(W(this,k,t),t){let r=(await t.listar(i.plural)).find(p=>String(p.id??"")==="estado");r&&n(this,e,yt).call(this,r)}this.solicitarRender(),n(this,e,P).call(this)},yt=function(t){let s=String(t.modo??"");!this.hasAttribute("mode")&&(s===y||s===b)&&(this.mode=s);let r=Number(t.personas??0);!this.hasAttribute("people")&&Number.isFinite(r)&&r>0&&(this.people=v(r));let p=String(t.montos??"");!this.hasAttribute("montos")&&p&&(this.montos=p)},Mt=async function(){if(!this.base)return null;try{let t=await import(m);if(typeof t.crearMotorNavegador!="function")return null;let s=t.crearMotorNavegador({base:this.base,entidades:[i]});return await s.abrir(),s}catch{return null}},z=async function(){let t=V(this,k);if(!t)return;let s={id:"estado",modo:this.mode,personas:v(this.people),montos:this.montos};try{await t.actualizar(i.plural,"estado",s)||await t.insertar(i.plural,s)}catch{}},g(a,4,"total",nt,o,L),g(a,4,"mode",at,o,G),g(a,4,"people",st,o,X),g(a,4,"names",rt,o,H),g(a,4,"montos",$,o,I),g(a,4,"currency",D,o,J),g(a,4,"decimals",x,o,K),g(a,4,"base",u,o,Q),g(a,1,"alCambiarModo",R,o),g(a,1,"alCambiarPersonas",h,o),g(a,1,"alCambiarTotal",l,o),g(a,1,"alCambiarNombres",c,o),pt(a,o),C(o,"tag","iswc-split-bill"),C(o,"css",bt),C(o,"shadowInit",{mode:"open",delegatesFocus:!0}),C(o,"deps",["iswc-money-input"]),Pt(o)})();
