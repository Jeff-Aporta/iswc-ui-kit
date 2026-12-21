import{g as ut}from"../../../../_chunks/chunk-EHE2V5QS.mjs";import{a as ct,b as lt,c as a,d as h,e as I,f as g,g as c,h as v,i as o}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as $t}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@dbb41bcf0dcc9a03932a84d5178c6405c431f957/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as Et,prop as y}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@dbb41bcf0dcc9a03932a84d5178c6405c431f957/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as Mt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@dbb41bcf0dcc9a03932a84d5178c6405c431f957/dist/cdn/core/localize.min.mjs";import{html as j,repetir as kt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@dbb41bcf0dcc9a03932a84d5178c6405c431f957/dist/cdn/core/plantilla.min.mjs";var Ct=["sale","payment","in","out"],Ot=["closed","open","counting","closedX","closedZ"];function p(l){let n=Number(l);return Number.isFinite(n)?n:0}function _(l){let n=String(l??"").trim().toLowerCase();return Ot.find(r=>r.toLowerCase()===n)??"closed"}function dt(l){let n=[],f=new Set;for(let r of l??[]){if(!r||typeof r!="object")continue;let d=r,m=String(d.id??"").trim();if(!m||f.has(m))continue;f.add(m);let x=String(d.type??"").trim().toLowerCase();n.push({id:m,type:Ct.includes(x)?x:"in",amount:p(d.amount),note:String(d.note??"").trim()})}return n}function tt(l){let n=p(l.opening),f=0,r=0,d=0,m=0;for(let C of l.movements){let O=p(C.amount);C.type==="sale"?f+=O:C.type==="payment"?r+=O:C.type==="out"?m+=O:d+=O}let x=n+f+d-m,R=p(l.counted);return{opening:n,sales:f,payments:r,cashIn:d,cashOut:m,expected:x,counted:R,difference:R-x}}function et(l){let n=_(l);return n==="open"||n==="counting"}function F(l){let n=_(l);return n==="closedX"||n==="closedZ"}function mt(l,n){return n?"El turno ya est\xE1 abierto":F(l)?"El turno ya est\xE1 cerrado":null}function st(l,n){return F(l)?"El turno ya est\xE1 cerrado":et(l)?n?null:"El turno no tiene movimientos":"El turno no est\xE1 abierto"}var ht=":host{--iswc-cash-bg: var(--iswc-bg);--iswc-cash-surface: var(--iswc-bg-elev);--iswc-cash-border: var(--iswc-border);--iswc-cash-radius: var(--iswc-radius-sm);--iswc-cash-accent: var(--iswc-accent);--iswc-cash-success: var(--iswc-color-success);--iswc-cash-danger: var(--iswc-color-danger);display:block;inline-size:100%;box-sizing:border-box;font-family:var(--iswc-sans, inherit);color:var(--iswc-cash-text, var(--iswc-text))}.base{display:flex;flex-direction:column;gap:.75em}.header,.header-title{display:flex;flex-wrap:wrap;align-items:baseline;gap:.5em}.titulo{font-weight:600}.turno,.caja{font-size:.85em;color:var(--iswc-cash-muted, var(--iswc-text-soft))}.estado{margin-inline-start:auto;padding:.05em .5em;border-radius:999em;background:var(--iswc-control-bg);font-size:.75em;font-weight:600}.estado[data-estado=open]{background:var(--iswc-cash-success);color:var(--iswc-bg)}.estado[data-estado=closedX],.estado[data-estado=closedZ]{background:var(--iswc-control-bg-hover);color:var(--iswc-cash-muted, var(--iswc-text-soft))}.apertura,.conteo{display:flex;flex-wrap:wrap;align-items:flex-end;gap:.5em}.apertura-campo,.conteo-campo{flex:1 1 12em;min-inline-size:10em}.boton{background:transparent;color:inherit;font:inherit;padding:.4em .9em;border:.0625em solid var(--iswc-cash-border);border-radius:var(--iswc-cash-radius);background:var(--iswc-control-bg);color:var(--iswc-cash-text, var(--iswc-text));font-family:inherit;font-size:.85em;cursor:pointer}.boton:hover{background:var(--iswc-control-bg-hover)}.boton:focus-visible{outline:.125em solid var(--iswc-cash-accent);outline-offset:.0625em}.boton:disabled{opacity:.55;cursor:not-allowed}.boton-abrir,.boton-z{background:var(--iswc-cash-accent);color:var(--iswc-bg)}.movimientos{display:flex;flex-direction:column;gap:.35em}.movimientos-titulo{margin:0;font-size:.9em;font-weight:600}.movimientos-lista{display:flex;flex-direction:column;gap:.25em;margin:0;padding:0;list-style:none}.movimiento{display:flex;flex-wrap:wrap;align-items:baseline;gap:.5em;padding:.3em .5em;border-radius:var(--iswc-cash-radius);background:var(--iswc-cash-surface);font-size:.85em}.movimiento-tipo{font-weight:600}.movimiento-importe{font-variant-numeric:tabular-nums}.movimiento-nota{color:var(--iswc-cash-muted, var(--iswc-text-soft))}.totales{display:grid;grid-template-columns:repeat(auto-fit,minmax(10em,1fr));gap:.35em .75em;margin:0}.total{display:flex;flex-direction:column;gap:.1em;padding:.35em .5em;border-radius:var(--iswc-cash-radius);background:var(--iswc-cash-surface)}.total-etiqueta{color:var(--iswc-cash-muted, var(--iswc-text-soft));font-size:.75em}.total-valor{margin:0;font-weight:600;font-variant-numeric:tabular-nums}.total[data-clave=expected]{border:.0625em solid var(--iswc-cash-border)}.diferencia{margin:0;font-size:.85em;color:var(--iswc-cash-muted, var(--iswc-text-soft))}:host(:state(difference)) .diferencia{color:var(--iswc-cash-danger);font-weight:600}:host(:state(balanced)) .diferencia{color:var(--iswc-cash-success);font-weight:600}.vacio{margin:0;font-size:.85em;color:var(--iswc-cash-muted, var(--iswc-text-soft))}.acciones{display:flex;flex-wrap:wrap;gap:.5em}.pie{display:flex;gap:.5em}";(()=>{var d,m,x,R,C,O,it,ot,nt,rt,at,i,H,V,U,B,G,J,K,Q,W,Y,$,E,M,k,e,D,L,pt,ft,gt,b,vt,A,T,X,Z,N,yt,bt,wt,xt,z;Mt("es",{title:"Turno y caja",shift:"Turno",register:"Caja",opening:"Efectivo inicial",openingHint:"El dinero con el que se abre el turno",counted:"Efectivo contado",countedHint:"El dinero que hay en caja despu\xE9s del conteo",open:"Abrir turno",closeX:"Cierre X",closeZ:"Cierre Z",statusClosed:"Sin abrir",statusOpen:"Abierto",statusCounting:"En conteo",statusClosedX:"Cerrado (X)",statusClosedZ:"Cerrado (Z)",movements:"Movimientos del turno",noMovements:"El turno no tiene movimientos",totals:"Totales del turno",sales:"Ventas en efectivo",payments:"Otros medios de pago",cashIn:"Ingresos de caja",cashOut:"Egresos de caja",expected:"Efectivo esperado",difference:"Diferencia",differenceNone:"El conteo cuadra",differenceShort:"Faltan",differenceLong:"Sobran",closed:"El turno est\xE1 cerrado",noRegister:"Falta la caja del turno",notOpen:"El turno no est\xE1 abierto",noShift:"Falta el turno",openingRequired:"El efectivo inicial tiene que ser mayor que cero",movementSale:"Venta",movementPayment:"Pago",movementIn:"Ingreso de caja",movementOut:"Egreso de caja"});let l="@der/navegador",n={plural:"sesion_caja",singular:"sesion_caja",schema:{columns:{id:{type:"string",pk:!0,length:40},turno:{type:"string",length:40},caja:{type:"string",length:40},estado:{type:"string",length:20},efectivoInicial:{type:"float"},efectivoContado:{type:"float"},abiertoEn:{type:"string",length:40},cerradoEn:{type:"string",length:40}}}},f={plural:"movimiento_caja",singular:"movimiento_caja",schema:{columns:{id:{type:"string",pk:!0,length:40},turnoId:{type:"string",length:40},tipo:{type:"string",length:20},importe:{type:"float"},nota:{type:"string",length:160}}}};class r extends(at=Et,rt=[y({vacio:!0})],nt=[y()],ot=[y()],it=[y({type:"num"})],O=[y({type:"num"})],C=[y({type:"json",reflect:!1})],R=[y()],x=[y({type:"num"})],m=[y({type:"bool"})],d=[y({reflect:!1})],at){constructor(){super(...arguments);c(this,e);c(this,H,a(i,8,this,"iswc-cash-session")),a(i,11,this);c(this,V,a(i,12,this,"")),a(i,15,this);c(this,U,a(i,16,this,"")),a(i,19,this);c(this,B,a(i,20,this,0)),a(i,23,this);c(this,G,a(i,24,this,0)),a(i,27,this);c(this,J,a(i,28,this,[])),a(i,31,this);c(this,K,a(i,32,this,"USD")),a(i,35,this);c(this,Q,a(i,36,this,2)),a(i,39,this);c(this,W,a(i,40,this,!1)),a(i,43,this);c(this,Y,a(i,44,this,"closed")),a(i,47,this);c(this,$,!1);c(this,E,null);c(this,M,!1);c(this,k,!1);c(this,A,t=>{let s=t.detail;v(this,M,!0),this.setOpening(s?.value??0)});c(this,T,t=>{let s=t.detail;v(this,k,!0),this.setCounted(s?.value??0)});c(this,X,()=>{this.abrir()});c(this,Z,()=>{this.cerrarX()});c(this,N,()=>{this.cerrarZ()})}onConnected(){o(this,e,yt).call(this)}onDisconnected(){v(this,E,null)}actualizado(){this.estado("loading",g(this,$)),this.estado("open",this.isOpen),this.estado("closed",this.isClosed),this.estado("balanced",this.isOpen&&this.summary.difference===0),this.estado("difference",this.isOpen&&this.summary.difference!==0),this.estado("readonly",this.readOnly),o(this,e,vt).call(this)}get isOpen(){return et(this.status)}get isClosed(){return F(this.status)}get summary(){return tt({opening:this.opening,movements:this.movements,counted:this.counted})}get turnMovements(){return dt(this.movements)}setOpening(t){if(this.readOnly)return;let s=Math.max(0,p(t));s!==this.opening&&(this.opening=s,o(this,e,z).call(this),this.emit("iswc-cash-opening-change",{shift:this.shift,register:this.register,opening:this.opening,currency:this.currency}))}setCounted(t){if(this.readOnly)return;let s=Math.max(0,p(t));s!==this.counted&&(this.counted=s,o(this,e,z).call(this))}abrir(){if(this.readOnly)return o(this,e,b).call(this,"El turno es de solo lectura"),!1;if(!this.shift)return o(this,e,b).call(this,this.t("noShift")),!1;if(!this.register)return o(this,e,b).call(this,this.t("noRegister")),!1;let t=mt(this.status,this.isOpen);return t?(o(this,e,b).call(this,t),!1):this.opening<=0?(o(this,e,b).call(this,this.t("openingRequired")),!1):(this.status="open",o(this,e,z).call(this),this.emit("iswc-cash-open",{shift:this.shift,register:this.register,opening:this.opening,currency:this.currency}),!0)}cerrarX(){if(this.readOnly)return o(this,e,b).call(this,"El turno es de solo lectura"),!1;let t=st(this.status,this.turnMovements.length>0);if(t)return o(this,e,b).call(this,t),!1;let s=this.summary;this.status="closedX",o(this,e,z).call(this);let u={shift:this.shift,register:this.register,summary:s,closedAt:new Date().toISOString()};return this.emit("iswc-cash-close-x",{shift:this.shift,register:this.register,summary:u.summary,currency:this.currency}),!0}cerrarZ(t=[]){if(this.readOnly)return o(this,e,b).call(this,"El turno es de solo lectura"),!1;let s=st(this.status,this.turnMovements.length>0);if(s)return o(this,e,b).call(this,s),!1;let u=t.length?t.map(q=>({register:String(q.register??""),counted:p(q.counted)})):[{register:this.register,counted:this.counted}],w=u.reduce((q,St)=>q+St.counted,0),P=tt({opening:this.opening,movements:this.turnMovements,counted:w});this.status="closedZ",o(this,e,z).call(this);let S={shift:this.shift,summary:P,registers:u,closedAt:new Date().toISOString()};return this.emit("iswc-cash-close-z",{shift:this.shift,summary:S.summary,registers:S.registers,currency:this.currency}),!0}render(){let t=this.summary,s=this.turnMovements,u=this.status;return j`
        <div class="base" part="base">
          <header class="header" part="header">
            <div class="header-titulo" part="header-title">
              <span class="titulo">${this.t("title")}</span>
              <span class="turno">${this.t("shift")}: ${this.shift||"\u2014"}</span>
              <span class="caja">${this.t("register")}: ${this.register||"\u2014"}</span>
            </div>
            <span class="estado" part="status" data-estado=${u}>${o(this,e,pt).call(this,u)}</span>
          </header>

          <div class="apertura" part="opening">
            <iswc-money-input
              class="apertura-campo"
              part="opening-field"
              label=${this.t("opening")}
              hint=${this.t("openingHint")}
              currency=${this.currency}
              decimals=${String(this.decimals)}
              ?disabled=${this.readOnly||this.isOpen}
              @iswc-money-change=${g(this,A)}
            ></iswc-money-input>
            <button
              class="boton boton-abrir"
              part="action"
              type="button"
              ?disabled=${this.readOnly||this.isOpen}
              @click=${g(this,X)}
            >${this.t("open")}</button>
          </div>

          <section class="movimientos" part="movements">
            <h3 class="movimientos-titulo">${this.t("movements")}</h3>
            ${s.length?j`<ul class="movimientos-lista">
                  ${kt(s,w=>w.id,w=>j`
                    <li class="movimiento" part="movement" data-tipo=${w.type}>
                      <span class="movimiento-tipo" part="movement-type">${o(this,e,ft).call(this,w.type)}</span>
                      <span class="movimiento-importe" part="movement-amount">${o(this,e,L).call(this,w.amount)}</span>
                      <span class="movimiento-nota">${w.note}</span>
                    </li>`)}
                </ul>`:j`<p class="vacio" part="empty">${this.t("noMovements")}</p>`}
          </section>

          <dl class="totales" part="totals">
            ${o(this,e,D).call(this,"sales",t.sales)}
            ${o(this,e,D).call(this,"payments",t.payments)}
            ${o(this,e,D).call(this,"cashIn",t.cashIn)}
            ${o(this,e,D).call(this,"cashOut",-t.cashOut)}
            ${o(this,e,D).call(this,"expected",t.expected)}
          </dl>

          <div class="conteo" part="count">
            <iswc-money-input
              class="conteo-campo"
              part="count-field"
              label=${this.t("counted")}
              hint=${this.t("countedHint")}
              currency=${this.currency}
              decimals=${String(this.decimals)}
              value=${String(this.counted)}
              ?disabled=${this.readOnly||!this.isOpen}
              @iswc-money-change=${g(this,T)}
            ></iswc-money-input>
            <p class="diferencia" part="difference" role="status" aria-live="polite">
              ${o(this,e,gt).call(this,t.difference)}
            </p>
          </div>

          <div class="acciones" part="actions">
            <button
              class="boton boton-x"
              part="action"
              type="button"
              ?disabled=${this.readOnly||!this.isOpen}
              @click=${g(this,Z)}
            >${this.t("closeX")}</button>
            <button
              class="boton boton-z"
              part="action"
              type="button"
              ?disabled=${this.readOnly||!this.isOpen}
              @click=${g(this,N)}
            >${this.t("closeZ")}</button>
          </div>

          <div class="pie" part="footer">
            <slot name="footer"></slot>
          </div>
        </div>`}}i=ct(at),H=new WeakMap,V=new WeakMap,U=new WeakMap,B=new WeakMap,G=new WeakMap,J=new WeakMap,K=new WeakMap,Q=new WeakMap,W=new WeakMap,Y=new WeakMap,$=new WeakMap,E=new WeakMap,M=new WeakMap,k=new WeakMap,e=new WeakSet,D=function(t,s){return j`
        <div class="total" part="total" data-clave=${t}>
          <dt class="total-etiqueta" part="total-label">${this.t(t)}</dt>
          <dd class="total-valor" part="total-value">${o(this,e,L).call(this,s)}</dd>
        </div>`},L=function(t){return ut(t,this.currency,this.locale,this.decimals)},pt=function(t){return t==="open"?this.t("statusOpen"):t==="counting"?this.t("statusCounting"):t==="closedX"?this.t("statusClosedX"):t==="closedZ"?this.t("statusClosedZ"):this.t("statusClosed")},ft=function(t){return t==="sale"?this.t("movementSale"):t==="payment"?this.t("movementPayment"):t==="out"?this.t("movementOut"):this.t("movementIn")},gt=function(t){if(t===0)return this.t("differenceNone");let s=o(this,e,L).call(this,Math.abs(t));return t<0?`${this.t("differenceShort")} ${s}`:`${this.t("differenceLong")} ${s}`},b=function(t){this.emit("iswc-cash-blocked",{shift:this.shift,register:this.register,reason:t})},vt=function(){let t=this.shadowRoot?.querySelectorAll("iswc-money-input")??[],s=t[0],u=t[1];g(this,M)?v(this,M,!1):s&&typeof s.value=="number"&&s.value!==this.opening&&(s.value=this.opening),g(this,k)?v(this,k,!1):u&&typeof u.value=="number"&&u.value!==this.counted&&(u.value=this.counted)},A=new WeakMap,T=new WeakMap,X=new WeakMap,Z=new WeakMap,N=new WeakMap,yt=async function(){v(this,$,!0),this.estado("loading",!0);let t=await o(this,e,xt).call(this);if(v(this,E,t),!t){v(this,$,!1),this.estado("loading",!1),this.solicitarRender();return}let u=(await t.listar(n.plural)).find(S=>String(S.id??"")===this.shift);u&&o(this,e,bt).call(this,u);let P=(await t.listar(f.plural)).filter(S=>String(S.turnoId??"")===this.shift);P.length&&(this.movements=P.map(S=>o(this,e,wt).call(this,S))),v(this,$,!1),this.estado("loading",!1),this.solicitarRender()},bt=function(t){let s=_(String(t.estado??""));s!=="closed"&&(this.status=s),this.hasAttribute("opening")||(this.opening=p(t.efectivoInicial)),this.hasAttribute("counted")||(this.counted=p(t.efectivoContado))},wt=function(t){return{id:String(t.id??"").trim(),type:String(t.tipo??"").trim().toLowerCase(),amount:p(t.importe),note:String(t.nota??"").trim()}},xt=async function(){if(!this.base)return null;try{let t=await import(l);if(typeof t.crearMotorNavegador!="function")return null;let s=t.crearMotorNavegador({base:this.base,entidades:[n,f]});return await s.abrir(),s}catch{return null}},z=async function(){let t=g(this,E);if(!t||!this.shift)return;let s={id:this.shift,turno:this.shift,caja:this.register,estado:this.status,efectivoInicial:this.opening,efectivoContado:this.counted,abiertoEn:this.isOpen?new Date().toISOString():"",cerradoEn:this.isClosed?new Date().toISOString():""};try{await t.actualizar(n.plural,this.shift,s)||await t.insertar(n.plural,s)}catch{}},h(i,4,"base",rt,r,H),h(i,4,"shift",nt,r,V),h(i,4,"register",ot,r,U),h(i,4,"opening",it,r,B),h(i,4,"counted",O,r,G),h(i,4,"movements",C,r,J),h(i,4,"currency",R,r,K),h(i,4,"decimals",x,r,Q),h(i,4,"readOnly",m,r,W),h(i,4,"status",d,r,Y),lt(i,r),I(r,"tag","iswc-cash-session"),I(r,"css",ht),I(r,"shadowInit",{mode:"open",delegatesFocus:!0}),I(r,"deps",["iswc-money-input"]),$t(r)})();
