---
tag: iswc-dialog
tags:
  - iswc-dialog
category: layout
status: public
source: ./dialog.ts
style: ./dialog.css
preview: ./dialog.json
---
# `<iswc-dialog>`

## Propósito

Modal accesible que requiere la atención inmediata del usuario. Equivalente
a <dialog> nativo, con header, footer, animaciones,
light-dismiss y API declarativa data-dialog="close".

También es **la pieza de confirmación del kit** (grupo 9 del plan del
ecosistema, 11-dic-2026): con `mode="confirm"` pinta el mensaje, los botones
de aceptar y cancelar y, si se le pide, la verificación de texto. Los tags que
antes la duplicaban (`<iswc-confirm-modal>`, `<iswc-popconfirm>`) son alias de
este: una sola implementación.

Este módulo registra `<iswc-dialog>`.

## Cuándo usarlo

Estructura, superficies, overlays y navegación por regiones de contenido.
Para confirmar una acción: `mode="confirm"`.

## Cuándo no usarlo

No crear size colors; escalar mediante font-size contextual y em.

## Importación

```js
import './dialog.js';
```

## Ejemplo mínimo

```html
<iswc-button onclick="document.getElementById('dlg').open = true">Abrir</iswc-button>
<iswc-dialog id="dlg" label="Título">
Contenido.
<div slot="footer">
<iswc-button data-dialog="close">Cancelar</iswc-button>
</div>
</iswc-dialog>
```

## Ejemplo de confirmación

```html
<iswc-button id="borrar">Borrar</iswc-button>
<iswc-dialog id="dlg" for="borrar" mode="confirm" label="Borrar registro"
message="Esta acción no se puede deshacer." color="danger" confirm-label="Sí, borrar">
<iswc-button slot="cancel">Cancelar</iswc-button>
<iswc-button slot="confirm" color="danger">Sí, borrar</iswc-button>
</iswc-dialog>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `open` | boolean | Si está abierto (reflected). |
| `label` | string | Título en el header (a11y). |
| `without-header` | boolean | Oculta el header y el botón de cerrar. |
| `light-dismiss` | boolean | Cierra al hacer click fuera del diálogo. |
| `no-backdrop` | boolean | Sin velo: el diálogo se abre sin oscurecer la página. Es la única forma de quitar el backdrop. |
| `backdrop-variant` | `none` \| `basic` \| `dim` \| `blur` | Default `basic` (oscuro + blur); `dim` solo oscuro, `blur` solo blur, `none` sin velo. |
| `mode` | `dialog` \| `confirm` | Default `dialog`. `confirm` añade mensaje, botones aceptar/cancelar y verificación. |
| `message` | string | Texto de la confirmación (modo confirm). |
| `confirm-label` | string | Texto del botón de aceptar (modo confirm). |
| `cancel-label` | string | Texto del botón de cancelar (modo confirm). |
| `color` | intent | Color del botón de aceptar (modo confirm): `brand` por defecto, `danger` para lo destructivo. |
| `verify-text` | string | Texto que el usuario debe escribir para poder aceptar (modo confirm). |
| `verify-case-sensitive` | boolean | La verificación distingue mayúsculas (por defecto no). |
| `for` | string | Id del disparador: su click abre (o cierra) el diálogo. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `open` | lectura/escritura | Declarada por clase. |
| `label` | lectura/escritura | Declarada por clase. |
| `withoutHeader` | lectura/escritura | Declarada por clase. |
| `lightDismiss` | lectura/escritura | Declarada por clase. |
| `noBackdrop` | lectura/escritura | Sin velo: quita el backdrop y el clic fuera deja de cerrar. |
| `backdropVariant` | lectura/escritura | `none` \| `basic` \| `dim` \| `blur`. |
| `modo` | lectura/escritura | `dialog` \| `confirm`. |
| `message` | lectura/escritura | Texto de la confirmación. |
| `confirmLabel` | lectura/escritura | Texto del botón de aceptar. |
| `cancelLabel` | lectura/escritura | Texto del botón de cancelar. |
| `color` | lectura/escritura | Color del botón de aceptar. |
| `verifyText` | lectura/escritura | Texto que hay que escribir para aceptar. |
| `verifyCaseSensitive` | lectura/escritura | La verificación distingue mayúsculas. |
| `triggerFor` | lectura/escritura | Id del disparador. |
| `trigger` | lectura | El disparador (`for`), si lo hay. Va en el `detail` de los eventos. |

### Slots

| Slot | Uso |
| --- | --- |
| `label` | Contenido proyectado (header). |
| `header-actions` | Contenido proyectado. |
| `default` | Contenido proyectado (body). |
| `message` | Mensaje de la confirmación (modo confirm): gana sobre el atributo. |
| `confirm` | Botón de aceptar (modo confirm). |
| `cancel` | Botón de cancelar (modo confirm). |
| `footer` | Contenido proyectado. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-show` | `Record<string, never>` | no |
| `iswc-after-show` | `Record<string, never>` | no |
| `iswc-hide` | `{ source: Element \| null }` | sí |
| `iswc-after-hide` | `Record<string, never>` | no |
| `iswc-dialog-confirm` | `{ trigger: HTMLElement \| null }` | no |
| `iswc-dialog-cancel` | `{ trigger: HTMLElement \| null }` | no |

