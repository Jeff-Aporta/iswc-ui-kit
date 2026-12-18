// @contexto INDICE.md · src/components/overlays/semantic-search.md
import { crearNodo } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { atributosDe, PropsElement } from '@jeff-aporta/iswc-base/core/props-element.min.mjs';
import { SemanticSearchPropsSchema, type SemanticComando, type SemanticPalette, type SemanticSearchProps } from './schemas.ts';
import './command-palette.js';
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import css from 'iswc:css';

/**
 * <iswc-semantic-search> — búsqueda global: un botón que abre `iswc-command-palette` (Ctrl+K) con orden por significado.
 * No sabe de embeddings ni de ningún API: el consumidor inyecta por `props` el `ranker` (reordena los comandos) y `buscar`
 * (trae resultados extra). Sin ellos, o si fallan, queda el orden léxico de la paleta.
 *
 * Evento: `iswc-select { id, command }` (lo emite la paleta y cruza el shadow).
 * Métodos: open(), close().
 * CSS parts: abrir, texto, atajo.
 */

const Initial: SemanticSearchProps = {
  comandos: [],
  ranker: null,
  buscar: null,
  boton: 'Buscar…',
  etiqueta: 'Buscar',
  atajo: 'Ctrl K',
  hotkey: 'mod+k',
  placeholder: 'Busca lo que necesitas…',
  vacio: 'Nada coincide. Prueba con otras palabras.',
  maxResults: 10,
};

/** Coincidencia léxica: el respaldo cuando hay `buscar` pero no `ranker`. */
const coincide = (c: SemanticComando, q: string): boolean => [c.title, c.hint ?? '', ...(c.keywords ?? [])].join(' ').toLowerCase().includes(q.toLowerCase());

class IswcSemanticSearch extends PropsElement<SemanticSearchProps> {
  static override tag = 'iswc-semantic-search';
  static override css = css;
  static override deps = ['iswc-button', 'iswc-icon'];
  static override observed = atributosDe(Initial);

  #root: ShadowRoot;
  #abrir: HTMLElement | null = null;
  #paleta: SemanticPalette | null = null;

  constructor() {
    super(Initial, SemanticSearchPropsSchema.partial());
    this.#root = this.shadowRoot!;
  }

  open(): void { this.#paleta?.open(); }
  close(): void { this.#paleta?.close(); }

  #ordenar = async (q: string, comandos: SemanticComando[]): Promise<SemanticComando[]> => {
    const { ranker, buscar } = this.props;
    const [ordered, extra] = await Promise.all([
      ranker ? Promise.resolve(ranker(q, comandos)).catch(() => []) : comandos.filter((c) => coincide(c, q)),
      buscar ? buscar(q).catch(() => []) : [],
    ]);
    return [...ordered, ...extra];
  };

  /** La paleta lee sus comandos al conectarse, de un `<script type="application/json">` (texto plano: sin escapar como HTML). */
  #createPalette(): SemanticPalette {
    const { comandos, hotkey, placeholder, vacio, maxResults } = this.props;
    const datos = document.createElement('script');
    datos.type = 'application/json';
    datos.textContent = JSON.stringify(comandos);
    const paleta = crearNodo('iswc-command-palette', { hotkey, placeholder, 'max-results': maxResults, 'empty-text': vacio }, datos) as SemanticPalette;
    paleta.ranker = this.#ordenar;
    return paleta;
  }

  protected override pintar(): void {
    const { boton, etiqueta, atajo } = this.props;
    this.#paleta?.close();
    const abrir = crearNodo(
      'iswc-button',
      { class: 'abrir', part: 'abrir', variant: 'outlined', color: 'neutral', 'aria-label': etiqueta },
      crearNodo('iswc-icon', { slot: 'start', icon: 'mdi:magnify' }),
      crearNodo('span', { class: 'texto', part: 'texto' }, boton),
      atajo ? crearNodo('kbd', { part: 'atajo' }, atajo) : null,
    );
    abrir.addEventListener('iswc-click', () => this.open());
    // Solo se cambian estas dos piezas: vaciar el shadow se llevaría la hoja adoptada.
    this.#abrir?.remove();
    this.#paleta?.remove();
    this.#abrir = abrir;
    this.#paleta = this.#createPalette();
    this.#root.append(abrir, this.#paleta);
  }
}

define(IswcSemanticSearch, 'IswcSemanticSearch');
