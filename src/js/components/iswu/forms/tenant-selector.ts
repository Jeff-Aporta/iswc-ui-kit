// @contexto INDICE.md · src/components/forms/tenant-selector.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { crearNodo } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { atributosDe, PropsElement } from '@jeff-aporta/iswc-base/core/props-element.min.mjs';
import { TenantSelectorPropsSchema } from './schemas/tenant-selector.schemas.js';
import type {
  TenantChangeDetail,
  TenantOpcion,
  TenantSelectEl,
  TenantSelectorEventos,
  TenantSelectorProps,
} from './schemas/tenant-selector.schemas.js';
import './select.js';
import '../navigation/breadcrumb.js';
import '../navigation/breadcrumb-item.js';
import css from 'iswc:css';

/**
 * <iswc-tenant-selector> — selector del cliente activo en apps con varios clientes (empresa, organización, espacio).
 * Solo elige: quien lo usa guarda la elección al oír `iswc-tenant-change { id }`.
 *
 * Con jerarquía (las opciones con `padreId`): muestra el camino del nodo activo (cadena → zona → local)
 * y dice qué datos cambian con él (el `alcance` de la opción). Ambos se pueden esconder con `jerarquia` y `alcance`.
 *
 * CSS parts: contenedor, selector, jerarquia, alcance, sin-opciones.
 */

registrarTerminos('es', { jerarquia: 'Jerarquía', alcanceDatos: 'Alcance de datos' });

const INICIAL: TenantSelectorProps = {
  opciones: [],
  activa: null,
  icono: 'mdi:domain',
  etiqueta: 'Cliente activo',
  sinOpciones: 'Sin opciones',
  jerarquia: 'auto',
  alcance: 'auto',
  tituloJerarquia: '',
  tituloAlcance: '',
};

/** Un nodo de la jerarquía con su profundidad y su camino (raíz → nodo). */
type NodoJerarquia = { opcion: TenantOpcion; profundidad: number; camino: TenantOpcion[] };

class IswcTenantSelector extends PropsElement<TenantSelectorProps> {
  static override tag = 'iswc-tenant-selector';
  declare static events: TenantSelectorEventos;
  static override css = css;
  static override deps = ['iswc-tag', 'iswc-icon'];
  static override observed = atributosDe(INICIAL);

  #root: ShadowRoot;

  constructor() {
    super(INICIAL, TenantSelectorPropsSchema.partial());
    this.#root = this.shadowRoot!;
  }

