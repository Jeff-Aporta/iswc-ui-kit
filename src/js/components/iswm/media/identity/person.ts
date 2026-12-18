// @contexto INDICE.md · src/components/media/person.md
import { atributosDe, PropsElement } from '@jeff-aporta/iswc-base/core/props-element.min.mjs';
import { PersonPropsSchema, type PersonProps } from '../schemas.ts';
import './avatar.js';
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import css from 'iswc:css';

/**
 * <iswc-person> — una persona en línea: avatar con iniciales, nombre (o usuario) y un detalle. Escala con el
 * font-size del contexto.
 *
 * Se construye ENCIMA de `<iswc-avatar>`: la pieza de la identidad (y la regla de las iniciales) es del avatar;
 * aquí solo va el texto.
 *
 * Atributos: name, username, detail, compacto. Los viejos (nombre, usuario, detalle) se siguen LEYENDO
 * como alias: el canónico (name, username, detail) gana siempre.
 *
 * CSS parts: persona, avatar, name, detail.
 */

const Initial: PersonProps = { username: '', name: null, detail: '', compacto: false };

/** Los atributos viejos y su equivalente canónico: el canónico gana siempre. */
const ALIAS: Record<string, string> = { nombre: 'name', usuario: 'username', detalle: 'detail' };

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <span class="persona" part="persona">
    <iswc-avatar class="avatar" part="avatar"></iswc-avatar>
    <span class="texto"><span class="name" part="name"></span><span class="detail" part="detail" hidden></span></span>
  </span>
`;

class IswcPerson extends PropsElement<PersonProps> {
  static override tag = 'iswc-person';
  static override css = css;
  static override observed = [...atributosDe(Initial), ...Object.keys(ALIAS)];

  #persona: HTMLElement;
  #avatar: HTMLElement;
  #texto: HTMLElement;
  #nombre: HTMLElement;
  #detalle: HTMLElement;

  constructor() {
    super(Initial, PersonPropsSchema.partial());
    const shadow = this.shadowRoot!;
    shadow.appendChild(TEMPLATE.content.cloneNode(true));
    this.#persona = shadow.querySelector<HTMLElement>('.persona')!;
    this.#avatar = shadow.querySelector<HTMLElement>('.avatar')!;
    this.#texto = shadow.querySelector<HTMLElement>('.texto')!;
    this.#nombre = shadow.querySelector<HTMLElement>('.name')!;
    this.#detalle = shadow.querySelector<HTMLElement>('.detail')!;
  }

  /**
   * Los atributos viejos que ya estaban al conectar: se traducen al canónico ANTES de que el molde lea
   * las props (el canónico gana: si están los dos, el viejo se ignora).
   */
  override onConnected(): void {
    this.#translateAlias();
    super.onConnected();
  }

  /** Un atributo viejo que cambia en vivo: se traduce al canónico (si el canónico no está puesto). */
  override onAttributeChanged(nombre: string): void {
    const canonico = ALIAS[nombre];
    if (canonico) {
      if (!this.hasAttribute(canonico)) {
        const valor = this.getAttribute(nombre);
        if (valor != null) this.setAttribute(canonico, valor);
      }
      return;
    }
    super.onAttributeChanged(nombre);
  }

  /** Pasa el valor de los atributos viejos al canónico (el canónico gana). */
  #translateAlias(): void {
    for (const [viejo, canonico] of Object.entries(ALIAS)) {
      if (!this.hasAttribute(viejo)) continue;
      if (this.hasAttribute(canonico)) continue;
      const valor = this.getAttribute(viejo);
      if (valor == null) continue;
      this.setAttribute(canonico, valor);
    }
  }

  protected override pintar(): void {
    const { username, name, detail, compacto } = this.props;
    const visible = name || username;
    this.#persona.title = compacto ? visible : '';
    // Las iniciales son cosa del avatar (la pieza canonica de la identidad): aqui solo se le da el nombre.
    this.#avatar.setAttribute('name', visible || '?');
    this.#avatar.setAttribute('label', visible);
    this.#texto.hidden = compacto;
    this.#nombre.textContent = visible;
    this.#detalle.textContent = detail;
    this.#detalle.hidden = !detail;
  }
}

define(IswcPerson, 'IswcPerson');
