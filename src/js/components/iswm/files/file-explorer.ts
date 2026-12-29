// @contexto src/js/components/iswm/files/file-explorer.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcReactive, prop, state, watch } from '@jeff-aporta/iswc-base/core/iswc-reactive.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { html, repetir } from '@jeff-aporta/iswc-base/core/plantilla.min.mjs';
import { type Resultado } from '@jeff-aporta/iswc-base/core/schemas.ts';
import { FILE_KINDS, FILE_LAYOUTS, FILE_SORTS, type ExplorerFile, type FileExplorerEventos, type ExplorerKind, type FileLayout, type FileSort } from './schemas.ts';
import { byMonth, readFiles, sizeLabel } from './utils/file-items.js';
import css from 'iswc:css';

registrarTerminos('es', {
  filesLabel: 'Archivos', filesSearch: 'Buscar por nombre', filesAll: 'Todo', filesSort: 'Orden', filesGrid: 'Ver en cuadrícula', filesList: 'Ver en lista',
  filesKind: (k: string) => ({ image: 'Imágenes', sticker: 'Stickers', audio: 'Audios', video: 'Videos', document: 'Documentos' })[k] ?? k,
  filesOrder: (k: string) => ({ newest: 'Más recientes', oldest: 'Más antiguos', largest: 'Más pesados' })[k] ?? k,
  filesSizes: (n: number) => `${n} tamaños`, filesEmpty: 'Aún no hay archivos.', filesNone: 'Ningún archivo coincide.', filesLoading: 'Cargando archivos', filesClose: 'Cerrar la ficha',
  filesOpen: 'Abrir', filesDownload: 'Descargar', filesRemove: 'Borrar', filesSure: '¿Borrar este archivo? No se puede deshacer.', filesKeep: 'Conservar', filesOriginal: 'Original',
});
registrarTerminos('en', {
  filesLabel: 'Files', filesSearch: 'Search by name', filesAll: 'All', filesSort: 'Sort', filesGrid: 'Show as grid', filesList: 'Show as list',
  filesKind: (k: string) => ({ image: 'Images', sticker: 'Stickers', audio: 'Audio', video: 'Videos', document: 'Documents' })[k] ?? k,
  filesOrder: (k: string) => ({ newest: 'Newest', oldest: 'Oldest', largest: 'Largest' })[k] ?? k,
  filesSizes: (n: number) => `${n} sizes`, filesEmpty: 'No files yet.', filesNone: 'No file matches.', filesLoading: 'Loading files', filesClose: 'Close details',
  filesOpen: 'Open', filesDownload: 'Download', filesRemove: 'Delete', filesSure: 'Delete this file? This cannot be undone.', filesKeep: 'Keep', filesOriginal: 'Original',
});

const ICONS: Record<ExplorerKind, string> = { image: 'mdi:image-outline', sticker: 'mdi:sticker-emoji', audio: 'mdi:microphone-outline', video: 'mdi:play-circle-outline', document: 'mdi:file-document-outline' };
/** Cuánto se espera a que la persona termine de escribir. */
const TYPING = 300;

/**
 * `<iswc-file-explorer>` — los archivos guardados, como en una carpeta: ver, buscar, abrir, descargar y borrar.
 *
 *   explorer.files = [{ id: '7', name: 'menu.pdf', mime: 'application/pdf', bytes: 81234, date: '2026-12-27T15:00:00Z', url: '…' }];
 *
 * No pide datos: avisa cuando hacen falta más o cuando cambia la búsqueda, y quien lo usa le pone `files`.
 */
