// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const L = globalThis.iswcLoader;
await L.cargarDeclarativos();
await L.observar();
const root = document.documentElement;
const current = document.getElementById('actual');
const catalog = () => JSON.parse(document.querySelector('.iswc-pie iswc-palette-selector')?.getAttribute('palettes') ?? '[]');
const showCurrent = () => {
  current.textContent = catalog().find((palette) => palette.value === root.dataset.palette)?.label ?? root.dataset.palette;
};
const move = (step) => {
  const palettes = catalog();
  if (!palettes.length) return;
  const index = palettes.findIndex((palette) => palette.value === root.dataset.palette);
  document.querySelector('.iswc-pie iswc-palette-selector').value = palettes[(index + step + palettes.length) % palettes.length].value;
};
document.getElementById('anterior').addEventListener('click', () => move(-1));
document.getElementById('siguiente').addEventListener('click', () => move(1));
new MutationObserver(showCurrent).observe(root, { attributes: true, attributeFilter: ['data-palette'] });
new MutationObserver(showCurrent).observe(document.querySelector('.iswc-pie iswc-palette-selector'), { attributes: true, attributeFilter: ['palettes'] });
showCurrent();
root.setAttribute('data-app-ready', '');
