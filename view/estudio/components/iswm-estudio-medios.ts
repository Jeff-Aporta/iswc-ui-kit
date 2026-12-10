// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
import { define } from '@jeff-aporta/iswc-base/core/iswc-element.min.mjs';
import css from 'iswc:css';
import { Componente, html } from '../../../src/js/base/componente.js';
import type { IswmEstudioMediosProps } from '../../../src/js/consts/schemas/componentes.schemas.js';
import { ETIQUETAS, FIGURA, PERSONA, QR } from '../utils/muestras.js';

/**
 * <iswm-estudio-medios> — el shell de la vista «estudio»: la página que junta los componentes de
 * medios del plugin para poder verlos trabajando juntos (no solo por separado en la galería).
 *
 * Los datos de muestra están en `view/estudio/utils/muestras.ts` (dominio sin DOM): el componente
 * solo pinta. La única prop es `titulo` (el encabezado de la página); si la vista necesita más
 * datos, se añaden props con su schema Zod (`src/js/consts/schemas/componentes.schemas.ts`) y su
 * registro en `src/js/base/props-registro.ts`.
 *
 * Attributes
 *   titulo  texto del encabezado de la vista (por defecto «Estudio de medios»)
 *
 * Slots: ninguno.
 * CSS parts: cabecera, rejilla, tarjeta.
 * Eventos: ninguno (la vista es de lectura).
 */
class IswmEstudioMedios extends Componente<IswmEstudioMediosProps> {
  static tag = 'iswm-estudio-medios';
  static css = css;
  static observed = ['titulo'];
  /**
   * Los hijos que la vista pinta: los del kit y los del propio plugin (el registrador del plugin
   * los deja conocidos en el loader, así que `ensure` los trae).
   */
  static deps = [
    'iswc-card',
    'iswc-tag',
    'iswc-icon',
    'iswc-figure',
    'iswc-person',
    'iswc-qrcode',
  ];

  protected override inicial(): IswmEstudioMediosProps {
    return { titulo: this.getAttribute('titulo') ?? 'Estudio de medios' };
  }

  override onAttributeChanged(name: string, _viejo: string | null, nuevo: string | null): void {
    if (name === 'titulo') this.props = { titulo: nuevo ?? 'Estudio de medios' };
  }

  protected override pintar(root: ShadowRoot, props: IswmEstudioMediosProps): void {
    root.append(html`
      <header class="cabecera" part="cabecera">
        <h1 class="titulo">${props.titulo}</h1>
        <p class="lema">Los componentes de medios del plugin, juntos en una vista.</p>
        <div class="chips">
          ${ETIQUETAS.map((t) => html`<iswc-tag color="neutral" variant="outlined" pill>${t}</iswc-tag>`)}
        </div>
      </header>
      <div class="rejilla" part="rejilla">
        <iswc-card variant="outlined" part="tarjeta">
          <span slot="header" class="cab">
            <iswc-icon icon="mdi:package-variant-closed"></iswc-icon>
            <b>Figura</b>
          </span>
          <iswc-figure src="${FIGURA.src}" alt="${FIGURA.alt}" caption="${FIGURA.caption}"></iswc-figure>
        </iswc-card>
        <iswc-card variant="outlined" part="tarjeta">
          <span slot="header" class="cab">
            <iswc-icon icon="mdi:account-group"></iswc-icon>
            <b>Persona</b>
          </span>
          <iswc-person nombre="${PERSONA.nombre}" detalle="${PERSONA.detalle}"></iswc-person>
        </iswc-card>
        <iswc-card variant="outlined" part="tarjeta">
          <span slot="header" class="cab">
            <iswc-icon icon="mdi:cog-outline"></iswc-icon>
            <b>QR</b>
          </span>
          <iswc-qrcode value="${QR.value}"></iswc-qrcode>
          <p class="nota">${QR.etiqueta}</p>
        </iswc-card>
      </div>
    `);
  }
}

define(IswmEstudioMedios, 'IswmEstudioMedios');