(() => {
  class IswcFileExplorer extends IswcReactive {
    static override tag = 'iswc-file-explorer';
    declare static events: FileExplorerEventos;
    static override css = css;
    static override deps = ['iswc-icon'];

    /** Todos los traídos hasta ahora, en su orden. */
    @prop({ type: 'json', reflect: false }) accessor files: unknown[] = [];
    @prop() accessor label = '';
    /** Quedan más por traer: al llegar al final se piden solos. */
    @prop({ type: 'bool' }) accessor more = false;
    @prop({ type: 'bool' }) accessor loading = false;
    @prop({ enum: FILE_LAYOUTS }) accessor layout: FileLayout = 'grid';
    /** Las clases que se ofrecen en el filtro, separadas por espacios. */
    @prop() accessor kinds = FILE_KINDS.join(' ');

    /** Solo mirar: sin buscador, orden ni filtro. */
    @prop({ type: 'bool' }) accessor browseOnly = false;

    @state() accessor items: ExplorerFile[] = [];
    @state() accessor kind: ExplorerKind | '' = '';
    @state() accessor sort: FileSort = 'newest';
    @state() accessor text = '';
    @state() accessor openId = '';
    @state() accessor asking = false;

    #timer = 0;
    #end: IntersectionObserver | null = null;
    #near = false;

    override onDisconnected(): void {
      clearTimeout(this.#timer);
      this.#end?.disconnect();
      this.#end = null;
    }

    @watch('files')
    onFiles(): void {
      this.items = readFiles(this.files);
      if (this.openId && !this.items.some((f) => f.id === this.openId)) this.#close();
    }

    override actualizado(): void {
      const end = this.shadowRoot?.querySelector('.end');
      if (end && !this.#end) {
        this.#end = new IntersectionObserver(([e]) => {
          this.#near = !!e?.isIntersecting;
          this.#ask();
        }, { rootMargin: '600px' });
        this.#end.observe(end);
      }
      // La página pudo no llenar la pantalla: el observador no vuelve a avisar si el final sigue a la vista.
      this.#ask();
    }

    #ask(): void {
      if (this.#near && this.more && !this.loading) this.emit('iswc-files-more');
    }

    #query(change: { kind?: ExplorerKind | ''; sort?: FileSort; text?: string }): void {
      Object.assign(this, change);
      this.#close();
      this.emit('iswc-files-query', { text: this.text, kind: this.kind, sort: this.sort });
    }

    #typed(e: Event): void {
      const text = (e.target as HTMLInputElement).value.trim();
      clearTimeout(this.#timer);
      this.#timer = setTimeout(() => text !== this.text && this.#query({ text }), TYPING);
    }

    #select(id: string): void {
      if (this.openId === id) return this.#close();
      this.asking = false;
      this.openId = id;
      this.emit('iswc-files-select', { id });
      this.actualizarAhora();
      this.shadowRoot?.querySelector<HTMLElement>('.sheet')?.focus();
    }

    #close(): void {
      const id = this.openId;
      this.openId = '';
      this.asking = false;
      if (!id) return;
      this.actualizarAhora();
      [...(this.shadowRoot?.querySelectorAll<HTMLElement>('.file') ?? [])].find((b) => b.dataset['id'] === id)?.focus();
    }

    #open(e: Event, f: ExplorerFile, url: string): void {
      if (!this.emit('iswc-files-open', { id: f.id, url }, { cancelable: true })) e.preventDefault();
    }

    #remove(id: string): void {
      this.asking = false;
      this.emit('iswc-files-remove', { id });
    }

    #size(bytes: number): string {
      return sizeLabel(bytes, this.lang || document.documentElement.lang || 'es');
    }

    #art(f: ExplorerFile): Resultado {
      return f.thumb ? html`<img src=${f.thumb} alt="" loading="lazy" decoding="async">` : html`<iswc-icon icon=${ICONS[f.kind]}></iswc-icon>`;
    }

    #file(f: ExplorerFile): Resultado {
      const many = f.sizes.length > 1;
      return html`<li><button type="button" class="file" part="file" data-id=${f.id} data-kind=${f.kind} ?data-many=${many} aria-expanded=${String(this.openId === f.id)} @click=${() => this.#select(f.id)}>
        <span class="art" part="art">${this.#art(f)}</span>
        <span class="name">${f.name}</span>
        <span class="meta"><span>${this.#size(f.bytes)}</span><span ?hidden=${!many}>${this.t('filesSizes', f.sizes.length)}</span><span ?hidden=${!f.owner}>${f.owner}</span></span>
      </button></li>`;
    }

    #sheet(f: ExplorerFile): Resultado {
      const lang = this.lang || document.documentElement.lang || 'es';
      const when = Number.isNaN(Date.parse(f.date)) ? '' : new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeStyle: 'short' }).format(new Date(f.date));
      const player = f.kind === 'video' ? html`<video src=${f.url} controls preload="metadata"></video>` : f.kind === 'audio' ? html`<audio src=${f.url} controls preload="none"></audio>` : this.#art(f);
      return html`<aside class="sheet" part="sheet" tabindex="-1" aria-label=${f.name} @keydown=${(e: KeyboardEvent) => e.key === 'Escape' && this.#close()}>
        <button type="button" class="close" aria-label=${this.t('filesClose')} @click=${() => this.#close()}><iswc-icon icon="mdi:close"></iswc-icon></button>
        <div class="view" data-kind=${f.kind}>${player}</div>
        <h3>${f.name}</h3>
        <p class="facts"><span>${this.#size(f.bytes)}</span><span ?hidden=${!when}>${when}</span><span ?hidden=${!f.owner}>${f.owner}</span></p>
        <p class="note" ?hidden=${!f.note}>${f.note}</p>
        <ul class="sizes" ?hidden=${f.sizes.length < 2}>${repetir(f.sizes, (s) => s.name, (s) => html`<li><a href=${s.url} target="_blank" rel="noopener" @click=${(e: Event) => this.#open(e, f, s.url)}><span>${s.name || this.t('filesOriginal')}</span><span class="format">${s.format}</span><span>${s.width ? `${s.width} × ${s.height}` : ''}</span><span>${this.#size(s.bytes)}</span></a></li>`)}</ul>
        <div class="actions" ?hidden=${this.asking}>
          <a class="main" href=${f.url} target="_blank" rel="noopener" ?hidden=${!f.url} @click=${(e: Event) => this.#open(e, f, f.url)}>${this.t('filesOpen')}</a>
          <a href=${f.url} download=${f.name} ?hidden=${!f.url}>${this.t('filesDownload')}</a>
          <button type="button" class="danger" ?hidden=${!f.removable} @click=${() => { this.asking = true; }}>${this.t('filesRemove')}</button>
        </div>
        <div class="sure" role="alert" ?hidden=${!this.asking}><p>${this.t('filesSure')}</p><div class="actions"><button type="button" @click=${() => { this.asking = false; }}>${this.t('filesKeep')}</button><button type="button" class="danger" @click=${() => this.#remove(f.id)}>${this.t('filesRemove')}</button></div></div>
      </aside>`;
    }

    override render(): Resultado {
      const kinds = this.kinds.split(/\s+/).filter((k): k is ExplorerKind => (FILE_KINDS as readonly string[]).includes(k));
      const open = this.items.find((f) => f.id === this.openId);
      const lang = this.lang || document.documentElement.lang || 'es';
      // Por peso no hay meses que valgan: se parte solo cuando el orden es por fecha.
      const groups = this.sort === 'largest' ? [{ key: 'all', label: '', files: this.items }] : byMonth(this.items, lang);
      const empty = !this.items.length && !this.loading && !this.more;
      const next = this.layout === 'grid' ? 'list' : 'grid';
      return html`<section part="base" aria-label=${this.label || this.t('filesLabel')} aria-busy=${String(this.loading)}>
        <div class="bar" part="bar">
          <label class="search" ?hidden=${this.browseOnly}><iswc-icon icon="mdi:magnify"></iswc-icon><input type="search" placeholder=${this.t('filesSearch')} aria-label=${this.t('filesSearch')} @input=${this.#typed}></label>
          <label class="sort" ?hidden=${this.browseOnly}><iswc-icon icon="mdi:sort"></iswc-icon><select aria-label=${this.t('filesSort')} @change=${(e: Event) => this.#query({ sort: (e.target as HTMLSelectElement).value as FileSort })}>${FILE_SORTS.map((s) => html`<option value=${s}>${this.t('filesOrder', s)}</option>`)}</select></label>
          <button type="button" class="layout" aria-label=${this.t(next === 'grid' ? 'filesGrid' : 'filesList')} @click=${() => { this.layout = next; }}><iswc-icon icon=${next === 'grid' ? 'mdi:view-grid-outline' : 'mdi:format-list-bulleted'}></iswc-icon></button>
        </div>
        <div class="kinds" part="kinds" ?hidden=${this.browseOnly || kinds.length < 2}>${(['', ...kinds] as const).map((k) => html`<button type="button" aria-pressed=${String(this.kind === k)} @click=${() => this.kind !== k && this.#query({ kind: k })}>${k ? this.t('filesKind', k) : this.t('filesAll')}</button>`)}</div>
        <div class="body" ?data-open=${!!open}>
          <div class="folder" data-layout=${this.layout}>
            ${repetir(groups, (g) => g.key, (g) => html`<h4 ?hidden=${!g.label}>${g.label}</h4><ul>${repetir(g.files, (f) => f.id, (f) => this.#file(f))}</ul>`)}
            <p class="empty" part="empty" ?hidden=${!empty}><iswc-icon icon="mdi:folder-open-outline"></iswc-icon>${this.t(this.text || this.kind ? 'filesNone' : 'filesEmpty')}</p>
            <div class="wait" ?hidden=${!this.loading} role="status" aria-label=${this.t('filesLoading')}><i></i><i></i><i></i><i></i></div>
            <div class="end" aria-hidden="true"></div>
          </div>
          ${open ? this.#sheet(open) : ''}
        </div>
      </section>`;
    }
  }

  define(IswcFileExplorer, 'IswcFileExplorer');
})();
