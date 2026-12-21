import{a as N,b as x,d as $,e as Y,f as q,g as C,h as Z,i as V}from"../../../../_chunks/chunk-X5AWSWTI.mjs";import{g as X}from"../../../../_chunks/chunk-EHE2V5QS.mjs";import{a as K,b as W,c as r,d as p,e as y,f as i,g as l,h as f,i as c}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as ct}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@dbb41bcf0dcc9a03932a84d5178c6405c431f957/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as lt,prop as g,watch as E}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@dbb41bcf0dcc9a03932a84d5178c6405c431f957/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as dt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@dbb41bcf0dcc9a03932a84d5178c6405c431f957/dist/cdn/core/localize.min.mjs";import{html as d,repetir as nt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@dbb41bcf0dcc9a03932a84d5178c6405c431f957/dist/cdn/core/plantilla.min.mjs";var tt=":host{--iswc-fiscal-bg: var(--iswc-bg);--iswc-fiscal-surface: var(--iswc-bg-elev);--iswc-fiscal-border: var(--iswc-border);--iswc-fiscal-radius: var(--iswc-radius-sm);--iswc-fiscal-accent: var(--iswc-accent);--iswc-fiscal-print-bg: var(--iswc-bg, oklch(from var(--iswc-color-neutral) 1 0 0));display:block;inline-size:100%;box-sizing:border-box;font-family:var(--iswc-sans, inherit);color:var(--iswc-fiscal-text, var(--iswc-text))}.base{display:flex;flex-direction:column;gap:.75em;padding:1em;background:var(--iswc-fiscal-bg);border:.0625em solid var(--iswc-fiscal-border);border-radius:var(--iswc-fiscal-radius)}.cabecera{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:1em}.emisor{display:flex;flex-direction:column;gap:.25em}.emisor-nombre{margin:0;font-size:1em;font-weight:600}.emisor-datos,.receptor-datos{display:flex;flex-wrap:wrap;gap:.25em 1em;margin:0;font-size:.8125em}.dato{display:flex;gap:.35em}.dato dt{color:var(--iswc-fiscal-muted, var(--iswc-text-soft))}.dato dd{margin:0}.identidad{display:flex;flex-direction:column;align-items:flex-end;gap:.15em;text-align:end}.tipo{margin:0;font-size:.9375em;font-weight:600}.folio,.cufe,.fecha{display:flex;gap:.35em;margin:0;font-size:.8125em}.folio .etiqueta,.cufe .etiqueta,.fecha .etiqueta{color:var(--iswc-fiscal-muted, var(--iswc-text-soft))}.folio .valor,.cufe .valor,.fecha .valor{font-variant-numeric:tabular-nums;word-break:break-all}.estado{margin:0;padding:.1em .5em;border:.0625em solid var(--iswc-fiscal-border);border-radius:var(--iswc-fiscal-radius);font-size:.75em;font-weight:600}:host(:state(anulado)) .estado{border-color:var(--iswc-fiscal-danger, var(--iswc-danger-text, var(--iswc-text)));color:var(--iswc-fiscal-danger, var(--iswc-danger-text, var(--iswc-text)))}.receptor{display:flex;flex-direction:column;gap:.25em;padding-top:.5em;border-top:.0625em solid var(--iswc-fiscal-border)}.receptor-titulo{margin:0;font-size:.8125em;font-weight:600;color:var(--iswc-fiscal-muted, var(--iswc-text-soft))}.items{inline-size:100%;border-collapse:collapse;font-size:.8125em}.items th,.items td{padding:.3em .4em;text-align:start;border-bottom:.0625em solid var(--iswc-fiscal-border)}.items th{font-weight:600;color:var(--iswc-fiscal-muted, var(--iswc-text-soft))}.item-cantidad,.item-valor{font-variant-numeric:tabular-nums;text-align:end}.totales{display:flex;flex-direction:column;align-items:flex-end;gap:.2em;margin-inline-start:auto;font-size:.8125em}.total{display:flex;gap:1em}.total .total-etiqueta{color:var(--iswc-fiscal-muted, var(--iswc-text-soft))}.total .total-valor{font-variant-numeric:tabular-nums;min-inline-size:6em;text-align:end}.total-final{font-weight:600}.qr{display:flex;flex-direction:column;align-items:center;gap:.25em;padding-top:.5em;border-top:.0625em solid var(--iswc-fiscal-border)}.qr-caption{margin:0;font-size:.75em;color:var(--iswc-fiscal-muted, var(--iswc-text-soft));word-break:break-all;text-align:center}.aviso{margin:0;font-size:.8125em;font-weight:600;color:var(--iswc-fiscal-danger, var(--iswc-danger-text, var(--iswc-text)))}.acciones{display:flex;flex-wrap:wrap;align-items:center;gap:.5em}.acciones[hidden]{display:none!important}.imprimir{background:transparent;color:inherit;font:inherit;padding:.35em .75em;border:.0625em solid var(--iswc-fiscal-border);border-radius:var(--iswc-fiscal-radius);background:var(--iswc-fiscal-surface);color:var(--iswc-fiscal-text, var(--iswc-text));font-family:inherit;font-size:.875em;cursor:pointer}.imprimir:focus-visible{outline:.125em solid var(--iswc-fiscal-accent);outline-offset:.0625em}.vacio{margin:0;font-size:.875em;color:var(--iswc-fiscal-muted, var(--iswc-text-soft));text-align:center}.vacio[hidden]{display:none!important}@media print{:host{color:var(--iswc-fiscal-print-text, var(--iswc-text, oklch(from var(--iswc-color-neutral) .173 0 0)))}.base{padding:0;background:var(--iswc-fiscal-print-bg);color:var(--iswc-fiscal-print-text, var(--iswc-text, oklch(from var(--iswc-color-neutral) .173 0 0)));border:0}.acciones{display:none}}";(()=>{var M,I,Q,U,L,_,j,B,O,G,H,J,s,P,z,R,k,D,S,T,a,u,h,b,v,e,it,w,at,A,F,st,et,ot;dt("es",{fiscalDocument:"Documento fiscal",fiscalType:"Tipo",fiscalFolio:"Folio",fiscalCufe:"CUFE",fiscalIssuedAt:"Emitido",fiscalStatus:"Estado",fiscalStatusIssued:"Emitido",fiscalStatusVoided:"Anulado",fiscalStatusPending:"Pendiente",fiscalIssuer:"Emisor",fiscalNit:"NIT",fiscalAddress:"Direccion",fiscalPhone:"Telefono",fiscalEmail:"Correo",fiscalReceiver:"Receptor",fiscalItems:"Detalle",fiscalDescription:"Descripcion",fiscalQuantity:"Cantidad",fiscalUnitValue:"Valor unitario",fiscalSubtotal:"Subtotal",fiscalTax:"Impuesto",fiscalTotal:"Total",fiscalPrint:"Imprimir",fiscalEmpty:"No hay documento fiscal",fiscalQrCaption:"Codigo de verificacion",fiscalVoidedNotice:"Este documento esta anulado"});let rt="@der/navegador";class o extends(J=lt,H=[g({vacio:!0})],G=[g({type:"json",reflect:!1})],O=[g()],B=[g()],j=[g({type:"num"})],_=[g({type:"bool"})],L=[g()],U=[E("document")],Q=[E("qr")],I=[E("currency")],M=[E("decimals")],J){constructor(){super(...arguments);r(s,5,this);l(this,e);l(this,P,r(s,8,this,"iswc-fiscal-documents")),r(s,11,this);l(this,z,r(s,12,this,{})),r(s,15,this);l(this,R,r(s,16,this,"")),r(s,19,this);l(this,k,r(s,20,this,"USD")),r(s,23,this);l(this,D,r(s,24,this,2)),r(s,27,this);l(this,S,r(s,28,this,!0)),r(s,31,this);l(this,T,r(s,32,this,"")),r(s,35,this);l(this,a,$({}));l(this,u,$({}));l(this,h,{});l(this,b,null);l(this,v,!1)}onConnected(){this.estado("loading",!0),c(this,e,at).call(this)}onDisconnected(){f(this,b,null)}actualizado(){this.estado("loading",i(this,v)),this.estado("empty",this.vacio),this.estado("anulado",C(this.estadoActual))}onDocumentChanged(){f(this,u,$(this.document)),f(this,a,q(i(this,u),i(this,h))),this.solicitarRender()}onQrChanged(){this.solicitarRender()}onCurrencyChanged(){this.solicitarRender()}onDecimalsChanged(){this.solicitarRender()}get documento(){return{...i(this,a),emisor:{...i(this,a).emisor},receptor:{...i(this,a).receptor},items:i(this,a).items.map(t=>({...t}))}}get folio(){return i(this,a).folio}get cufe(){return i(this,a).cufe}get estadoActual(){return i(this,a).estado}get vacio(){return V(i(this,a))}get qrPayload(){return Z(i(this,a),this.qr)}print(){this.emit("iswc-fiscal-document-print",{id:i(this,a).id,folio:i(this,a).folio,cufe:i(this,a).cufe,tipo:i(this,a).tipo});try{window.print?.()}catch{}}async reload(){await c(this,e,A).call(this)}render(){let t=i(this,a),m=this.qrPayload;return d`
        <article class="base" part="base" data-folio=${t.folio} data-cufe=${t.cufe} data-estado=${t.estado}>
          <header class="cabecera" part="cabecera">
            <div class="emisor" part="emisor">
              <slot name="emisor">
                <h2 class="emisor-nombre" part="emisor-nombre">${t.emisor.nombre||this.t("fiscalIssuer")}</h2>
                <dl class="emisor-datos" part="emisor-datos">
                  ${t.emisor.nit?d`<div class="dato" part="dato"><dt>${this.t("fiscalNit")}</dt><dd>${t.emisor.nit}</dd></div>`:""}
                  ${t.emisor.direccion?d`<div class="dato" part="dato"><dt>${this.t("fiscalAddress")}</dt><dd>${t.emisor.direccion}</dd></div>`:""}
                  ${t.emisor.telefono?d`<div class="dato" part="dato"><dt>${this.t("fiscalPhone")}</dt><dd>${t.emisor.telefono}</dd></div>`:""}
                  ${t.emisor.correo?d`<div class="dato" part="dato"><dt>${this.t("fiscalEmail")}</dt><dd>${t.emisor.correo}</dd></div>`:""}
                </dl>
              </slot>
            </div>
            <div class="identidad" part="identidad">
              <p class="tipo" part="tipo">${t.tipo||this.t("fiscalDocument")}</p>
              <p class="folio" part="folio"><span class="etiqueta">${this.t("fiscalFolio")}</span> <span class="valor">${t.folio||"\u2014"}</span></p>
              <p class="cufe" part="cufe"><span class="etiqueta">${this.t("fiscalCufe")}</span> <span class="valor">${t.cufe||"\u2014"}</span></p>
              ${t.emitidaEn?d`<p class="fecha" part="fecha"><span class="etiqueta">${this.t("fiscalIssuedAt")}</span> <span class="valor">${t.emitidaEn}</span></p>`:""}
              ${t.estado?d`<p class="estado" part="estado">${c(this,e,it).call(this)}</p>`:""}
            </div>
          </header>

          ${t.receptor.nombre||t.receptor.nit?d`
            <section class="receptor" part="receptor">
              <h3 class="receptor-titulo">${this.t("fiscalReceiver")}</h3>
              <dl class="receptor-datos" part="receptor-datos">
                ${t.receptor.nombre?d`<div class="dato" part="dato"><dt>${this.t("fiscalIssuer")}</dt><dd>${t.receptor.nombre}</dd></div>`:""}
                ${t.receptor.nit?d`<div class="dato" part="dato"><dt>${this.t("fiscalNit")}</dt><dd>${t.receptor.nit}</dd></div>`:""}
              </dl>
            </section>`:""}

          <table class="items" part="items">
            <thead>
              <tr>
                <th scope="col">${this.t("fiscalDescription")}</th>
                <th scope="col">${this.t("fiscalQuantity")}</th>
                <th scope="col">${this.t("fiscalUnitValue")}</th>
                <th scope="col">${this.t("fiscalTotal")}</th>
              </tr>
            </thead>
            <tbody>
              ${nt(t.items,n=>n.id,n=>d`
                <tr class="item" part="item" data-id=${n.id}>
                  <td class="item-descripcion" part="item-descripcion">${n.descripcion}</td>
                  <td class="item-cantidad" part="item-cantidad">${n.cantidad}</td>
                  <td class="item-valor" part="item-valor">${c(this,e,w).call(this,n.valorUnitario)}</td>
                  <td class="item-valor item-total" part="item-valor">${c(this,e,w).call(this,n.total)}</td>
                </tr>`)}
            </tbody>
          </table>

          <div class="totales" part="totales">
            <div class="total" part="total">
              <span class="total-etiqueta" part="total-etiqueta">${this.t("fiscalSubtotal")}</span>
              <span class="total-valor" part="total-valor" data-subtotal=${t.subtotal}>${c(this,e,w).call(this,t.subtotal)}</span>
            </div>
            <div class="total" part="total">
              <span class="total-etiqueta" part="total-etiqueta">${this.t("fiscalTax")}</span>
              <span class="total-valor" part="total-valor" data-impuesto=${t.impuesto}>${c(this,e,w).call(this,t.impuesto)}</span>
            </div>
            <div class="total total-final" part="total">
              <span class="total-etiqueta" part="total-etiqueta">${this.t("fiscalTotal")}</span>
              <span class="total-valor" part="total-valor" data-total=${t.total}>${c(this,e,w).call(this,t.total)}</span>
            </div>
          </div>

          <div class="qr" part="qr">
            ${m?d`<iswc-qrcode value=${m} cell="3" margin="1"></iswc-qrcode>`:""}
            <p class="qr-caption" part="qr-caption">${this.t("fiscalQrCaption")}: ${t.cufe||"\u2014"}</p>
            ${C(t.estado)?d`<p class="aviso" part="aviso" role="status">${this.t("fiscalVoidedNotice")}</p>`:""}
          </div>

          <div class="acciones" part="acciones" ?hidden=${!this.printable}>
            <button class="imprimir" part="imprimir" type="button" @click=${()=>this.print()}>${this.t("fiscalPrint")}</button>
            <slot name="footer"></slot>
          </div>

          <p class="vacio" part="vacio" ?hidden=${!this.vacio}>
            <slot name="empty">${this.t("fiscalEmpty")}</slot>
          </p>
        </article>`}}s=K(J),P=new WeakMap,z=new WeakMap,R=new WeakMap,k=new WeakMap,D=new WeakMap,S=new WeakMap,T=new WeakMap,a=new WeakMap,u=new WeakMap,h=new WeakMap,b=new WeakMap,v=new WeakMap,e=new WeakSet,it=function(){let t=x(i(this,a).estado).toLowerCase();return C(t)?this.t("fiscalStatusVoided"):t==="pendiente"||t==="pending"?this.t("fiscalStatusPending"):this.t("fiscalStatusIssued")},w=function(t){return X(t,this.currency,this.locale,this.decimals)},at=async function(){await c(this,e,ot).call(this);let t=await c(this,e,et).call(this);if(f(this,b,t),!t){c(this,e,F).call(this);return}await c(this,e,A).call(this)},A=async function(){let t=i(this,b);if(!t){c(this,e,F).call(this);return}f(this,v,!0),this.solicitarRender();try{let m=await t.listar(N.plural),n=c(this,e,st).call(this,m);n&&(f(this,h,Y(n)),f(this,a,q(i(this,u),i(this,h))))}catch{}f(this,v,!1),this.solicitarRender(),this.emit("iswc-fiscal-document-load",{id:i(this,a).id,folio:i(this,a).folio,cufe:i(this,a).cufe,estado:i(this,a).estado,tipo:i(this,a).tipo})},F=function(){f(this,u,$(this.document)),f(this,a,q(i(this,u),i(this,h))),f(this,v,!1),this.solicitarRender(),this.emit("iswc-fiscal-document-load",{id:i(this,a).id,folio:i(this,a).folio,cufe:i(this,a).cufe,estado:i(this,a).estado,tipo:i(this,a).tipo})},st=function(t){if(!t.length)return null;let m=x(this.documentId);return m?t.find(n=>x(n.id)===m)??t[0]??null:t[0]??null},et=async function(){if(!this.base)return null;try{let t=await import(rt);if(typeof t.crearMotorNavegador!="function")return null;let m=t.crearMotorNavegador({base:this.base,entidades:[N]});return await m.abrir(),m}catch{return null}},ot=async function(){if(customElements.get("iswc-qrcode"))return;let t=globalThis.iswcLoader;if(typeof t?.load=="function")try{await t.load("iswc-qrcode")}catch{}},p(s,4,"base",H,o,P),p(s,4,"document",G,o,z),p(s,4,"documentId",O,o,R),p(s,4,"currency",B,o,k),p(s,4,"decimals",j,o,D),p(s,4,"printable",_,o,S),p(s,4,"qr",L,o,T),p(s,1,"onDocumentChanged",U,o),p(s,1,"onQrChanged",Q,o),p(s,1,"onCurrencyChanged",I,o),p(s,1,"onDecimalsChanged",M,o),W(s,o),y(o,"tag","iswc-fiscal-document-view"),y(o,"css",tt),y(o,"shadowInit",{mode:"open",delegatesFocus:!0}),ct(o)})();
