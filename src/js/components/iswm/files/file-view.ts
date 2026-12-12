// @contexto INDICE.md · src/components/files/file-view.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcDespachador } from './utils/despachador.js';
import css from 'iswc:css';
import type { FileViewEventos } from './schemas/file-view.schemas.js';

(() => {
  /**
   * <iswc-file-view> — la puerta de VER un fichero: elige la hoja interna por el tipo
   * (MIME, nombre o extension) y la monta en su `stage`.
   *
   * Atributos: src, content, type, name, height
   * Events: iswc-load, iswc-error, iswc-dispatch
   */
  class IswcFileView extends IswcDespachador {
    static override tag = 'iswc-file-view';
    declare static events: FileViewEventos;
    static override css = css;
    static override modo: 'view' | 'edit' = 'view';
  }
  define(IswcFileView);
})();
