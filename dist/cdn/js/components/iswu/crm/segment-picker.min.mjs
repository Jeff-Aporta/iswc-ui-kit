import{a as ue,b as me,c as v,d as x,e as V,f as o,g as u,h as g,i as s}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as Ee}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-element.min.mjs";import{IswcFormControl as ze}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-form-control.min.mjs";import{prop as L,watch as Se}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/iswc-reactive.min.mjs";import{registrarTerminos as Le}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/localize.min.mjs";import{html as G,repetir as we}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@870bfc7e31f90961d2ece91dd598ff2e6cc4be28/dist/cdn/core/plantilla.min.mjs";var ee=["grupo","segmento","no-inclusivo"],y="no-inclusivo";function h(i){return String(i??"").trim()}function de(i){let n=Number(i);return Number.isFinite(n)?n:0}function $(i){let n=h(i);return ee.includes(n)?n:"grupo"}function J(i){return $(i)===y}function pe(i){let n=i;if(typeof n=="string"){let r=n.trim();if(!r)return[];try{n=JSON.parse(r)}catch{return[]}}if(!Array.isArray(n))return[];let a=[],p=new Set;for(let r of n){if(!r||typeof r!="object")continue;let m=r,l=h(m.id),b=h(m.name??m.nombre);!l&&!b||l&&p.has(l)||(l&&p.add(l),a.push({id:l,name:b,description:h(m.description??m.descripcion),clients:de(m.clients??m.clientes)}))}return a}function ge(i){let n=i;if(typeof n=="string"){let r=n.trim();if(!r)return[];try{n=JSON.parse(r)}catch{return[]}}if(!Array.isArray(n))return[];let a=[],p=new Set;for(let r of n){if(!r||typeof r!="object")continue;let m=r,l=h(m.id),b=h(m.name??m.nombre);!l&&!b||l&&p.has(l)||(l&&p.add(l),a.push({id:l,name:b,criterion:h(m.criterion??m.criterio)}))}return a}function he(i){return{id:h(i.id),name:h(i.nombre),description:h(i.descripcion),clients:de(i.clientes)}}function fe(i){return{id:h(i.id),name:h(i.nombre),criterion:h(i.criterio)}}function Oe(i,n){let a=h(n);return a?i.find(p=>p.id===a)??null:null}function ke(i,n){let a=h(n);return a?i.find(p=>p.id===a)??null:null}function te(i,n){let a=h(n).toLowerCase();return a?i.filter(p=>`${p.name} ${p.description}`.toLowerCase().includes(a)):[...i]}function ie(i,n){let a=h(n).toLowerCase();return a?i.filter(p=>`${p.name} ${p.criterion}`.toLowerCase().includes(a)):[...i]}function ve(i,n,a,p){let r=$(i),m=h(n);if(r===y)return{type:y,id:"",name:"",criterion:""};if(!m)return null;if(r==="grupo"){let b=Oe(a,m);return b?{type:"grupo",id:b.id,name:b.name,criterion:b.description}:null}let l=ke(p,m);return l?{type:"segmento",id:l.id,name:l.name,criterion:l.criterion}:null}var be=":host{--iswc-segment-bg: var(--iswc-bg);--iswc-segment-surface: var(--iswc-bg-elev);--iswc-segment-text: var(--iswc-text);--iswc-segment-muted: var(--iswc-text-soft);--iswc-segment-border: var(--iswc-border);--iswc-segment-radius: var(--iswc-radius-sm);--iswc-segment-accent: var(--iswc-accent);display:block;inline-size:100%;box-sizing:border-box;font-family:var(--iswc-sans, inherit);color:var(--iswc-segment-text)}.base{display:flex;flex-direction:column;gap:.5em;padding:.75em;background:var(--iswc-segment-bg);border:.0625em solid var(--iswc-segment-border);border-radius:var(--iswc-segment-radius)}.criteria{display:flex;flex-wrap:wrap;gap:.5em;margin:0;padding:0;border:0}.legend{padding:0;font-size:.875em;font-weight:600;color:var(--iswc-segment-muted)}.criterion-option{display:flex;align-items:center;gap:.375em;padding:.25em .5em;background:var(--iswc-segment-surface);border:.0625em solid var(--iswc-segment-border);border-radius:var(--iswc-segment-radius);cursor:pointer}.criterion-option:has(input:checked){border-color:var(--iswc-segment-accent)}.criterion-option:has(input:focus-visible){outline:2px solid var(--iswc-segment-accent);outline-offset:1px}.criterion-name{font-size:.9375em}.criterion{margin:0;font-size:.9375em;font-weight:600}.selection{margin:0;font-size:.875em;color:var(--iswc-segment-muted)}.note{margin:0;padding:.5em;font-size:.875em;color:var(--iswc-segment-muted);background:var(--iswc-segment-surface);border-radius:var(--iswc-segment-radius)}.options{display:flex;flex-direction:column;gap:.5em}.search-label{font-size:.8125em;color:var(--iswc-segment-muted)}.search{inline-size:100%;box-sizing:border-box;padding:.375em .5em;font:inherit;color:inherit;background:var(--iswc-segment-surface);border:.0625em solid var(--iswc-segment-border);border-radius:var(--iswc-segment-radius)}.search:focus-visible{outline:2px solid var(--iswc-segment-accent);outline-offset:1px}.list{display:grid;gap:.25em;margin:0;padding:0;list-style:none}.option-label{display:flex;align-items:center;gap:.5em;padding:.375em .5em;background:var(--iswc-segment-surface);border:.0625em solid var(--iswc-segment-border);border-radius:var(--iswc-segment-radius);cursor:pointer}.option-label:has(input:checked){border-color:var(--iswc-segment-accent)}.option-label:has(input:focus-visible){outline:2px solid var(--iswc-segment-accent);outline-offset:1px}.option-name{font-weight:600}.option-detail,.option-criterion{font-size:.8125em;color:var(--iswc-segment-muted)}.empty{margin:0;font-size:.875em;color:var(--iswc-segment-muted)}";(()=>{var m,l,b,re,se,oe,ae,ce,le,c,B,K,Q,W,X,Y,S,w,E,C,z,T,M,I,R,A,t,P,ye,$e,D,H,F,U,q,xe,j,Ge,Ce,_,ne,Re;Le("es",{criterionLegend:"Criterio de audiencia",criterionGroup:"Grupo de clientes",criterionSegment:"Segmento",criterionNone:"No inclusivo",criterionOf:"Criterio:",audienceOf:"Audiencia:",noSelection:"sin elegir",search:"Buscar",noGroups:"No hay grupos de clientes",noSegments:"No hay segmentos",noneNote:"Esta audiencia no incluye a nadie.",clientsOf:Z=>`${Z} ${Z===1?"cliente":"clientes"}`});let i="@der/navegador",n={plural:"grupo_cliente",singular:"grupo_cliente",schema:{columns:{id:{type:"string",pk:!0,length:40},nombre:{type:"string",length:80},descripcion:{type:"string",length:160},clientes:{type:"int"}}}},a={plural:"segmento",singular:"segmento",schema:{columns:{id:{type:"string",pk:!0,length:40},nombre:{type:"string",length:80},criterio:{type:"string",length:160}}}},p=[n,a];class r extends(le=ze,ce=[L({vacio:!0})],ae=[L({enum:ee})],oe=[L({attr:"value",reflect:!1,vacio:!0})],se=[L({reflect:!1})],re=[L({type:"json",reflect:!1})],b=[L({type:"json",reflect:!1})],l=[Se("groups")],m=[Se("segments")],le){constructor(){super(...arguments);v(c,5,this);u(this,t);u(this,B,v(c,8,this,"iswc-segment-picker")),v(c,11,this);u(this,K,v(c,12,this,"grupo")),v(c,15,this);u(this,Q,v(c,16,this,"")),v(c,19,this);u(this,W,v(c,20,this,"")),v(c,23,this);u(this,X,v(c,24,this,[])),v(c,27,this);u(this,Y,v(c,28,this,[])),v(c,31,this);u(this,S,[]);u(this,w,[]);u(this,E,!1);u(this,C,!1);u(this,z,null);u(this,T,"");u(this,M,"grupo");u(this,I,"");u(this,R,null);u(this,A,!1);u(this,H,e=>{let d=e.target,f=$(d.value);s(this,t,q).call(this),f!==$(this.criterion)&&(this.interactuado=!0,this.criterion=f,this.value=f===y?y:"",this.search="",s(this,t,j).call(this))});u(this,F,e=>{let f=e.target.value;s(this,t,q).call(this),!(!f||f===this.value)&&(this.interactuado=!0,this.value=f,s(this,t,j).call(this))});u(this,U,e=>{let d=e.target;s(this,t,q).call(this),this.search=d.value})}onConnected(){o(this,A)||(g(this,A,!0),g(this,T,this.value),g(this,M,$(this.criterion)),g(this,I,this.search)),this.estado("loading",!0),s(this,t,Ge).call(this)}onDisconnected(){g(this,z,null)}actualizado(){super.actualizado(),this.estado("loading",o(this,C)),this.estado("empty",!o(this,S).length&&!o(this,w).length),this.estado("selected",this.selection!=null),this.estado("no-inclusivo",J(this.criterion)),s(this,t,xe).call(this)}onGroupsChanged(){o(this,E)||s(this,t,_).call(this)}onSegmentsChanged(){o(this,E)||s(this,t,_).call(this)}get selection(){if(J(this.criterion))return{type:y,id:"",name:this.t("criterionNone"),criterion:this.t("noneNote")};let e=ve(this.criterion,this.value,o(this,S),o(this,w));return e?{...e}:null}get criterionLabel(){return s(this,t,D).call(this,$(this.criterion))}get groupCount(){return o(this,S).length}get segmentCount(){return o(this,w).length}get visibleGroups(){return te(o(this,S),this.search)}get visibleSegments(){return ie(o(this,w),this.search)}select(e){let d=e.trim();!d||d===this.value||(this.interactuado=!0,this.value=d,s(this,t,j).call(this))}render(){let e=$(this.criterion),d=te(o(this,S),this.search),f=ie(o(this,w),this.search),N=this.selection,O=N?.criterion??"",Ne=O?`${this.t("criterionOf")} ${s(this,t,D).call(this,e)} \xB7 ${O}`:`${this.t("criterionOf")} ${s(this,t,D).call(this,e)}`;return G`
        <div class="base" part="base">
          <fieldset class="criteria" part="criteria">
            <legend class="legend" part="legend">${this.t("criterionLegend")}</legend>
            ${s(this,t,P).call(this,"grupo")}
            ${s(this,t,P).call(this,"segmento")}
            ${s(this,t,P).call(this,y)}
          </fieldset>
          <p class="criterion" part="criterion" role="status" aria-live="polite">${Ne}</p>
          <p class="selection" part="selection">${this.t("audienceOf")} ${N?.name||this.t("noSelection")}</p>
          ${e===y?G`<p class="note" part="note">${this.t("noneNote")}</p>`:G`
              <div class="options" part="options">
                <label class="search-label" part="search-label" for="buscar">${this.t("search")}</label>
                <input
                  id="buscar"
                  class="search"
                  part="search"
                  name="buscar"
                  type="search"
                  .value=${this.search}
                  ?disabled=${this.inhabilitado||this.readonly}
                  @input=${o(this,U)}
                >
                <ul class="list" part="list">
                  ${e==="grupo"?we(d,k=>k.id,k=>s(this,t,ye).call(this,k)):we(f,k=>k.id,k=>s(this,t,$e).call(this,k))}
                </ul>
                <p class="empty" part="empty" ?hidden=${e==="grupo"?d.length>0:f.length>0}>
                  ${e==="grupo"?this.t("noGroups"):this.t("noSegments")}
                </p>
              </div>`}
        </div>`}valorFormulario(){return J(this.criterion)?y:this.value?this.value:null}restablecer(){this.criterion=o(this,M),this.value=o(this,T),this.search=o(this,I),s(this,t,j).call(this)}}c=ue(le),B=new WeakMap,K=new WeakMap,Q=new WeakMap,W=new WeakMap,X=new WeakMap,Y=new WeakMap,S=new WeakMap,w=new WeakMap,E=new WeakMap,C=new WeakMap,z=new WeakMap,T=new WeakMap,M=new WeakMap,I=new WeakMap,R=new WeakMap,A=new WeakMap,t=new WeakSet,P=function(e){return G`
        <label class="criterion-option" part="criterion-option" data-criterion=${e}>
          <input
            class="criterion-input"
            part="criterion-input"
            type="radio"
            name="criterio"
            value=${e}
            ?checked=${$(this.criterion)===e}
            ?disabled=${this.inhabilitado||this.readonly}
            @change=${o(this,H)}
          >
          <span class="criterion-name" part="criterion-name">${s(this,t,D).call(this,e)}</span>
        </label>`},ye=function(e){return G`
        <li class="option" part="option" data-id=${e.id}>
          <label class="option-label" part="option-label">
            <input
              class="option-input"
              part="option-input"
              type="radio"
              name="audiencia"
              value=${e.id}
              ?checked=${this.value===e.id}
              ?disabled=${this.inhabilitado||this.readonly}
              @change=${o(this,F)}
            >
            <span class="option-name" part="option-name">${e.name}</span>
            ${e.clients?G`<span class="option-detail" part="option-detail">${this.t("clientsOf",e.clients)}</span>`:""}
            ${e.description?G`<span class="option-criterion" part="option-criterion">${e.description}</span>`:""}
          </label>
        </li>`},$e=function(e){return G`
        <li class="option" part="option" data-id=${e.id}>
          <label class="option-label" part="option-label">
            <input
              class="option-input"
              part="option-input"
              type="radio"
              name="audiencia"
              value=${e.id}
              ?checked=${this.value===e.id}
              ?disabled=${this.inhabilitado||this.readonly}
              @change=${o(this,F)}
            >
            <span class="option-name" part="option-name">${e.name}</span>
            ${e.criterion?G`<span class="option-criterion" part="option-criterion">${e.criterion}</span>`:""}
          </label>
        </li>`},D=function(e){return e==="segmento"?this.t("criterionSegment"):e===y?this.t("criterionNone"):this.t("criterionGroup")},H=new WeakMap,F=new WeakMap,U=new WeakMap,q=function(){let e=this.shadowRoot?.activeElement;if(!e){g(this,R,null);return}g(this,R,{name:e.name??"",value:e.value??""})},xe=function(){let e=o(this,R);if(g(this,R,null),!e)return;let d=this.shadowRoot;if(!d)return;let f=Array.from(d.querySelectorAll("input"));(f.find(O=>O.name===e.name&&O.value===e.value)??f.find(O=>O.name===e.name))?.focus()},j=function(){let e=this.selection;this.emit("iswc-segment-change",{type:$(this.criterion),id:e?.id??"",name:e?.name??"",criterion:e?.criterion??""})},Ge=async function(){let e=await s(this,t,Re).call(this);if(g(this,z,e),!e){s(this,t,_).call(this);return}await s(this,t,Ce).call(this)},Ce=async function(){let e=o(this,z);if(!e){s(this,t,_).call(this);return}g(this,C,!0),this.solicitarRender();try{let[d,f]=await Promise.all([e.listar(n.plural),e.listar(a.plural)]);(d.length||f.length)&&(g(this,S,d.map(N=>he(N))),g(this,w,f.map(N=>fe(N))),g(this,E,!0))}catch{}g(this,C,!1),this.solicitarRender(),s(this,t,ne).call(this)},_=function(){g(this,S,pe(this.groups)),g(this,w,ge(this.segments)),g(this,C,!1),this.solicitarRender(),s(this,t,ne).call(this)},ne=function(){this.emit("iswc-segment-load",{groups:o(this,S).length,segments:o(this,w).length,criterion:$(this.criterion)})},Re=async function(){if(!this.base)return null;try{let e=await import(i);if(typeof e.crearMotorNavegador!="function")return null;let d=e.crearMotorNavegador({base:this.base,entidades:p});return await d.abrir(),d}catch{return null}},x(c,4,"base",ce,r,B),x(c,4,"criterion",ae,r,K),x(c,4,"value",oe,r,Q),x(c,4,"search",se,r,W),x(c,4,"groups",re,r,X),x(c,4,"segments",b,r,Y),x(c,1,"onGroupsChanged",l,r),x(c,1,"onSegmentsChanged",m,r),me(c,r),V(r,"tag","iswc-segment-picker"),V(r,"css",be),V(r,"shadowInit",{mode:"open",delegatesFocus:!0}),Ee(r)})();
