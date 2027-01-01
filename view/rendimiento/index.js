// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
import { porTrozos, ColaDiferida } from '../../dist/cdn/js/rendimiento/carga-diferida.min.mjs?v=6uaogm';
import { atributosImagen, aplicarImagen, srcsetDe } from '../../dist/cdn/js/rendimiento/imagen-perezosa.min.mjs?v=5vxafs';
import { importarEnReposo } from '../../dist/cdn/js/rendimiento/bundle.min.mjs?v=6mtjhw';
const listo = () => document.documentElement.setAttribute('data-app-ready', '');
const watchdog = setTimeout(listo, 8000);
const registrar = (texto) => {
  const li = document.createElement('li');
  li.textContent = texto;
  document.getElementById('registro').prepend(li);
};
try {
  const L = globalThis.iswcLoader;
  if (L?.load) await L.load('iswc-theme-img');
  if (L?.load) await L.load('iswc-figure');
  let tareasLargas = 0;
  let totalLargo = 0;
  if (typeof PerformanceObserver === 'function') {
    const observador = new PerformanceObserver((lista) => {
      for (const tarea of lista.getEntries()) {
        tareasLargas += 1;
        totalLargo += tarea.duration;
      }
      document.getElementById('tareas').textContent = String(tareasLargas);
      document.getElementById('duracion').textContent = `${Math.round(totalLargo)} ms`;
    });
    observador.observe({ type: 'longtask', buffered: true });
  }
  const cola = new ColaDiferida();
  const tarjetas = Array.from({ length: 200 }, (_v, i) => i);
  const caja = document.getElementById('tarjetas');
  const pintar = (indice) => {
    const article = document.createElement('article');
    article.className = 'tarjeta';
    const titulo = document.createElement('h3');
    titulo.textContent = `Ficha ${indice + 1}`;
    const texto = document.createElement('p');
    texto.textContent = `Pintada por trozos, la ${indice + 1} de 200.`;
    article.append(titulo, texto);
    caja.append(article);
  };
  const t0 = performance.now();
  await porTrozos(tarjetas, pintar, { presupuesto: 8 });
  const ms = Math.round(performance.now() - t0);
  document.getElementById('pintadas').textContent = String(caja.childElementCount);
  document.getElementById('ms').textContent = `${ms} ms`;
  registrar(`200 tarjetas pintadas por trozos en ${ms} ms`);
  const imagenes = document.getElementById('imagenes');
  const base = '../../src/assets/iconify/mdi/cupcake.svg';
  for (let i = 0; i < 6; i++) {
    const img = document.createElement('img');
    img.alt = `Icono ${i + 1}`;
    img.width = 48;
    img.height = 48;
    aplicarImagen(img, base, { lcp: i === 0, anchos: [] });
    imagenes.append(img);
  }
  document.getElementById('srcset').textContent = srcsetDe('img/foto.webp');
  registrar('Seis imágenes: la primera es la del LCP (eager, fetchpriority=high)');
  await cola.agregar(async () => {
    const modulo = await importarEnReposo(() => import('../../dist/cdn/js/components/iswm/media/figure.min.mjs?v=ocvx73'));
    document.getElementById('reposo').textContent = modulo ? 'módulo cargado en reposo' : 'módulo vacío';
    registrar('El módulo de la figura se importó en un rato libre del hilo');
  }, 'reposo');
  document.documentElement.dataset.rendimientoReady = '1';
  listo();
} catch (error) {
  document.getElementById('error').textContent = String(error);
  listo();
} finally {
  clearTimeout(watchdog);
}
