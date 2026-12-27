// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const log = document.getElementById('log');
const escribir = (e) => {
  const linea = `${e.type} ${JSON.stringify(e.detail ?? null)}`;
  log.textContent = log.textContent === 'Sin eventos todavia.' ? linea : `${log.textContent}\n${linea}`;
};
for (const tipo of ['iswc-page-change', 'iswc-page-size-change', 'iswc-pager-navigate']) document.addEventListener(tipo, escribir);
