// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
const ready = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(ready, 8000);

const PRODUCTS = Array.from({ length: 23 }, (_, i) => ({ name: (i % 2 ? 'Bebida ' : 'Hamburguesa ') + (i + 1), kind: i % 2 ? 'drink' : 'burger', price: 1000 * (i + 1) }));

/** La consulta de mentira: hace lo que haría el API con lo que pide el componente. */
function ask({ q, filters, sort, page }) {
  const on = (id) => (filters[id]?.active ? filters[id] : { value: '', to: '' });
  const [kind, price] = [on('kind'), on('price')];
  const found = PRODUCTS.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) && (!kind.value || p.kind === kind.value)
    && (!price.value || p.price >= Number(price.value)) && (!price.to || p.price <= Number(price.to)));
  if (sort) found.sort((a, b) => (sort.startsWith('-') ? b.price - a.price : a.price - b.price));
  return { total: found.length, items: found.slice((page - 1) * 5, page * 5) };
}

try {
  const query = document.querySelector('#query');
  const show = () => {
    const { total, items } = ask(query.value);
    query.total = total;
    document.querySelector('#items').replaceChildren(...items.map((p) => {
      const li = document.createElement('li');
      li.append(p.name, ' ', Object.assign(document.createElement('strong'), { textContent: '$ ' + p.price }));
      return li;
    }));
  };
  const L = globalThis.iswcLoader;
  if (L?.load) {
    await L.cargarDeclarativos();
    for (const tag of ['iswc-list-query', 'iswc-theme-toggle']) await L.load(tag);
    await L.observar();
  }
  await customElements.whenDefined('iswc-list-query');
  query.fields = [{ id: 'kind', label: 'Categoría', kind: 'select', options: [{ value: 'burger', label: 'Hamburguesas' }, { value: 'drink', label: 'Bebidas' }] }, { id: 'price', label: 'Precio', kind: 'range' }];
  query.sorts = [{ id: 'price', label: 'Precio', up: 'de menor a mayor', down: 'de mayor a menor' }];
  query.addEventListener('iswc-list-query-change', show);
  show();
  document.documentElement.dataset.listQueryReady = '1';
  ready();
} catch (error) {
  document.querySelector('#error').textContent = String(error);
  ready();
} finally {
  clearTimeout(watchdog);
}
