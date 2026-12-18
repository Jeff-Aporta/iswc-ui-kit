// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
// dialog-confirmation.test.ts — guardián de la consolidación del grupo 9 del plan del ecosistema:
// las CONFIRMACIONES son una sola pieza (`<iswc-dialog>` en modo `confirm`).
//
//   W-CONF-01  `<iswc-dialog>` tiene el modo de confirmación: mensaje, botones de aceptar y cancelar
//                y verificación de texto (el texto que hay que escribir para poder aceptar).
//   W-CONF-02  `<iswc-confirm-modal>` y `<iswc-popconfirm>` son ALIAS del diálogo: extienden su clase
//                y no traen una segunda implementación (ni molde, ni hoja, ni lógica propias).
//   W-CONF-03  la decisión se cuenta con los eventos del diálogo (`iswc-dialog-confirm` /
//                `iswc-dialog-cancel`) y el alias traduce los nombres viejos.
import { definirPruebas } from '../../src/vendor/iswc-base/tools/pruebas.ts';

const raiz = new URL('../..', import.meta.url);
const leer = (ruta: string): Promise<string | null> => Deno.readTextFile(new URL(ruta, raiz)).catch(() => null);

const DIALOGO = 'src/js/components/iswu/layout/plans/dialog.ts';
const ALIAS: Record<string, string> = {
  'iswc-confirm-modal': 'src/js/components/iswu/feedback/overlays/confirm-modal.ts',
  'iswc-popconfirm': 'src/js/components/iswu/feedback/overlays/popconfirm.ts',
};

export default definirPruebas([
  {
    nombre: 'W-CONF-01 el diálogo tiene el modo de confirmación (mensaje, botones y verificación de texto)',
    categoria: 'what',
    async correr({ expect }) {
      const ts = (await leer(DIALOGO)) ?? '';
      expect('modulo', ts !== '', 'no se lee dialog.ts');
      expect('modo confirm', /'dialog'\s*\|\s*'confirm'/.test(ts) || ts.includes("'confirm'"), 'no declara el modo confirm');
      expect('observa mode', ts.includes("'mode'"), 'no observa el atributo mode');
      expect('observa message', ts.includes("'message'"), 'no observa el atributo message');
      expect('observa verify-text', ts.includes("'verify-text'"), 'no observa el atributo verify-text');
      expect('botones aceptar y cancelar', ts.includes('name="confirm"') && ts.includes('name="cancel"'), 'no tiene los slots de la decisión');
      expect('verifica el texto escrito', ts.includes('#verificationMeets'), 'no verifica el texto escrito');
      expect('evento de aceptar', ts.includes('iswc-dialog-confirm'), 'no emite iswc-dialog-confirm');
      expect('evento de cancelar', ts.includes('iswc-dialog-cancel'), 'no emite iswc-dialog-cancel');
    },
  },
  {
    nombre: 'W-CONF-02 los tags de confirmación son alias del diálogo (una sola implementación)',
    categoria: 'what',
    async correr({ expect }) {
      for (const [tag, ruta] of Object.entries(ALIAS)) {
        const ts = (await leer(ruta)) ?? '';
        expect(`${tag} modulo`, ts !== '', `no se lee ${ruta}`);
        expect(`${tag} extiende el diálogo`, /extends IswcDialog/.test(ts), 'no extiende la clase del diálogo');
        expect(`${tag} importa el diálogo`, /from '(\.\.\/)+layout\/(plans\/)?dialog\.js'/.test(ts), 'no importa el diálogo');
        expect(`${tag} sin molde propio`, !/const TEMPLATE/.test(ts), 'trae su propio molde (implementación duplicada)');
        expect(`${tag} sin logica propia`, !/showPopover|computePosition|createPopupDismiss/.test(ts), 'trae lógica de popup propia');
        const scss = (await leer(ruta.replace(/\.ts$/, '.scss'))) ?? '';
        expect(`${tag} hoja del diálogo`, /@use '(\.\.\/)+layout\/(plans\/)?dialo/.test(scss), 'no usa la hoja del diálogo');
      }
    },
  },
  {
    nombre: 'W-CONF-03 el alias traduce los eventos viejos y el disparador',
    categoria: 'what',
    async correr({ expect }) {
      const cm = (await leer(ALIAS['iswc-confirm-modal'])) ?? '';
      expect('confirm-modal traduce confirmar', cm.includes('iswc-confirm-confirm'), 'no re-emite el evento viejo');
      expect('confirm-modal traduce cancelar', cm.includes('iswc-confirm-cancel'), 'no re-emite el evento viejo');
      expect('confirm-modal traduce heading', cm.includes("'heading'"), 'no traduce heading a label');
      const pc = (await leer(ALIAS['iswc-popconfirm'])) ?? '';
      expect('popconfirm traduce confirmar', pc.includes('iswc-popconfirm-confirm'), 'no re-emite el evento viejo');
      expect('popconfirm traduce cancelar', pc.includes('iswc-popconfirm-cancel'), 'no re-emite el evento viejo');
      const dlg = (await leer(DIALOGO)) ?? '';
      expect('el disparador abre el diálogo', dlg.includes("'for'"), 'el diálogo no acepta disparador');
    },
  },
]);
