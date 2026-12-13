import{f as Z}from"../../../../_chunks/chunk-QXFSKTIB.mjs";import{a as X,b as Y,c as n,d as h,e as R,f as s,g as m,h as v,i as d}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as ft}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as ut,prop as D,watch as N}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as ht}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/localize.min.mjs";import{html as p,repetir as vt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/plantilla.min.mjs";function r(t){return t==null?"":String(t).trim()}function F(t){let a=Number(t);return Number.isFinite(a)?a:0}function ct(t){return{nombre:r(t?.nombre),nit:r(t?.nit),direccion:r(t?.direccion),telefono:r(t?.telefono),correo:r(t?.correo)}}function nt(t){return{nombre:r(t?.nombre),nit:r(t?.nit)}}function dt(t,a){let e=F(t.cantidad),f=F(t.valorUnitario),b=F(t.impuesto),w=t.total===void 0||t.total===null?f*e+b:F(t.total);return{id:r(t.id)||`L${a+1}`,descripcion:r(t.descripcion),cantidad:e,valorUnitario:f,impuesto:b,total:w}}function mt(t){return Array.isArray(t)?t.map((a,e)=>dt(a??{},e)).filter(a=>a.descripcion!==""):[]}function pt(t){let a=0,e=0;for(let f of t)a+=f.valorUnitario*f.cantidad,e+=f.impuesto;return{subtotal:a,impuesto:e,total:a+e}}function C(t){let a=mt(t?.items),e=pt(a);return{id:r(t?.id),comandaId:r(t?.comandaId),tipo:r(t?.tipo),folio:r(t?.folio),cufe:r(t?.cufe),estado:r(t?.estado),emitidaEn:r(t?.emitidaEn),xmlUrl:r(t?.xmlUrl),emisor:ct(t?.emisor),receptor:nt(t?.receptor),items:a,subtotal:t?.subtotal===void 0||t?.subtotal===null?e.subtotal:F(t?.subtotal),impuesto:t?.impuesto===void 0||t?.impuesto===null?e.impuesto:F(t?.impuesto),total:t?.total===void 0||t?.total===null?e.total:F(t?.total)}}function V(t){let a={},e=r(t.folio),f=r(t.cufe),b=r(t.tipo),w=r(t.estado),P=r(t.xml_url),I=r(t.emitida_en),z=r(t.comanda_id);return e&&(a.folio=e),f&&(a.cufe=f),b&&(a.tipo=b),w&&(a.estado=w),P&&(a.xmlUrl=P),I&&(a.emitidaEn=I),z&&(a.comandaId=z),a}function k(t,a){return C({...t,...a})}function U(t){let a=r(t).toLowerCase();return a==="anulado"||a==="anulada"||a==="cancelado"||a==="cancelada"}function tt(t,a){let e=r(a);return e||(t.xmlUrl?t.xmlUrl:t.cufe)}function it(t){return!t.id&&!t.folio&&!t.cufe&&t.items.length===0}var at=":host{--iswc-fiscal-bg: var(--iswc-bg);--iswc-fiscal-surface: var(--iswc-bg-elev);--iswc-fiscal-text: var(--iswc-text);--iswc-fiscal-muted: var(--iswc-text-soft);--iswc-fiscal-border: var(--iswc-border);--iswc-fiscal-radius: var(--iswc-radius-sm);--iswc-fiscal-accent: var(--iswc-accent);--iswc-fiscal-danger: var(--iswc-danger-text, var(--iswc-text));--iswc-fiscal-print-bg: var(--iswc-bg, #ffffff);--iswc-fiscal-print-text: var(--iswc-text, #101010);display:block;inline-size:100%;box-sizing:border-box;font-family:var(--iswc-sans, inherit);color:var(--iswc-fiscal-text)}.base{display:flex;flex-direction:column;gap:.75em;padding:1em;background:var(--iswc-fiscal-bg);border:.0625em solid var(--iswc-fiscal-border);border-radius:var(--iswc-fiscal-radius)}.cabecera{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:1em}.emisor{display:flex;flex-direction:column;gap:.25em}.emisor-nombre{margin:0;font-size:1em;font-weight:600}.emisor-datos,.receptor-datos{display:flex;flex-wrap:wrap;gap:.25em 1em;margin:0;font-size:.8125em}.dato{display:flex;gap:.35em}.dato dt{color:var(--iswc-fiscal-muted)}.dato dd{margin:0}.identidad{display:flex;flex-direction:column;align-items:flex-end;gap:.15em;text-align:end}.tipo{margin:0;font-size:.9375em;font-weight:600}.folio,.cufe,.fecha{display:flex;gap:.35em;margin:0;font-size:.8125em}.folio .etiqueta,.cufe .etiqueta,.fecha .etiqueta{color:var(--iswc-fiscal-muted)}.folio .valor,.cufe .valor,.fecha .valor{font-variant-numeric:tabular-nums;word-break:break-all}.estado{margin:0;padding:.1em .5em;border:.0625em solid var(--iswc-fiscal-border);border-radius:var(--iswc-fiscal-radius);font-size:.75em;font-weight:600}:host(:state(anulado)) .estado{border-color:var(--iswc-fiscal-danger);color:var(--iswc-fiscal-danger)}.receptor{display:flex;flex-direction:column;gap:.25em;padding-top:.5em;border-top:.0625em solid var(--iswc-fiscal-border)}.receptor-titulo{margin:0;font-size:.8125em;font-weight:600;color:var(--iswc-fiscal-muted)}.items{inline-size:100%;border-collapse:collapse;font-size:.8125em}.items th,.items td{padding:.3em .4em;text-align:start;border-bottom:.0625em solid var(--iswc-fiscal-border)}.items th{font-weight:600;color:var(--iswc-fiscal-muted)}.item-cantidad,.item-valor{font-variant-numeric:tabular-nums;text-align:end}.totales{display:flex;flex-direction:column;align-items:flex-end;gap:.2em;margin-inline-start:auto;font-size:.8125em}.total{display:flex;gap:1em}.total .total-etiqueta{color:var(--iswc-fiscal-muted)}.total .total-valor{font-variant-numeric:tabular-nums;min-inline-size:6em;text-align:end}.total-final{font-weight:600}.qr{display:flex;flex-direction:column;align-items:center;gap:.25em;padding-top:.5em;border-top:.0625em solid var(--iswc-fiscal-border)}.qr-caption{margin:0;font-size:.75em;color:var(--iswc-fiscal-muted);word-break:break-all;text-align:center}.aviso{margin:0;font-size:.8125em;font-weight:600;color:var(--iswc-fiscal-danger)}.acciones{display:flex;flex-wrap:wrap;align-items:center;gap:.5em}.acciones[hidden]{display:none!important}.imprimir{background:transparent;color:inherit;font:inherit;padding:.35em .75em;border:.0625em solid var(--iswc-fiscal-border);border-radius:var(--iswc-fiscal-radius);background:var(--iswc-fiscal-surface);color:var(--iswc-fiscal-text);font-family:inherit;font-size:.875em;cursor:pointer}.imprimir:focus-visible{outline:2px solid var(--iswc-fiscal-accent);outline-offset:1px}.vacio{margin:0;font-size:.875em;color:var(--iswc-fiscal-muted);text-align:center}.vacio[hidden]{display:none!important}@media print{:host{color:var(--iswc-fiscal-print-text)}.base{padding:0;background:var(--iswc-fiscal-print-bg);color:var(--iswc-fiscal-print-text);border:0}.acciones{display:none}}";(()=>{var f,b,w,P,I,z,B,G,H,J,K,W,l,S,T,A,M,_,Q,j,o,x,y,E,$,c,et,q,st,L,O,ot,rt,lt;ht("es",{fiscalDocument:"Documento fiscal",fiscalType:"Tipo",fiscalFolio:"Folio",fiscalCufe:"CUFE",fiscalIssuedAt:"Emitido",fiscalStatus:"Estado",fiscalStatusIssued:"Emitido",fiscalStatusVoided:"Anulado",fiscalStatusPending:"Pendiente",fiscalIssuer:"Emisor",fiscalNit:"NIT",fiscalAddress:"Direccion",fiscalPhone:"Telefono",fiscalEmail:"Correo",fiscalReceiver:"Receptor",fiscalItems:"Detalle",fiscalDescription:"Descripcion",fiscalQuantity:"Cantidad",fiscalUnitValue:"Valor unitario",fiscalSubtotal:"Subtotal",fiscalTax:"Impuesto",fiscalTotal:"Total",fiscalPrint:"Imprimir",fiscalEmpty:"No hay documento fiscal",fiscalQrCaption:"Codigo de verificacion",fiscalVoidedNotice:"Este documento esta anulado"});let t="@der/navegador",a={plural:"documento_fiscal",singular:"documento_fiscal",schema:{columns:{id:{type:"string",pk:!0,length:40},comanda_id:{type:"string",length:40},tipo:{type:"string",length:20},folio:{type:"string",length:40},estado:{type:"string",length:20},cufe:{type:"string",length:64},xml_url:{type:"string",length:240},emitida_en:{type:"string",length:40}}}};class e extends(W=ut,K=[D({vacio:!0})],J=[D({type:"json",reflect:!1})],H=[D()],G=[D()],B=[D({type:"num"})],z=[D({type:"bool"})],I=[D()],P=[N("document")],w=[N("qr")],b=[N("currency")],f=[N("decimals")],W){constructor(){super(...arguments);n(l,5,this);m(this,c);m(this,S,n(l,8,this,"iswc-fiscal-documents")),n(l,11,this);m(this,T,n(l,12,this,{})),n(l,15,this);m(this,A,n(l,16,this,"")),n(l,19,this);m(this,M,n(l,20,this,"USD")),n(l,23,this);m(this,_,n(l,24,this,2)),n(l,27,this);m(this,Q,n(l,28,this,!0)),n(l,31,this);m(this,j,n(l,32,this,"")),n(l,35,this);m(this,o,C({}));m(this,x,C({}));m(this,y,{});m(this,E,null);m(this,$,!1)}onConnected(){this.estado("loading",!0),d(this,c,st).call(this)}onDisconnected(){v(this,E,null)}actualizado(){this.estado("loading",s(this,$)),this.estado("empty",this.vacio),this.estado("anulado",U(this.estadoActual))}onDocumentChanged(){v(this,x,C(this.document)),v(this,o,k(s(this,x),s(this,y))),this.solicitarRender()}onQrChanged(){this.solicitarRender()}onCurrencyChanged(){this.solicitarRender()}onDecimalsChanged(){this.solicitarRender()}get documento(){return{...s(this,o),emisor:{...s(this,o).emisor},receptor:{...s(this,o).receptor},items:s(this,o).items.map(i=>({...i}))}}get folio(){return s(this,o).folio}get cufe(){return s(this,o).cufe}get estadoActual(){return s(this,o).estado}get vacio(){return it(s(this,o))}get qrPayload(){return tt(s(this,o),this.qr)}print(){this.emit("iswc-fiscal-document-print",{id:s(this,o).id,folio:s(this,o).folio,cufe:s(this,o).cufe,tipo:s(this,o).tipo});try{window.print?.()}catch{}}async reload(){await d(this,c,L).call(this)}render(){let i=s(this,o),g=this.qrPayload;return p`
        <article class="base" part="base" data-folio=${i.folio} data-cufe=${i.cufe} data-estado=${i.estado}>
          <header class="cabecera" part="cabecera">
            <div class="emisor" part="emisor">
              <slot name="emisor">
                <h2 class="emisor-nombre" part="emisor-nombre">${i.emisor.nombre||this.t("fiscalIssuer")}</h2>
                <dl class="emisor-datos" part="emisor-datos">
                  ${i.emisor.nit?p`<div class="dato" part="dato"><dt>${this.t("fiscalNit")}</dt><dd>${i.emisor.nit}</dd></div>`:""}
                  ${i.emisor.direccion?p`<div class="dato" part="dato"><dt>${this.t("fiscalAddress")}</dt><dd>${i.emisor.direccion}</dd></div>`:""}
                  ${i.emisor.telefono?p`<div class="dato" part="dato"><dt>${this.t("fiscalPhone")}</dt><dd>${i.emisor.telefono}</dd></div>`:""}
                  ${i.emisor.correo?p`<div class="dato" part="dato"><dt>${this.t("fiscalEmail")}</dt><dd>${i.emisor.correo}</dd></div>`:""}
                </dl>
              </slot>
            </div>
            <div class="identidad" part="identidad">
              <p class="tipo" part="tipo">${i.tipo||this.t("fiscalDocument")}</p>
              <p class="folio" part="folio"><span class="etiqueta">${this.t("fiscalFolio")}</span> <span class="valor">${i.folio||"\u2014"}</span></p>
              <p class="cufe" part="cufe"><span class="etiqueta">${this.t("fiscalCufe")}</span> <span class="valor">${i.cufe||"\u2014"}</span></p>
              ${i.emitidaEn?p`<p class="fecha" part="fecha"><span class="etiqueta">${this.t("fiscalIssuedAt")}</span> <span class="valor">${i.emitidaEn}</span></p>`:""}
              ${i.estado?p`<p class="estado" part="estado">${d(this,c,et).call(this)}</p>`:""}
            </div>
          </header>

          ${i.receptor.nombre||i.receptor.nit?p`
            <section class="receptor" part="receptor">
              <h3 class="receptor-titulo">${this.t("fiscalReceiver")}</h3>
              <dl class="receptor-datos" part="receptor-datos">
                ${i.receptor.nombre?p`<div class="dato" part="dato"><dt>${this.t("fiscalIssuer")}</dt><dd>${i.receptor.nombre}</dd></div>`:""}
                ${i.receptor.nit?p`<div class="dato" part="dato"><dt>${this.t("fiscalNit")}</dt><dd>${i.receptor.nit}</dd></div>`:""}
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
              ${vt(i.items,u=>u.id,u=>p`
                <tr class="item" part="item" data-id=${u.id}>
                  <td class="item-descripcion" part="item-descripcion">${u.descripcion}</td>
                  <td class="item-cantidad" part="item-cantidad">${u.cantidad}</td>
                  <td class="item-valor" part="item-valor">${d(this,c,q).call(this,u.valorUnitario)}</td>
                  <td class="item-valor item-total" part="item-valor">${d(this,c,q).call(this,u.total)}</td>
                </tr>`)}
            </tbody>
          </table>

          <div class="totales" part="totales">
            <div class="total" part="total">
              <span class="total-etiqueta" part="total-etiqueta">${this.t("fiscalSubtotal")}</span>
              <span class="total-valor" part="total-valor" data-subtotal=${i.subtotal}>${d(this,c,q).call(this,i.subtotal)}</span>
            </div>
            <div class="total" part="total">
              <span class="total-etiqueta" part="total-etiqueta">${this.t("fiscalTax")}</span>
              <span class="total-valor" part="total-valor" data-impuesto=${i.impuesto}>${d(this,c,q).call(this,i.impuesto)}</span>
            </div>
            <div class="total total-final" part="total">
              <span class="total-etiqueta" part="total-etiqueta">${this.t("fiscalTotal")}</span>
              <span class="total-valor" part="total-valor" data-total=${i.total}>${d(this,c,q).call(this,i.total)}</span>
            </div>
          </div>

          <div class="qr" part="qr">
            ${g?p`<iswc-qrcode value=${g} cell="3" margin="1"></iswc-qrcode>`:""}
            <p class="qr-caption" part="qr-caption">${this.t("fiscalQrCaption")}: ${i.cufe||"\u2014"}</p>
            ${U(i.estado)?p`<p class="aviso" part="aviso" role="status">${this.t("fiscalVoidedNotice")}</p>`:""}
          </div>

          <div class="acciones" part="acciones" ?hidden=${!this.printable}>
            <button class="imprimir" part="imprimir" type="button" @click=${()=>this.print()}>${this.t("fiscalPrint")}</button>
            <slot name="footer"></slot>
          </div>

          <p class="vacio" part="vacio" ?hidden=${!this.vacio}>
            <slot name="empty">${this.t("fiscalEmpty")}</slot>
          </p>
        </article>`}}l=X(W),S=new WeakMap,T=new WeakMap,A=new WeakMap,M=new WeakMap,_=new WeakMap,Q=new WeakMap,j=new WeakMap,o=new WeakMap,x=new WeakMap,y=new WeakMap,E=new WeakMap,$=new WeakMap,c=new WeakSet,et=function(){let i=r(s(this,o).estado).toLowerCase();return U(i)?this.t("fiscalStatusVoided"):i==="pendiente"||i==="pending"?this.t("fiscalStatusPending"):this.t("fiscalStatusIssued")},q=function(i){return Z(i,this.currency,this.locale,this.decimals)},st=async function(){await d(this,c,lt).call(this);let i=await d(this,c,rt).call(this);if(v(this,E,i),!i){d(this,c,O).call(this);return}await d(this,c,L).call(this)},L=async function(){let i=s(this,E);if(!i){d(this,c,O).call(this);return}v(this,$,!0),this.solicitarRender();try{let g=await i.listar(a.plural),u=d(this,c,ot).call(this,g);u&&(v(this,y,V(u)),v(this,o,k(s(this,x),s(this,y))))}catch{}v(this,$,!1),this.solicitarRender(),this.emit("iswc-fiscal-document-load",{id:s(this,o).id,folio:s(this,o).folio,cufe:s(this,o).cufe,estado:s(this,o).estado,tipo:s(this,o).tipo})},O=function(){v(this,x,C(this.document)),v(this,o,k(s(this,x),s(this,y))),v(this,$,!1),this.solicitarRender(),this.emit("iswc-fiscal-document-load",{id:s(this,o).id,folio:s(this,o).folio,cufe:s(this,o).cufe,estado:s(this,o).estado,tipo:s(this,o).tipo})},ot=function(i){if(!i.length)return null;let g=r(this.documentId);return g?i.find(u=>r(u.id)===g)??i[0]??null:i[0]??null},rt=async function(){if(!this.base)return null;try{let i=await import(t);if(typeof i.crearMotorNavegador!="function")return null;let g=i.crearMotorNavegador({base:this.base,entidades:[a]});return await g.abrir(),g}catch{return null}},lt=async function(){if(customElements.get("iswc-qrcode"))return;let i=globalThis.iswcLoader;if(typeof i?.load=="function")try{await i.load("iswc-qrcode")}catch{}},h(l,4,"base",K,e,S),h(l,4,"document",J,e,T),h(l,4,"documentId",H,e,A),h(l,4,"currency",G,e,M),h(l,4,"decimals",B,e,_),h(l,4,"printable",z,e,Q),h(l,4,"qr",I,e,j),h(l,1,"onDocumentChanged",P,e),h(l,1,"onQrChanged",w,e),h(l,1,"onCurrencyChanged",b,e),h(l,1,"onDecimalsChanged",f,e),Y(l,e),R(e,"tag","iswc-fiscal-document-view"),R(e,"css",at),R(e,"shadowInit",{mode:"open",delegatesFocus:!0}),ft(e)})();
