// @contexto INDICE.md · src/components/files/file-edit.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { IswcDespachador } from './utils/despachador.js';
import css from 'iswc:css';
import type { FileEditEventos } from './schemas/file-edit.schemas.js';

(() => {
  /**
   * <iswc-file-edit> — la puerta de EDITAR un fichero: elige la hoja interna por el tipo
   * (MIME, nombre o extension) y la monta en su `stage`.
   *
   * Atributos: src, content, type, name, height
   * Events: iswc-load, iswc-error, iswc-change, iswc-dispatch
   */
  class IswcFileEdit extends IswcDespachador {
    static override tag = 'iswc-file-edit';
    declare static events: FileEditEventos;
    static override css = css;
    static override modo: 'view' | 'edit' = 'edit';
  }
  define(IswcFileEdit);
})();