  #cambiar = (e: Event): void => {
    const valor = (e.target as TenantSelectEl).value;
    const { opciones, activa } = this.props;
    const opcion = opciones.find((o) => String(o.id) === valor);
    if (!opcion || String(activa) === valor) return;
    const nodos = this.#jerarquia();
    const nodo = nodos.get(String(opcion.id));
    emit<TenantChangeDetail>(this, 'iswc-tenant-change', {
      id: opcion.id,
      jerarquia: nodo ? nodo.camino.map((n) => n.nombre) : undefined,
      alcance: opcion.alcance,
    });
  };

  /** La jerarquía de las opciones: id → nodo con su profundidad y su camino (raíz → nodo). */
  #jerarquia(): Map<string, NodoJerarquia> {
    const opciones = this.props.opciones;
    const porId = new Map(opciones.map((o) => [String(o.id), o]));
    const nodos = new Map<string, NodoJerarquia>();
    const resolver = (id: string, vistos: Set<string>): NodoJerarquia | null => {
      const guardado = nodos.get(id);
      if (guardado) return guardado;
      const opcion = porId.get(id);
      if (!opcion || vistos.has(id)) return null;
      const padre = opcion.padreId == null ? undefined : porId.get(String(opcion.padreId));
      const padreNodo = padre ? resolver(String(padre.id), new Set([...vistos, id])) : null;
      const nodo: NodoJerarquia = {
        opcion,
        profundidad: padreNodo ? padreNodo.profundidad + 1 : 0,
        camino: padreNodo ? [...padreNodo.camino, opcion] : [opcion],
      };
      nodos.set(id, nodo);
      return nodo;
    };
    for (const opcion of opciones) resolver(String(opcion.id), new Set());
    return nodos;
  }

  /** La opción activa (o la primera, si no hay ninguna activa). */
  #activa(opciones: TenantOpcion[], nodos: Map<string, NodoJerarquia>): NodoJerarquia | null {
    const id = String(this.props.activa ?? opciones[0]!.id);
    return nodos.get(id) ?? null;
  }

  /** La etiqueta de la opción en el desplegable: con la sangría de su nivel en la jerarquía. */
  #etiqueta(nodo: NodoJerarquia): string {
    const sangria = '— '.repeat(nodo.profundidad);
    return `${sangria}${nodo.opcion.nombre}`;
  }

  /** Qué datos cambian con el nodo (su alcance y su detalle). */
  #alcanceTexto(nodo: NodoJerarquia | null): string {
    if (!nodo) return '';
    const partes = [nodo.opcion.alcance ?? '', nodo.opcion.datos ?? ''].filter((p) => p.trim() !== '');
    return partes.join(' · ');
  }

  protected override pintar(): void {
    const { opciones, icono, etiqueta, sinOpciones, jerarquia, alcance, tituloJerarquia, tituloAlcance } = this.props;
    if (opciones.length === 0) {
      this.#root.replaceChildren(crearNodo('iswc-tag', { color: 'neutral', part: 'sin-opciones' }, sinOpciones));
      return;
    }
    const nodos = this.#jerarquia();
    const activa = this.#activa(opciones, nodos);
    const hayJerarquia = [...nodos.values()].some((n) => n.profundidad > 0);
    const verJerarquia = jerarquia === 'visible' || (jerarquia === 'auto' && hayJerarquia);
    const alcanceTexto = this.#alcanceTexto(activa);
    const verAlcance = alcance === 'visible' || (alcance === 'auto' && alcanceTexto !== '');

    const select = crearNodo(
      'iswc-select',
      { class: 'selector', part: 'selector', 'aria-label': etiqueta, value: String(activa?.opcion.id ?? opciones[0]!.id) },
      crearNodo('iswc-icon', { slot: 'start', icon: icono }),
      ...opciones.map((opcion) => {
        const nodo = nodos.get(String(opcion.id));
        const descripcion = verAlcance ? this.#alcanceTexto(nodo) : '';
        const hijos: (string | HTMLElement)[] = [nodo ? this.#etiqueta(nodo) : opcion.nombre];
        if (descripcion) hijos.push(crearNodo('span', { slot: 'description' }, descripcion));
        return crearNodo('iswc-option', { value: String(opcion.id) }, ...hijos);
      }),
    );
    select.addEventListener('iswc-change', this.#cambiar);

    const hijos: HTMLElement[] = [select];

    if (verJerarquia && activa && activa.camino.length > 1) {
      const migas = crearNodo(
        'iswc-breadcrumb',
        { class: 'jerarquia', part: 'jerarquia', label: tituloJerarquia || this.t('jerarquia') },
        ...activa.camino.map((nodo, indice) =>
          crearNodo('iswc-breadcrumb-item', indice === activa.camino.length - 1 ? { 'aria-current': 'true' } : {}, nodo.nombre),
        ),
      );
      hijos.push(migas);
    }

    if (verAlcance && alcanceTexto) {
      const linea = crearNodo(
        'p',
        { class: 'alcance', part: 'alcance', role: 'status', 'aria-live': 'polite' },
        crearNodo('iswc-icon', { icon: 'mdi:chart-box', 'aria-hidden': 'true' }),
        crearNodo('span', { class: 'alcance-titulo' }, tituloAlcance || this.t('alcanceDatos')),
        crearNodo('span', { class: 'alcance-texto' }, alcanceTexto),
      );
      hijos.push(linea);
    }

    this.#root.replaceChildren(crearNodo('div', { class: 'contenedor', part: 'contenedor' }, ...hijos));
  }
}

define(IswcTenantSelector, 'IswcTenantSelector');
