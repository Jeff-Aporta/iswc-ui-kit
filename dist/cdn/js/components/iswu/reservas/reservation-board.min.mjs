import{e as W,g as X}from"../../../../_chunks/chunk-KNMJ2CG3.mjs";import"../../../../_chunks/chunk-VMUO3GQR.mjs";import{a as O,b as Q,c as d,d as v,e as k,f as h,g as f,h as g,i as l}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as lt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as dt,prop as x,watch as z}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as ht}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/localize.min.mjs";import{html as $,repetir as A}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/plantilla.min.mjs";function Z(){let e=new Date,i=String(e.getMonth()+1).padStart(2,"0"),a=String(e.getDate()).padStart(2,"0");return`${e.getFullYear()}-${i}-${a}`}function _(e,i){return i?e.filter(a=>(a.fecha??"")===i):[...e]}function B(e){return[...e].sort((i,a)=>{let s=(i.hora??"").trim(),R=(a.hora??"").trim();return s!==R?s<R?-1:1:(i.cliente??"").localeCompare(a.cliente??"","es")})}function I(e,i){let a=i.trim().toLowerCase();return a?e.filter(s=>(s.estado??"").trim().toLowerCase()===a):[...e]}function tt(e,i){let a=i.trim().toLowerCase();return a?e.filter(s=>(s.turno??"").trim().toLowerCase()===a):[...e]}function et(e){let i=[];for(let a of e){let s=(a.estado??"").trim();s&&(i.includes(s)||i.push(s))}return i.sort((a,s)=>a.localeCompare(s,"es"))}function it(e){let i=[];for(let a of e){let s=(a.turno??"").trim();s&&(i.includes(s)||i.push(s))}return i.sort((a,s)=>a.localeCompare(s,"es"))}function E(e){let i=e.trim();return i?i.charAt(0).toUpperCase()+i.slice(1):""}function N(e,i){if(!e)return"";let a=new Date(`${e}T00:00:00`);return Number.isNaN(a.getTime())?e:a.toLocaleDateString(i,{weekday:"long",day:"numeric",month:"long"})}function at(e,i,a){return e.map(s=>s.id===i?{...s,estado:a}:s)}var rt=":host{--iswc-reservation-bg: var(--iswc-bg);--iswc-reservation-surface: var(--iswc-bg-elev);--iswc-reservation-text: var(--iswc-text);--iswc-reservation-muted: var(--iswc-text-soft);--iswc-reservation-border: var(--iswc-border);--iswc-reservation-radius: var(--iswc-radius-sm);--iswc-reservation-accent: var(--iswc-color-brand);--iswc-reservation-ok: var(--iswc-color-success);--iswc-reservation-warn: var(--iswc-color-warning);--iswc-reservation-ko: var(--iswc-color-danger);display:block;inline-size:100%;box-sizing:border-box;font-family:var(--iswc-sans, inherit);color:var(--iswc-reservation-text)}.base{display:flex;flex-direction:column;gap:.75em;padding:.75em;background:var(--iswc-reservation-bg);border:.0625em solid var(--iswc-reservation-border);border-radius:var(--iswc-reservation-radius)}.cabecera{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.5em}.titulo{margin:0;font-size:1.05em;font-weight:600}.conteo{font-size:.8125em;color:var(--iswc-reservation-muted)}.filtros{display:flex;flex-wrap:wrap;align-items:center;gap:.75em}.filtro{display:inline-flex;align-items:center;gap:.375em;font-size:.8125em;color:var(--iswc-reservation-muted)}.filtro-control{font:inherit;color:var(--iswc-reservation-text);background:var(--iswc-reservation-surface);border:.0625em solid var(--iswc-reservation-border);border-radius:var(--iswc-reservation-radius);padding:.25em .375em}.filtro-control:focus-visible{outline:.125em solid var(--iswc-reservation-accent);outline-offset:.0625em}.fecha{margin:0;font-size:.8125em;color:var(--iswc-reservation-muted)}.lista{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:.25em}.fila-boton{padding:.375em .5em;border:.0625em solid var(--iswc-reservation-border);background:transparent;color:inherit;font:inherit;display:flex;flex-wrap:wrap;align-items:baseline;gap:.5em;inline-size:100%;text-align:start;background:var(--iswc-reservation-surface)}.fila-boton:hover{border-color:var(--iswc-reservation-accent)}.fila-boton:focus-visible{outline:.125em solid var(--iswc-reservation-accent);outline-offset:.0625em}.fila-hora{font-variant-numeric:tabular-nums;font-weight:600}.fila-cliente{font-weight:500}.fila-mesa,.fila-personas{font-size:.8125em;color:var(--iswc-reservation-muted)}.fila-estado{margin-inline-start:auto;font-size:.75em;padding:.125em .5em;border-radius:999em;border:.0625em solid var(--iswc-reservation-border);color:var(--iswc-reservation-muted)}.fila-estado[data-estado=confirmada]{color:var(--iswc-reservation-ok);border-color:var(--iswc-reservation-ok)}.fila-estado[data-estado=pendiente]{color:var(--iswc-reservation-warn);border-color:var(--iswc-reservation-warn)}.fila-estado[data-estado=cancelada],.fila-estado[data-estado=anulada]{color:var(--iswc-reservation-ko);border-color:var(--iswc-reservation-ko)}.vacio{margin:0;font-size:.875em;color:var(--iswc-reservation-muted)}.ficha{display:flex;flex-direction:column;gap:.5em;padding:.75em;background:var(--iswc-reservation-surface);border:.0625em solid var(--iswc-reservation-accent);border-radius:var(--iswc-reservation-radius)}.ficha-cabecera{display:flex;align-items:center;justify-content:space-between;gap:.5em}.ficha-titulo{margin:0;font-size:1em;font-weight:600}.ficha-titulo:focus-visible{outline:.125em solid var(--iswc-reservation-accent);outline-offset:.0625em}.ficha-cerrar{padding:.125em .375em;border:.0625em solid var(--iswc-reservation-border);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-reservation-radius);font-size:.875em;line-height:1}.ficha-cerrar:focus-visible{outline:.125em solid var(--iswc-reservation-accent);outline-offset:.0625em}.ficha-datos{display:grid;grid-template-columns:repeat(auto-fit,minmax(8em,1fr));gap:.5em;margin:0}.ficha-etiqueta{font-size:.75em;color:var(--iswc-reservation-muted)}.ficha-valor{margin:0}.ficha-notas{margin:0;font-size:.875em;color:var(--iswc-reservation-muted)}.ficha-acciones{display:flex;flex-wrap:wrap;gap:.5em}.ficha-accion{padding:.25em .625em;border:.0625em solid var(--iswc-reservation-border);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-reservation-radius);font-size:.875em}.ficha-accion:hover{border-color:var(--iswc-reservation-accent)}.ficha-accion:focus-visible{outline:.125em solid var(--iswc-reservation-accent);outline-offset:.0625em}.ficha-accion[disabled]{opacity:.6;pointer-events:none}";(()=>{var i,a,s,R,H,V,U,Y,G,J,n,T,F,L,q,P,u,m,S,y,r,st,ot,b,C,M,nt,j;ht("es",{agenda:"Agenda de reservas",estado:"Estado",turno:"Turno",todos:"Todos",sinReservas:"No hay reservas para este d\xEDa",sinCliente:"Sin cliente",sinDato:"Sin dato",personasEtiqueta:"Personas",personas:w=>`${w} ${w===1?"persona":"personas"}`,resumen:(w,D)=>`${w} de ${D} reservas`,abrirReserva:(w,D)=>`Abrir la ficha de ${w} (${D})`,cardTitle:"Ficha de la reserva",cliente:"Cliente",fecha:"Fecha",hora:"Hora",mesa:"Mesa",notas:"Notas",cerrarFicha:"Cerrar la ficha",confirmar:"Confirmar",cancelar:"Cancelar la reserva",reservationConfirmed:"Reserva confirmada",reservationCancelled:"Reserva cancelada"});class e extends(J=dt,G=[x({vacio:!0})],Y=[x()],U=[x()],V=[x()],H=[x({type:"json",reflect:!1})],R=[z("reservas")],s=[z("fecha")],a=[z("filtroEstado")],i=[z("filtroTurno")],J){constructor(){super(...arguments);d(n,5,this);f(this,r);f(this,T,d(n,8,this,"iswc-reservation-board")),d(n,11,this);f(this,F,d(n,12,this,"")),d(n,15,this);f(this,L,d(n,16,this,"")),d(n,19,this);f(this,q,d(n,20,this,"")),d(n,23,this);f(this,P,d(n,24,this,[])),d(n,27,this);f(this,u,[]);f(this,m,"");f(this,S,!1);f(this,y,!1)}onConnected(){g(this,y,!0),this.estado("loading",!0),l(this,r,nt).call(this),this.shadowRoot?.addEventListener("keydown",t=>{t.key==="Escape"&&h(this,m)&&this.cerrarFicha()})}actualizado(){this.estado("loading",h(this,y)),this.estado("empty",this.reservationsVisible.length===0),this.estado("selected",!!h(this,m))}onReservationsChanged(){h(this,S)||l(this,r,j).call(this)}onDateChanged(){l(this,r,M).call(this),this.solicitarRender()}onFilterStateChanged(){this.solicitarRender()}onFilterShiftChanged(){this.solicitarRender()}get DayReservations(){return B(_(h(this,u),l(this,r,C).call(this)))}get reservationsVisible(){let t=I(this.DayReservations,this.filtroEstado);return tt(t,this.filtroTurno)}get ficha(){return h(this,m)?h(this,u).find(t=>t.id===h(this,m))??null:null}get total(){return this.DayReservations.length}get dia(){return l(this,r,C).call(this)}abrirReserva(t){let c=h(this,u).find(p=>p.id===t);c&&(g(this,m,t),this.solicitarRender(),this.actualizacionCompleta.then(()=>{this.shadowRoot?.getElementById("ficha-titulo")?.focus()}),this.emit("iswc-reservation-open",{id:t,reserva:c}))}cerrarFicha(){let t=h(this,m);t&&(l(this,r,M).call(this),this.emit("iswc-reservation-close",{id:t}))}get changeState(){return this.changeState.bind(this)}get cambiarEstado(){return this.changeState.bind(this)}changeState(t,c){!t||!c||(g(this,u,at(h(this,u),t,c)),this.solicitarRender(),this.emit("iswc-reservation-change",{id:t,estado:c}),this.base&&X(this.base,t,c))}render(){let t=this.reservationsVisible,c=this.ficha,p=l(this,r,C).call(this);return $`
        <div class="base" part="base">
          <header class="cabecera" part="cabecera">
            <h3 class="titulo" part="titulo">${this.t("agenda")}</h3>
            <span class="conteo" part="conteo" aria-live="polite">${this.t("resumen",t.length,this.total)}</span>
          </header>
          <div class="filtros" part="filtros">
            <label class="filtro" part="filtro">
              <span class="filtro-etiqueta" part="filtro-etiqueta">${this.t("estado")}</span>
              <select
                class="filtro-control"
                part="filtro-control"
                .value=${this.filtroEstado}
                @change=${o=>{this.filtroEstado=o.target.value}}
              >
                <option value="">${this.t("todos")}</option>
                ${A(et(this.DayReservations),o=>o,o=>$`<option value=${o}>${E(o)}</option>`)}
              </select>
            </label>
            <label class="filtro" part="filtro">
              <span class="filtro-etiqueta" part="filtro-etiqueta">${this.t("turno")}</span>
              <select
                class="filtro-control"
                part="filtro-control"
                .value=${this.filtroTurno}
                @change=${o=>{this.filtroTurno=o.target.value}}
              >
                <option value="">${this.t("todos")}</option>
                ${A(it(this.DayReservations),o=>o,o=>$`<option value=${o}>${o}</option>`)}
              </select>
            </label>
            <p class="fecha" part="fecha">${N(p,this.locale)}</p>
          </div>
          <ul class="lista" part="lista">
            ${A(t,o=>o.id,o=>l(this,r,st).call(this,o))}
          </ul>
          <p class="vacio" part="vacio" ?hidden=${t.length>0}>${this.t("sinReservas")}</p>
          ${c?l(this,r,ot).call(this,c):""}
        </div>`}}n=O(J),T=new WeakMap,F=new WeakMap,L=new WeakMap,q=new WeakMap,P=new WeakMap,u=new WeakMap,m=new WeakMap,S=new WeakMap,y=new WeakMap,r=new WeakSet,st=function(t){let c=(t.estado??"").trim(),p=(t.cliente??"").trim()||this.t("sinCliente"),o=(t.hora??"").trim(),ct=(t.mesa??"").trim(),K=t.personas??0;return $`
        <li class="fila" part="fila" data-id=${t.id} data-estado=${c}>
          <button
            class="fila-boton"
            part="fila-boton"
            type="button"
            aria-label=${this.t("abrirReserva",p,o||this.t("sinDato"))}
            @click=${()=>this.abrirReserva(t.id)}
          >
            <span class="fila-hora" part="fila-hora">${o}</span>
            <span class="fila-cliente" part="fila-cliente">${p}</span>
            <span class="fila-mesa" part="fila-mesa">${ct}</span>
            <span class="fila-personas" part="fila-personas">${K?this.t("personas",K):""}</span>
            <span class="fila-estado" part="fila-estado" data-estado=${c}>${E(c)}</span>
          </button>
        </li>`},ot=function(t){let c=(t.estado??"").trim(),p=(t.cliente??"").trim()||this.t("sinCliente"),o=c.toLowerCase()==="confirmada";return $`
        <section class="ficha" part="ficha" aria-labelledby="ficha-titulo">
          <header class="ficha-cabecera" part="ficha-cabecera">
            <h4 class="ficha-titulo" part="ficha-titulo" id="ficha-titulo" tabindex="-1">${p}</h4>
            <button
              class="ficha-cerrar"
              part="ficha-cerrar"
              type="button"
              aria-label=${this.t("cerrarFicha")}
              @click=${()=>this.cerrarFicha()}
            >×</button>
          </header>
          <dl class="ficha-datos" part="ficha-datos">
            ${l(this,r,b).call(this,this.t("cliente"),p)}
            ${l(this,r,b).call(this,this.t("fecha"),N(t.fecha??"",this.locale)||this.t("sinDato"))}
            ${l(this,r,b).call(this,this.t("hora"),(t.hora??"").trim()||this.t("sinDato"))}
            ${l(this,r,b).call(this,this.t("mesa"),(t.mesa??"").trim()||this.t("sinDato"))}
            ${l(this,r,b).call(this,this.t("turno"),(t.turno??"").trim()||this.t("sinDato"))}
            ${l(this,r,b).call(this,this.t("estado"),E(c)||this.t("sinDato"))}
            ${l(this,r,b).call(this,this.t("personasEtiqueta"),t.personas?this.t("personas",t.personas):this.t("sinDato"))}
          </dl>
          ${t.notas?$`<p class="ficha-notas" part="ficha-notas">${t.notas}</p>`:""}
          <div class="ficha-acciones" part="ficha-acciones">
            <button
              class="ficha-accion"
              part="ficha-accion"
              type="button"
              ?disabled=${o}
              @click=${()=>this.changeState(t.id,"confirmada")}
            >${this.t("confirmar")}</button>
            <button
              class="ficha-accion"
              part="ficha-accion"
              type="button"
              @click=${()=>this.changeState(t.id,"cancelada")}
            >${this.t("cancelar")}</button>
          </div>
        </section>`},b=function(t,c){return $`
        <div class="ficha-dato" part="ficha-dato">
          <dt class="ficha-etiqueta" part="ficha-etiqueta">${this.t(t)}</dt>
          <dd class="ficha-valor" part="ficha-valor">${c}</dd>
        </div>`},C=function(){return this.fecha.trim()||Z()},M=function(){g(this,m,""),this.solicitarRender()},nt=async function(){let t=this.base?await W(this.base):[];t.length?(g(this,u,t),g(this,S,!0)):l(this,r,j).call(this),g(this,y,!1),this.solicitarRender(),this.emit("iswc-reservation-load",{fecha:l(this,r,C).call(this),total:this.total})},j=function(){g(this,u,this.reservas.map(t=>({id:String(t.id??""),fecha:String(t.fecha??""),hora:t.hora==null?void 0:String(t.hora),mesa:t.mesa==null?void 0:String(t.mesa),cliente:t.cliente==null?void 0:String(t.cliente),estado:t.estado==null?void 0:String(t.estado),turno:t.turno==null?void 0:String(t.turno),personas:t.personas==null?void 0:Number(t.personas),notas:t.notas==null?void 0:String(t.notas)}))),this.solicitarRender()},v(n,4,"base",G,e,T),v(n,4,"fecha",Y,e,F),v(n,4,"filtroEstado",U,e,L),v(n,4,"filtroTurno",V,e,q),v(n,4,"reservas",H,e,P),v(n,1,"onReservationsChanged",R,e),v(n,1,"onDateChanged",s,e),v(n,1,"onFilterStateChanged",a,e),v(n,1,"onFilterShiftChanged",i,e),Q(n,e),k(e,"tag","iswc-reservation-board"),k(e,"css",rt),k(e,"shadowInit",{mode:"open",delegatesFocus:!0}),lt(e)})();
