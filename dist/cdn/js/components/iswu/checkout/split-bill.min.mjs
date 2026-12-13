import{d as N}from"../../../../_chunks/chunk-WD4GIVF4.mjs";import{f as dt}from"../../../../_chunks/chunk-QXFSKTIB.mjs";import{a as mt,b as pt,c as u,d as g,e as C,f as V,g as w,h as W,i as a}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as Pt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4dd66f1b3b832f55578351ad0c0ce13db8df8f36/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as Rt,prop as M,watch as U}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4dd66f1b3b832f55578351ad0c0ce13db8df8f36/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as _t}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4dd66f1b3b832f55578351ad0c0ce13db8df8f36/dist/cdn/core/localize.min.mjs";import{html as T,repetir as $t}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4dd66f1b3b832f55578351ad0c0ce13db8df8f36/dist/cdn/core/plantilla.min.mjs";var y="equal",b="amount",ut=[y,b],Y=2,Z=20;function _(m){let i=Number(m);return Number.isFinite(i)?i:0}function v(m){let i=Number(m);if(!Number.isFinite(i))return Y;let o=Math.trunc(i);return o<1?1:Math.min(Z,o)}function B(m,i,o){let c=Math.max(0,Math.min(6,Math.trunc(_(o)))),d=v(i),h=10**c,R=Math.round(_(m)*h),l=Math.floor(R/d),x=R-l*d,D=[];for(let $=0;$<d;$++)D.push((l+($<x?1:0))/h);return D}function O(m){let i=String(m??"").split(","),o=[];for(let c of i){let d=c.trim();if(!d)continue;let h=Number(d);o.push(Number.isFinite(h)?h:0)}return o}function S(m){return m.map(i=>String(_(i))).join(",")}function E(m,i){let o=v(i),c=[];for(let d=0;d<o;d++)c.push(_(m[d]));return c}function tt(m,i){let o=0;for(let c of m)o+=_(c);return N(o,i)}function et(m,i,o){let c=tt(m,o),d=N(_(i)-c,o);return{asignado:c,pendiente:d}}function lt(m,i,o){let c=m.map(l=>_(l)),{pendiente:d}=et(c,i,o);if(d<=0)return c;let h=c.map((l,x)=>l<=0?x:-1).filter(l=>l>=0);h.length||(h=c.map((l,x)=>x));let R=B(d,h.length,o);for(let l=0;l<h.length;l++){let x=h[l];c[x]=N(c[x]+R[l],o)}return c}function ht(m){let i=String(m??"").split(","),o=[];for(let c of i)o.push(c.trim());return o}var bt='@charset "UTF-8";:host{--_borde: var(--iswc-border);--_borde-suave: var(--iswc-border-soft);--_fondo: var(--iswc-bg-elev);--_texto: var(--iswc-text);--_texto-suave: var(--iswc-text-soft);--_texto-tenue: var(--iswc-text-dim);--_acento: var(--iswc-accent);--_aviso: var(--iswc-color-warning, var(--iswc-color-danger));display:block;color:var(--_texto);font-family:var(--iswc-sans, inherit)}.base{display:grid;gap:var(--iswc-space-m);padding:var(--iswc-space-m);border:.0625em solid var(--_borde-suave);border-radius:var(--iswc-radius);background:var(--_fondo);box-sizing:border-box}.cabecera{display:flex;flex-wrap:wrap;align-items:end;gap:var(--iswc-space-m)}.total{display:flex;flex-direction:column;gap:var(--iswc-space-2xs)}.total-etiqueta{color:var(--_texto-suave);font-size:.8125em;font-weight:600}.total-valor{font-size:1.25em;font-weight:600;font-variant-numeric:tabular-nums}.modos{display:inline-flex;gap:.25em;padding:.15em;border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg-hover, var(--iswc-bg));inline-size:fit-content}.modo{background:transparent;color:inherit;font:inherit;padding:.3em .75em;border-radius:calc(var(--iswc-radius-sm) * .75);font-size:.875em;font-family:inherit;color:var(--_texto-suave);cursor:pointer}.modo[aria-checked=true]{background:var(--iswc-control-bg);color:var(--iswc-control-text);box-shadow:0 .0625em .25em #0000002e}.modo:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}.personas{display:inline-flex;align-items:center;gap:var(--iswc-space-xs);font-size:.875em;color:var(--_texto-suave)}.personas-campo{inline-size:4.5em;padding:.25em .5em;border:.0625em solid var(--_borde);border-radius:var(--iswc-radius-sm);background:var(--iswc-control-bg);color:var(--iswc-control-text);font:inherit;font-variant-numeric:tabular-nums}.personas-campo:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}.reparto{display:grid;gap:var(--iswc-space-xs);margin:0;padding:0;list-style:none}.parte{display:flex;align-items:center;justify-content:space-between;gap:var(--iswc-space-m);padding:var(--iswc-space-xs) var(--iswc-space-s);border:.0625em solid var(--_borde-suave);border-radius:var(--iswc-radius-sm);background:var(--iswc-bg)}.parte-nombre{min-inline-size:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.9375em}.parte-campo{inline-size:12em;max-inline-size:50%}.parte-monto{font-size:.9375em;font-variant-numeric:tabular-nums;font-weight:600}.resumen{display:flex;flex-wrap:wrap;gap:var(--iswc-space-m);font-size:.8125em;color:var(--_texto-tenue);font-variant-numeric:tabular-nums}.resumen-pendiente{color:var(--_aviso)}.completar{background:transparent;color:inherit;font:inherit;justify-self:start;padding:.4em .9em;border:.0625em solid var(--_acento);border-radius:var(--iswc-radius-sm);font-size:.875em;font-family:inherit;color:var(--_acento);cursor:pointer}.completar:focus-visible{outline:2px solid var(--_acento);outline-offset:-2px}';(()=>{var c,d,h,R,l,x,D,$,rt,st,nt,at,it,n,L,G,X,H,I,J,K,Q,k,e,vt,F,q,ot,ft,gt,j,wt,P,xt,yt,Mt,z;_t("es",{total:"Total",modo:"Modo de reparto",modoIgual:"Partes iguales",modoMonto:"Por monto",personas:"Personas",reparto:"Reparto de la cuenta",asignado:"Asignado",pendiente:"Pendiente",completar:"Completar el reparto",personaPorDefecto:ct=>`Persona ${ct}`});let m="@der/navegador",i={plural:"repartos",singular:"reparto",schema:{columns:{id:{type:"string",pk:!0,length:40},modo:{type:"string",length:20},personas:{type:"number",length:6},montos:{type:"string",length:200}}}};class o extends(it=Rt,at=[M({type:"num"})],nt=[M({enum:ut})],st=[M({type:"num"})],rt=[M()],$=[M({reflect:!1})],D=[M()],x=[M({type:"num"})],l=[M({vacio:!0})],R=[U("mode")],h=[U("people")],d=[U("total")],c=[U("names")],it){constructor(){super(...arguments);u(n,5,this);w(this,e);w(this,L,u(n,8,this,0)),u(n,11,this);w(this,G,u(n,12,this,y)),u(n,15,this);w(this,X,u(n,16,this,Y)),u(n,19,this);w(this,H,u(n,20,this,"")),u(n,23,this);w(this,I,u(n,24,this,"")),u(n,27,this);w(this,J,u(n,28,this,"USD")),u(n,31,this);w(this,K,u(n,32,this,2)),u(n,35,this);w(this,Q,u(n,36,this,"iswc-split-bill")),u(n,39,this);w(this,k,null);w(this,j,()=>{this.completar()})}onConnected(){a(this,e,xt).call(this)}onDisconnected(){W(this,k,null)}actualizado(){a(this,e,wt).call(this),this.estado("equal",this.mode===y),this.estado("amount",this.mode===b),this.estado("pending",this.pendiente>0),this.estado("zero",this.total<=0)}get reparto(){let t=v(this.people),s=ht(this.names),r=a(this,e,F).call(this),p=[];for(let f=0;f<t;f++)p.push({nombre:s[f]||this.t("personaPorDefecto",f+1),monto:r[f]??0});return p}get asignado(){return this.mode===y?N(this.total,this.decimals):tt(a(this,e,F).call(this),this.decimals)}get pendiente(){return this.mode===y?0:et(a(this,e,F).call(this),this.total,this.decimals).pendiente}get resumen(){return{mode:this.mode,total:this.total,personas:v(this.people),reparto:this.reparto,asignado:this.asignado,pendiente:this.pendiente,currency:this.currency,decimals:this.decimals}}setMonto(t,s){if(this.mode!==b)return;let r=v(this.people),p=E(O(this.montos),r),f=Math.trunc(Number(t));if(f<0||f>=r)return;let A=Number.isFinite(Number(s))?Number(s):0;p[f]!==A&&(p[f]=A,this.montos=S(p),a(this,e,z).call(this),a(this,e,P).call(this))}completar(){if(this.mode!==b)return;let t=v(this.people),s=lt(E(O(this.montos),t),this.total,this.decimals),r=S(s);r!==this.montos&&(this.montos=r,a(this,e,z).call(this),a(this,e,P).call(this))}render(){let t=this.reparto,s=this.mode===b;return T`
        <div class="base" part="base">
          <div class="cabecera" part="cabecera">
            <span class="total" part="total">
              <span class="total-etiqueta">${this.t("total")}</span>
              <span class="total-valor" part="total-valor">${a(this,e,q).call(this,this.total)}</span>
            </span>

            <div class="modos" part="modos" role="radiogroup" aria-label=${this.t("modo")}>
              <button
                class="modo"
                part="modo"
                type="button"
                role="radio"
                aria-checked=${String(this.mode===y)}
                data-modo=${y}
                @click=${()=>a(this,e,ot).call(this,y)}
              >${this.t("modoIgual")}</button>
              <button
                class="modo"
                part="modo"
                type="button"
                role="radio"
                aria-checked=${String(this.mode===b)}
                data-modo=${b}
                @click=${()=>a(this,e,ot).call(this,b)}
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
                @change=${r=>a(this,e,ft).call(this,r)}
              >
            </label>
          </div>

          <ul class="reparto" part="reparto" aria-label=${this.t("reparto")}>
            ${$t(t,(r,p)=>p,(r,p)=>a(this,e,vt).call(this,r,p))}
          </ul>

          <div class="resumen" part="resumen" role="status" aria-live="polite">
            <span class="resumen-asignado" part="resumen-asignado">${this.t("asignado")}: ${a(this,e,q).call(this,this.asignado)}</span>
            <span class="resumen-pendiente" part="resumen-pendiente" ?hidden=${this.pendiente<=0}>
              ${this.t("pendiente")}: ${a(this,e,q).call(this,this.pendiente)}
            </span>
          </div>

          ${s&&this.pendiente>0?T`<button class="completar" part="completar" type="button" @click=${V(this,j)}>${this.t("completar")}</button>`:""}
        </div>`}alCambiarModo(){if(this.mode===b){let t=v(this.people),s=E(O(this.montos),t),r=S(s);r!==this.montos&&(this.montos=r)}a(this,e,z).call(this),a(this,e,P).call(this)}alCambiarPersonas(){let t=v(this.people);if(t!==this.people&&(this.people=t),this.mode===b){let s=E(O(this.montos),t),r=S(s);r!==this.montos&&(this.montos=r)}a(this,e,z).call(this),a(this,e,P).call(this)}alCambiarTotal(){a(this,e,z).call(this),a(this,e,P).call(this)}alCambiarNombres(){a(this,e,P).call(this)}}n=mt(it),L=new WeakMap,G=new WeakMap,X=new WeakMap,H=new WeakMap,I=new WeakMap,J=new WeakMap,K=new WeakMap,Q=new WeakMap,k=new WeakMap,e=new WeakSet,vt=function(t,s){let r=this.mode===b;return T`
        <li class="parte" part="parte">
          <span class="parte-nombre" part="parte-nombre">${t.nombre}</span>
          ${r?T`<iswc-money-input
                class="parte-campo"
                part="parte-campo"
                label=${t.nombre}
                currency=${this.currency}
                decimals=${String(this.decimals)}
                @iswc-money-change=${p=>a(this,e,gt).call(this,s,p)}
              ></iswc-money-input>`:T`<span class="parte-monto" part="parte-monto">${a(this,e,q).call(this,t.monto)}</span>`}
        </li>`},F=function(){let t=v(this.people);return this.mode===y?B(this.total,t,this.decimals):E(O(this.montos),t)},q=function(t){return dt(t,this.currency,this.locale,this.decimals)},ot=function(t){t!==this.mode&&(this.mode=t)},ft=function(t){let s=t.target;this.people=v(s?.value??this.people)},gt=function(t,s){let r=s.detail;this.setMonto(t,Number(r?.value??0))},j=new WeakMap,wt=function(){if(this.mode!==b)return;let t=this.shadowRoot?.querySelectorAll("iswc-money-input")??[],s=a(this,e,F).call(this),r=0;for(let p of t){let f=s[r]??0,A=p.value;typeof A=="number"&&A!==f&&(p.value=f),r++}},P=function(){this.emit("iswc-split-bill-change",this.resumen)},xt=async function(){let t=await a(this,e,Mt).call(this);if(W(this,k,t),t){let r=(await t.listar(i.plural)).find(p=>String(p.id??"")==="estado");r&&a(this,e,yt).call(this,r)}this.solicitarRender(),a(this,e,P).call(this)},yt=function(t){let s=String(t.modo??"");!this.hasAttribute("mode")&&(s===y||s===b)&&(this.mode=s);let r=Number(t.personas??0);!this.hasAttribute("people")&&Number.isFinite(r)&&r>0&&(this.people=v(r));let p=String(t.montos??"");!this.hasAttribute("montos")&&p&&(this.montos=p)},Mt=async function(){if(!this.base)return null;try{let t=await import(m);if(typeof t.crearMotorNavegador!="function")return null;let s=t.crearMotorNavegador({base:this.base,entidades:[i]});return await s.abrir(),s}catch{return null}},z=async function(){let t=V(this,k);if(!t)return;let s={id:"estado",modo:this.mode,personas:v(this.people),montos:this.montos};try{await t.actualizar(i.plural,"estado",s)||await t.insertar(i.plural,s)}catch{}},g(n,4,"total",at,o,L),g(n,4,"mode",nt,o,G),g(n,4,"people",st,o,X),g(n,4,"names",rt,o,H),g(n,4,"montos",$,o,I),g(n,4,"currency",D,o,J),g(n,4,"decimals",x,o,K),g(n,4,"base",l,o,Q),g(n,1,"alCambiarModo",R,o),g(n,1,"alCambiarPersonas",h,o),g(n,1,"alCambiarTotal",d,o),g(n,1,"alCambiarNombres",c,o),pt(n,o),C(o,"tag","iswc-split-bill"),C(o,"css",bt),C(o,"shadowInit",{mode:"open",delegatesFocus:!0}),C(o,"deps",["iswc-money-input"]),Pt(o)})();
