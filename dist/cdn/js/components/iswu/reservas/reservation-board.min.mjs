import{e as W,g as X}from"../../../../_chunks/chunk-4PXOH6BB.mjs";import"../../../../_chunks/chunk-LG2NRZWY.mjs";import{a as O,b as Q,c as d,d as v,e as k,f,g as h,h as g,i as l}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as le}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@f71699fd4258d3d4dfdffa8f0b96e1940c067915/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as de,prop as E,watch as z}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@f71699fd4258d3d4dfdffa8f0b96e1940c067915/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as fe}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@f71699fd4258d3d4dfdffa8f0b96e1940c067915/dist/cdn/core/localize.min.mjs";import{html as $,repetir as N}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@f71699fd4258d3d4dfdffa8f0b96e1940c067915/dist/cdn/core/plantilla.min.mjs";function Z(){let t=new Date,i=String(t.getMonth()+1).padStart(2,"0"),a=String(t.getDate()).padStart(2,"0");return`${t.getFullYear()}-${i}-${a}`}function _(t,i){return i?t.filter(a=>(a.fecha??"")===i):[...t]}function B(t){return[...t].sort((i,a)=>{let s=(i.hora??"").trim(),R=(a.hora??"").trim();return s!==R?s<R?-1:1:(i.cliente??"").localeCompare(a.cliente??"","es")})}function I(t,i){let a=i.trim().toLowerCase();return a?t.filter(s=>(s.estado??"").trim().toLowerCase()===a):[...t]}function ee(t,i){let a=i.trim().toLowerCase();return a?t.filter(s=>(s.turno??"").trim().toLowerCase()===a):[...t]}function te(t){let i=[];for(let a of t){let s=(a.estado??"").trim();s&&(i.includes(s)||i.push(s))}return i.sort((a,s)=>a.localeCompare(s,"es"))}function ie(t){let i=[];for(let a of t){let s=(a.turno??"").trim();s&&(i.includes(s)||i.push(s))}return i.sort((a,s)=>a.localeCompare(s,"es"))}function S(t){let i=t.trim();return i?i.charAt(0).toUpperCase()+i.slice(1):""}function H(t,i){if(!t)return"";let a=new Date(`${t}T00:00:00`);return Number.isNaN(a.getTime())?t:a.toLocaleDateString(i,{weekday:"long",day:"numeric",month:"long"})}function ae(t,i,a){return t.map(s=>s.id===i?{...s,estado:a}:s)}var re=":host{--iswc-reservation-bg: var(--iswc-bg);--iswc-reservation-surface: var(--iswc-bg-elev);--iswc-reservation-text: var(--iswc-text);--iswc-reservation-muted: var(--iswc-text-soft);--iswc-reservation-border: var(--iswc-border);--iswc-reservation-radius: var(--iswc-radius-sm);--iswc-reservation-accent: var(--iswc-color-brand);--iswc-reservation-ok: var(--iswc-color-success);--iswc-reservation-warn: var(--iswc-color-warning);--iswc-reservation-ko: var(--iswc-color-danger);display:block;inline-size:100%;box-sizing:border-box;font-family:var(--iswc-sans, inherit);color:var(--iswc-reservation-text)}.base{display:flex;flex-direction:column;gap:.75em;padding:.75em;background:var(--iswc-reservation-bg);border:.0625em solid var(--iswc-reservation-border);border-radius:var(--iswc-reservation-radius)}.cabecera{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.5em}.titulo{margin:0;font-size:1.05em;font-weight:600}.conteo{font-size:.8125em;color:var(--iswc-reservation-muted)}.filtros{display:flex;flex-wrap:wrap;align-items:center;gap:.75em}.filtro{display:inline-flex;align-items:center;gap:.375em;font-size:.8125em;color:var(--iswc-reservation-muted)}.filtro-control{font:inherit;color:var(--iswc-reservation-text);background:var(--iswc-reservation-surface);border:.0625em solid var(--iswc-reservation-border);border-radius:var(--iswc-reservation-radius);padding:.25em .375em}.filtro-control:focus-visible{outline:.125em solid var(--iswc-reservation-accent);outline-offset:.0625em}.fecha{margin:0;font-size:.8125em;color:var(--iswc-reservation-muted)}.lista{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:.25em}.fila-boton{padding:.375em .5em;border:.0625em solid var(--iswc-reservation-border);background:transparent;color:inherit;font:inherit;display:flex;flex-wrap:wrap;align-items:baseline;gap:.5em;inline-size:100%;text-align:start;background:var(--iswc-reservation-surface)}.fila-boton:hover{border-color:var(--iswc-reservation-accent)}.fila-boton:focus-visible{outline:.125em solid var(--iswc-reservation-accent);outline-offset:.0625em}.fila-hora{font-variant-numeric:tabular-nums;font-weight:600}.fila-cliente{font-weight:500}.fila-mesa,.fila-personas{font-size:.8125em;color:var(--iswc-reservation-muted)}.fila-estado{margin-inline-start:auto;font-size:.75em;padding:.125em .5em;border-radius:999em;border:.0625em solid var(--iswc-reservation-border);color:var(--iswc-reservation-muted)}.fila-estado[data-estado=confirmada]{color:var(--iswc-reservation-ok);border-color:var(--iswc-reservation-ok)}.fila-estado[data-estado=pendiente]{color:var(--iswc-reservation-warn);border-color:var(--iswc-reservation-warn)}.fila-estado[data-estado=cancelada],.fila-estado[data-estado=anulada]{color:var(--iswc-reservation-ko);border-color:var(--iswc-reservation-ko)}.vacio{margin:0;font-size:.875em;color:var(--iswc-reservation-muted)}.ficha{display:flex;flex-direction:column;gap:.5em;padding:.75em;background:var(--iswc-reservation-surface);border:.0625em solid var(--iswc-reservation-accent);border-radius:var(--iswc-reservation-radius)}.ficha-cabecera{display:flex;align-items:center;justify-content:space-between;gap:.5em}.ficha-titulo{margin:0;font-size:1em;font-weight:600}.ficha-titulo:focus-visible{outline:.125em solid var(--iswc-reservation-accent);outline-offset:.0625em}.ficha-cerrar{padding:.125em .375em;border:.0625em solid var(--iswc-reservation-border);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-reservation-radius);font-size:.875em;line-height:1}.ficha-cerrar:focus-visible{outline:.125em solid var(--iswc-reservation-accent);outline-offset:.0625em}.ficha-datos{display:grid;grid-template-columns:repeat(auto-fit,minmax(8em,1fr));gap:.5em;margin:0}.ficha-etiqueta{font-size:.75em;color:var(--iswc-reservation-muted)}.ficha-valor{margin:0}.ficha-notas{margin:0;font-size:.875em;color:var(--iswc-reservation-muted)}.ficha-acciones{display:flex;flex-wrap:wrap;gap:.5em}.ficha-accion{padding:.25em .625em;border:.0625em solid var(--iswc-reservation-border);background:transparent;color:inherit;font:inherit;border-radius:var(--iswc-reservation-radius);font-size:.875em}.ficha-accion:hover{border-color:var(--iswc-reservation-accent)}.ficha-accion:focus-visible{outline:.125em solid var(--iswc-reservation-accent);outline-offset:.0625em}.ficha-accion[disabled]{opacity:.6;pointer-events:none}";(()=>{var i,a,s,R,j,V,U,Y,G,J,n,F,T,P,q,L,u,m,x,y,r,se,oe,b,D,A,ne,M;fe("es",{agenda:"Agenda de reservas",estado:"Estado",turno:"Turno",todos:"Todos",sinReservas:"No hay reservas para este d\xEDa",sinCliente:"Sin cliente",sinDato:"Sin dato",personasEtiqueta:"Personas",personas:w=>`${w} ${w===1?"persona":"personas"}`,resumen:(w,C)=>`${w} de ${C} reservas`,abrirReserva:(w,C)=>`Abrir la ficha de ${w} (${C})`,fichaTitulo:"Ficha de la reserva",cliente:"Cliente",fecha:"Fecha",hora:"Hora",mesa:"Mesa",notas:"Notas",cerrarFicha:"Cerrar la ficha",confirmar:"Confirmar",cancelar:"Cancelar la reserva",reservaConfirmada:"Reserva confirmada",reservaCancelada:"Reserva cancelada"});class t extends(J=de,G=[E({vacio:!0})],Y=[E()],U=[E()],V=[E()],j=[E({type:"json",reflect:!1})],R=[z("reservas")],s=[z("fecha")],a=[z("filtroEstado")],i=[z("filtroTurno")],J){constructor(){super(...arguments);d(n,5,this);h(this,r);h(this,F,d(n,8,this,"iswc-reservation-board")),d(n,11,this);h(this,T,d(n,12,this,"")),d(n,15,this);h(this,P,d(n,16,this,"")),d(n,19,this);h(this,q,d(n,20,this,"")),d(n,23,this);h(this,L,d(n,24,this,[])),d(n,27,this);h(this,u,[]);h(this,m,"");h(this,x,!1);h(this,y,!1)}onConnected(){g(this,y,!0),this.estado("loading",!0),l(this,r,ne).call(this),this.shadowRoot?.addEventListener("keydown",e=>{e.key==="Escape"&&f(this,m)&&this.cerrarFicha()})}actualizado(){this.estado("loading",f(this,y)),this.estado("empty",this.reservasVisibles.length===0),this.estado("selected",!!f(this,m))}onReservasChanged(){f(this,x)||l(this,r,M).call(this)}onFechaChanged(){l(this,r,A).call(this),this.solicitarRender()}onFiltroEstadoChanged(){this.solicitarRender()}onFiltroTurnoChanged(){this.solicitarRender()}get reservasDelDia(){return B(_(f(this,u),l(this,r,D).call(this)))}get reservasVisibles(){let e=I(this.reservasDelDia,this.filtroEstado);return ee(e,this.filtroTurno)}get ficha(){return f(this,m)?f(this,u).find(e=>e.id===f(this,m))??null:null}get total(){return this.reservasDelDia.length}get dia(){return l(this,r,D).call(this)}abrirReserva(e){let c=f(this,u).find(p=>p.id===e);c&&(g(this,m,e),this.solicitarRender(),this.actualizacionCompleta.then(()=>{this.shadowRoot?.getElementById("ficha-titulo")?.focus()}),this.emit("iswc-reservation-open",{id:e,reserva:c}))}cerrarFicha(){let e=f(this,m);e&&(l(this,r,A).call(this),this.emit("iswc-reservation-close",{id:e}))}cambiarEstado(e,c){!e||!c||(g(this,u,ae(f(this,u),e,c)),this.solicitarRender(),this.emit("iswc-reservation-change",{id:e,estado:c}),this.base&&X(this.base,e,c))}render(){let e=this.reservasVisibles,c=this.ficha,p=l(this,r,D).call(this);return $`
        <div class="base" part="base">
          <header class="cabecera" part="cabecera">
            <h3 class="titulo" part="titulo">${this.t("agenda")}</h3>
            <span class="conteo" part="conteo" aria-live="polite">${this.t("resumen",e.length,this.total)}</span>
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
                ${N(te(this.reservasDelDia),o=>o,o=>$`<option value=${o}>${S(o)}</option>`)}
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
                ${N(ie(this.reservasDelDia),o=>o,o=>$`<option value=${o}>${o}</option>`)}
              </select>
            </label>
            <p class="fecha" part="fecha">${H(p,this.locale)}</p>
          </div>
          <ul class="lista" part="lista">
            ${N(e,o=>o.id,o=>l(this,r,se).call(this,o))}
          </ul>
          <p class="vacio" part="vacio" ?hidden=${e.length>0}>${this.t("sinReservas")}</p>
          ${c?l(this,r,oe).call(this,c):""}
        </div>`}}n=O(J),F=new WeakMap,T=new WeakMap,P=new WeakMap,q=new WeakMap,L=new WeakMap,u=new WeakMap,m=new WeakMap,x=new WeakMap,y=new WeakMap,r=new WeakSet,se=function(e){let c=(e.estado??"").trim(),p=(e.cliente??"").trim()||this.t("sinCliente"),o=(e.hora??"").trim(),ce=(e.mesa??"").trim(),K=e.personas??0;return $`
        <li class="fila" part="fila" data-id=${e.id} data-estado=${c}>
          <button
            class="fila-boton"
            part="fila-boton"
            type="button"
            aria-label=${this.t("abrirReserva",p,o||this.t("sinDato"))}
            @click=${()=>this.abrirReserva(e.id)}
          >
            <span class="fila-hora" part="fila-hora">${o}</span>
            <span class="fila-cliente" part="fila-cliente">${p}</span>
            <span class="fila-mesa" part="fila-mesa">${ce}</span>
            <span class="fila-personas" part="fila-personas">${K?this.t("personas",K):""}</span>
            <span class="fila-estado" part="fila-estado" data-estado=${c}>${S(c)}</span>
          </button>
        </li>`},oe=function(e){let c=(e.estado??"").trim(),p=(e.cliente??"").trim()||this.t("sinCliente"),o=c.toLowerCase()==="confirmada";return $`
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
            ${l(this,r,b).call(this,this.t("fecha"),H(e.fecha??"",this.locale)||this.t("sinDato"))}
            ${l(this,r,b).call(this,this.t("hora"),(e.hora??"").trim()||this.t("sinDato"))}
            ${l(this,r,b).call(this,this.t("mesa"),(e.mesa??"").trim()||this.t("sinDato"))}
            ${l(this,r,b).call(this,this.t("turno"),(e.turno??"").trim()||this.t("sinDato"))}
            ${l(this,r,b).call(this,this.t("estado"),S(c)||this.t("sinDato"))}
            ${l(this,r,b).call(this,this.t("personasEtiqueta"),e.personas?this.t("personas",e.personas):this.t("sinDato"))}
          </dl>
          ${e.notas?$`<p class="ficha-notas" part="ficha-notas">${e.notas}</p>`:""}
          <div class="ficha-acciones" part="ficha-acciones">
            <button
              class="ficha-accion"
              part="ficha-accion"
              type="button"
              ?disabled=${o}
              @click=${()=>this.cambiarEstado(e.id,"confirmada")}
            >${this.t("confirmar")}</button>
            <button
              class="ficha-accion"
              part="ficha-accion"
              type="button"
              @click=${()=>this.cambiarEstado(e.id,"cancelada")}
            >${this.t("cancelar")}</button>
          </div>
        </section>`},b=function(e,c){return $`
        <div class="ficha-dato" part="ficha-dato">
          <dt class="ficha-etiqueta" part="ficha-etiqueta">${this.t(e)}</dt>
          <dd class="ficha-valor" part="ficha-valor">${c}</dd>
        </div>`},D=function(){return this.fecha.trim()||Z()},A=function(){g(this,m,""),this.solicitarRender()},ne=async function(){let e=this.base?await W(this.base):[];e.length?(g(this,u,e),g(this,x,!0)):l(this,r,M).call(this),g(this,y,!1),this.solicitarRender(),this.emit("iswc-reservation-load",{fecha:l(this,r,D).call(this),total:this.total})},M=function(){g(this,u,this.reservas.map(e=>({id:String(e.id??""),fecha:String(e.fecha??""),hora:e.hora==null?void 0:String(e.hora),mesa:e.mesa==null?void 0:String(e.mesa),cliente:e.cliente==null?void 0:String(e.cliente),estado:e.estado==null?void 0:String(e.estado),turno:e.turno==null?void 0:String(e.turno),personas:e.personas==null?void 0:Number(e.personas),notas:e.notas==null?void 0:String(e.notas)}))),this.solicitarRender()},v(n,4,"base",G,t,F),v(n,4,"fecha",Y,t,T),v(n,4,"filtroEstado",U,t,P),v(n,4,"filtroTurno",V,t,q),v(n,4,"reservas",j,t,L),v(n,1,"onReservasChanged",R,t),v(n,1,"onFechaChanged",s,t),v(n,1,"onFiltroEstadoChanged",a,t),v(n,1,"onFiltroTurnoChanged",i,t),Q(n,t),k(t,"tag","iswc-reservation-board"),k(t,"css",re),k(t,"shadowInit",{mode:"open",delegatesFocus:!0}),le(t)})();