<!-- /eventos -->

| Evento | Descripción |
| --- | --- |
| `iswc-hide` | Emitido justo antes de ocultarse (cancelable). |
| `iswc-show` | Emitido justo antes de mostrarse. |
| `iswc-after-show` | Emitido tras finalizar la animación de apertura. |
| `iswc-after-hide` | Emitido tras finalizar la animación de cierre. |
| `iswc-dialog-confirm` | El usuario acepta (modo confirm). |
| `iswc-dialog-cancel` | El usuario cancela: botón, Escape, velo o aspa (modo confirm). |

<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-dialog');
el.addEventListener('iswc-dialog-confirm', (e) => {
  console.log('iswc-dialog-confirm', e.detail);
});
```

</details>

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `show()` | Abre el diálogo. |
| `hide()` | Cierra el diálogo. |
| `toggle()` | Alterna el estado. |

### CSS parts

| Part | Uso |
| --- | --- |
| `backdrop` | Personalizable con `::part(backdrop)`. |
| `dialog` | Personalizable con `::part(dialog)`. |
| `header` | Personalizable con `::part(header)`. |
| `title` | Personalizable con `::part(title)`. |
| `header-actions` | Personalizable con `::part(header-actions)`. |
| `close-button` | Personalizable con `::part(close-button)`. |
| `body` | Personalizable con `::part(body)`. |
| `message` | Personalizable con `::part(message)`. |
| `verify` | Personalizable con `::part(verify)`. |
| `actions` | Personalizable con `::part(actions)`. |
| `footer` | Personalizable con `::part(footer)`. |

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--width` | Ancho preferido (default 31.25em). |
| `--spacing` | Padding interno (default var(--iswc-space-l, 1em)). |
| `--show-duration` | Duración de la animación de apertura. |
| `--hide-duration` | Duración de la animación de cierre. |
| `--backdrop-color` | Color del backdrop (override fino; basic ya trae uno). |
| `--backdrop-blur` | Radio de blur cuando variant=basic. |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

Todo el ciclo de vida (focus-trap, Escape, backdrop light-dismiss, restore de
foco, `data-dialog="close"`, eventos) vive en `utils/modal-base.js`. Aquí sólo
queda el chrome propio y las animaciones.

En modo `confirm`:

- El mensaje sale del atributo `message` o del slot `message` (el slot gana).
- Los botones de aceptar y cancelar salen de los slots `confirm` y `cancel`,
  o son los del propio diálogo (`<iswc-button>` con `color` y las etiquetas
  `confirm-label` / `cancel-label`).
- Con `verify-text` aparece un campo: el botón de aceptar solo se habilita
  cuando lo escrito coincide (sin distinguir mayúsculas, salvo
  `verify-case-sensitive`).
- Al abrir, el foco va al campo de verificación si lo hay; si no, al botón de
  cancelar (WAI-APG alertdialog).
- Cerrar con Escape, el velo o la aspa es **cancelar**: emite
  `iswc-dialog-cancel`.
- El rol del diálogo pasa de `dialog` a `alertdialog` en modo confirmación.

## Dependencias y componentes relacionados

- [`./utils/modal-base.js`](utils/modal-base.ts) — clase base con el ciclo
  completo del modal (focus-trap, `Escape`, backdrop light-dismiss, restore de
  foco, `data-*="close"`, eventos). Aquí sólo queda el chrome y las animaciones.
- [`../../feedback/confirm-modal.md`](../feedback/confirm-modal.md) — alias.
- [`../../feedback/popconfirm.md`](../feedback/popconfirm.md) — alias.

Tags del módulo: `<iswc-dialog>`.

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-modal`, `aria-label`, `aria-hidden`.

## Ejemplo avanzado

```html
<iswc-dialog without-header>…</iswc-dialog>
```

## Errores comunes

- Usar tag sin importar módulo primero.
- Inventar API por similitud con otro componente.
- Pasar objeto complejo por atributo cuando API exige propiedad/payload.
- Copiar preview contra fuente actual; JS/CSS prevalecen.
- Crear size color; usar font-size contextual y em.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"` salvo contrato explícito.
- Leer callers/shared antes de cambiar; corregir raíz común.
- No modificar API basándose solo en preview.

## Fuentes

- [JavaScript](./dialog.ts)
- [Índice de categoría](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/componentes.md)
- [Preview](./dialog.json)
