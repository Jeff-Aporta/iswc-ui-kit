// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const log = document.getElementById('log');
const escribir = (e) => {
  const anterior = log.textContent === 'Sin eventos todavia.' ? '' : log.textContent;
  log.textContent = `${anterior}${e.type} ${JSON.stringify(e.detail)}\n`.trim();
};
for (const el of document.querySelectorAll('iswc-btn-ref')) {
  for (const tipo of ['iswc-btn-ref-pick', 'iswc-btn-ref-create', 'iswc-selected-record', 'iswc-change', 'iswc-input']) {
    el.addEventListener(tipo, escribir);
  }
}
