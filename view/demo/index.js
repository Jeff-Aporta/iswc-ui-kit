// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const kit = 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@183966f3ea3fd7150d8a12d733562f9866600c7a/dist/cdn/';
const { iswcLoader: L } = await import(kit + 'core/loader.min.mjs');
await import('../../dist/cdn/iswuLoader.min.mjs?v=wwqe50');
await import(kit + 'preview/doc-demo-host.min.mjs');
const manifest = new URL('manifest.json', location.href);
fetch(manifest).then((r) => r.json()).then((m) => L.load(...m.map((x) => x.tag))).catch((e) => console.warn('iswu:', e));
await customElements.whenDefined('iswc-doc-demo');
await document.querySelector('iswc-doc-demo').whenReady();
const { montarGaleria } = await import(kit + 'preview/doc-demo-galeria.min.mjs');
await montarGaleria({ manifest, categorias: {} });
await L.cargarDeclarativos();
await L.observar();
