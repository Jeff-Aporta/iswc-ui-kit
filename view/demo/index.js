// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const kit = 'https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@82faba05fdc69e35cc2bd6a63f8ce401b22c81c3/dist/cdn/';
const { iswcLoader: L } = await import(kit + 'core/loader.min.mjs');
await import('../../dist/cdn/iswuLoader.min.mjs?v=lmoa1k');
await import(kit + 'preview/doc-demo-host.min.mjs');
const manifest = new URL('manifest.json', location.href);
fetch(manifest).then((r) => r.json()).then((m) => L.load(...m.map((x) => x.tag))).catch((e) => console.warn('iswu:', e));
await customElements.whenDefined('iswc-doc-demo');
await document.querySelector('iswc-doc-demo').whenReady();
const { montarGaleria } = await import(kit + 'preview/doc-demo-galeria.min.mjs');
await montarGaleria({ manifest, categorias: {} });
await L.cargarDeclarativos();
await L.observar();
