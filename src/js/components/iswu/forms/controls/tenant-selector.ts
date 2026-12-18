// @contexto INDICE.md · src/components/forms/tenant-selector.md
import { emit, define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import { crearNodo } from '@jeff-aporta/iswc-base/core/dom.min.mjs';
import { registrarTerminos } from '@jeff-aporta/iswc-base/core/localize.min.mjs';
import { atributosDe, PropsElement } from '@jeff-aporta/iswc-base/core/props-element.min.mjs';
import { hierarchyOf } from '../../_shared/hierarchy.js';
import type { NodeHierarchy } from '../../_shared/hierarchy.js';
import { TenantSelectorPropsSchema, type TenantChangeDetail, type TenantOption, type TenantSelectEl, type TenantSelectorEvents, type TenantSelectorProps } from '../schemas.ts';
import '../inputs/select.js';
import '../../navigation/menus/breadcrumb.js';
import '../../navigation/menus/breadcrumb-item.js';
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

const Initial: TenantSelectorProps = {
  opciones: [],
  activa: null,
  icono: 'mdi:domain',
  etiqueta: 'Cliente activo',
  withoutOptions: 'Sin opciones',
  jerarquia: 'auto',
  alcance: 'auto',
  titleHierarchy: '',
  titleScope: '',
};

/** Un nodo de la jerarquía con su profundidad y su camino (raíz → nodo). */
type Nodo = NodeHierarchy<TenantOption>;

class IswcTenantSelector extends PropsElement<TenantSelectorProps> {
  static override tag = 'iswc-tenant-selector';
  declare static events: TenantSelectorEvents;
  static override css = css;
  static override deps = ['iswc-tag', 'iswc-icon'];
  static override observed = atributosDe(Initial);

  #root: ShadowRoot;

  constructor() {
    super(Initial, TenantSelectorPropsSchema.partial());
    this.#root = this.shadowRoot!;
  }

  #cambiar = (e: Event): void => {
    const valor = (e.target as TenantSelectEl).value;
    const { opciones, activa } = this.props;
    const opcion = opciones.find((o) => String(o.id) === valor);
    if (!opcion || String(activa) === valor) return;
    const nodos = hierarchyOf(opciones);
    const nodo = nodos.get(String(opcion.id));
    emit<TenantChangeDetail>(this, 'iswc-tenant-change', {
      id: opcion.id,
      jerarquia: nodo ? nodo.camino.map((n) => n.nombre) : undefined,
      alcance: opcion.alcance,
    });
  };

  /** La opción activa (o la primera, si no hay ninguna activa). */
  #activa(opciones: TenantOption[], nodos: Map<string, Nodo>): Nodo | null {
    const id = String(this.props.activa ?? opciones[0]!.id);
    return nodos.get(id) ?? null;
  }

  /** La etiqueta de la opción en el desplegable: con la sangría de su nivel en la jerarquía. */
  #etiqueta(nodo: Nodo): string {
    const sangria = '— '.repeat(nodo.profundidad);
    return `${sangria}${nodo.opcion.nombre}`;
  }

  /** Qué datos cambian con el nodo (su alcance y su detalle). */
  #scopeText(nodo: Nodo | null): string {
    if (!nodo) return '';
    const partes = [nodo.opcion.alcance ?? '', nodo.opcion.datos ?? ''].filter((p) => p.trim() !== '');
    return partes.join(' · ');
  }

  protected override pintar(): void {
    const { opciones, icono, etiqueta, withoutOptions, jerarquia, alcance, titleHierarchy, titleScope } = this.props;
    if (opciones.length === 0) {
      this.#root.replaceChildren(crearNodo('iswc-tag', { color: 'neutral', part: 'sin-opciones' }, withoutOptions));
      return;
    }
    const nodos = hierarchyOf(opciones);
    const activa = this.#activa(opciones, nodos);
    const hasHierarchy = [...nodos.values()].some((n) => n.profundidad > 0);
    const seeHierarchy = jerarquia === 'visible' || (jerarquia === 'auto' && hasHierarchy);
    const scopeText = this.#scopeText(activa);
    const seeScope = alcance === 'visible' || (alcance === 'auto' && scopeText !== '');

    const select = crearNodo(
      'iswc-select',
      { class: 'selector', part: 'selector', 'aria-label': etiqueta, value: String(activa?.opcion.id ?? opciones[0]!.id) },
      crearNodo('iswc-icon', { slot: 'start', icon: icono }),
      ...opciones.map((opcion) => {
        const nodo = nodos.get(String(opcion.id));
        const descripcion = seeScope ? this.#scopeText(nodo) : '';
        const hijos: (string | HTMLElement)[] = [nodo ? this.#etiqueta(nodo) : opcion.nombre];
        if (descripcion) hijos.push(crearNodo('span', { slot: 'description' }, descripcion));
        return crearNodo('iswc-option', { value: String(opcion.id) }, ...hijos);
      }),
    );
    select.addEventListener('iswc-change', this.#cambiar);

    const hijos: HTMLElement[] = [select];

    if (seeHierarchy && activa && activa.camino.length > 1) {
      const migas = crearNodo(
        'iswc-breadcrumb',
        { class: 'jerarquia', part: 'jerarquia', label: titleHierarchy || this.t('jerarquia') },
        ...activa.camino.map((nodo, indice) =>
          crearNodo('iswc-breadcrumb-item', indice === activa.camino.length - 1 ? { 'aria-current': 'true' } : {}, nodo.nombre),
        ),
      );
      hijos.push(migas);
    }

    if (seeScope && scopeText) {
      const linea = crearNodo(
        'p',
        { class: 'alcance', part: 'alcance', role: 'status', 'aria-live': 'polite' },
        crearNodo('iswc-icon', { icon: 'mdi:chart-box', 'aria-hidden': 'true' }),
        crearNodo('span', { class: 'alcance-titulo' }, titleScope || this.t('alcanceDatos')),
        crearNodo('span', { class: 'alcance-texto' }, scopeText),
      );
      hijos.push(linea);
    }

    this.#root.replaceChildren(crearNodo('div', { class: 'contenedor', part: 'contenedor' }, ...hijos));
  }
}

define(IswcTenantSelector, 'IswcTenantSelector');
