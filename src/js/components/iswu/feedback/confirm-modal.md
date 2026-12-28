---
tag: iswc-confirm-modal
tags:
  - iswc-confirm-modal
category: feedback
status: public
source: ./confirm-modal.ts
style: ./confirm-modal.scss
preview: ./confirm-modal.json
---
# `<iswc-confirm-modal>`

## Propósito

Alias de `<iswc-dialog>` en modo confirmación: la implementación (mensaje,
botones de aceptar y cancelar, verificación de texto) vive en el diálogo.
Grupo 9 del plan del ecosistema (11-dic-2026): las confirmaciones son una
sola pieza.

El alias traduce los nombres viejos (`heading` → `label`, `iswc-confirm-*` →
`iswc-dialog-*`) y se retira el 11-dic-2027. Lo nuevo es
`<iswc-dialog mode="confirm">`.

Este módulo registra `<iswc-confirm-modal>`.

## Cuándo usarlo

Cuando la acción es destructiva o irreversible y conviene detener al usuario:
borrar un registro, descartar cambios sin guardar, cerrar sesión.

## Cuándo no usarlo

Para confirmaciones triviales o de bajo riesgo. Ahí basta `<iswc-popconfirm>`,
que no interrumpe el flujo de la página.

## Importación

```js
import './confirm-modal.js';
```

## Ejemplo mínimo

```html
<iswc-button id="del">Borrar</iswc-button>
<iswc-confirm-modal for="del" heading="Eliminar registro" message="¿Seguro?"></iswc-confirm-modal>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `for` | string | Id del elemento disparador; al hacer click abre el modal. |
| `heading` | string | Título del modal (el `label` del diálogo). Si falta, la cabecera se oculta. |
| `message` | string | Texto principal; los saltos de línea se respetan. El slot `message` lo sustituye. |
| `mode` | `dialog` / `confirm` | El alias es la confirmación: no hace falta ponerlo. |
| `verify-text` | string | Texto que hay que escribir para poder aceptar. |
| `open` | boolean | Controlado: presencia = visible. |
| `color` | intent | Color del botón de aceptar por defecto (default `brand`; `danger` para borrar). |
| `confirm-label` | string | Texto del botón de aceptar por defecto (default `Aceptar`). |
| `cancel-label` | string | Texto del botón de cancelar por defecto (default `Cancelar`). |

#### Propiedades públicas

No declara propiedades reflejadas propias; se opera por atributos y métodos.

### Slots

| Slot | Uso |
| --- | --- |
| `message` | Contenido rico en vez del atributo `message`. |
| `confirm` | Botón de confirmación. Default: `<iswc-button color="brand">Aceptar</iswc-button>`. |
| `cancel` | Botón de cancelar. Default: `<iswc-button variant="text" color="neutral">Cancelar</iswc-button>`. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-dialog-confirm` | `{ trigger: HTMLElement \| null }` | no |
| `iswc-dialog-cancel` | `{ trigger: HTMLElement \| null }` | no |
| `iswc-confirm-show` | `{ trigger: HTMLElement \| null }` | no |
| `iswc-confirm-hide` | `{ trigger: HTMLElement \| null }` | no |
| `iswc-confirm-confirm` | `{ trigger: HTMLElement \| null }` | no |
| `iswc-confirm-cancel` | `{ trigger: HTMLElement \| null }` | no |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-confirm-show` | Evento personalizado del componente (confirm show). |
| `iswc-confirm-hide` | Evento personalizado del componente (confirm hide). |
| `iswc-confirm-confirm` | Evento personalizado del componente (confirm confirm). |
| `iswc-confirm-cancel` | Evento personalizado del componente (confirm cancel). |

`detail` en los cuatro: `{ trigger }` — el elemento referenciado por `for`,
o `null` si no hay.


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-confirm-modal');
el.addEventListener('iswc-confirm-show', (e) => {
  console.log('iswc-confirm-show', e.detail);
});
```

</details>

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `show()` | Abre el modal y emite `iswc-confirm-show`. |
| `hide()` | Cierra el modal y emite `iswc-confirm-hide`. |

### CSS parts

| Part | Uso |
| --- | --- |
| `backdrop` | El fondo oscurecido a pantalla completa. |
| `dialog` | La caja del modal. |
| `header` | La cabecera. |
| `title` | El título. |
| `body` | El cuerpo. |
| `message` | El bloque de texto. |
| `verify` | El campo de verificación de texto. |
| `actions` | La fila de botones. |

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-bg-elev` | Fondo del modal (vía `--bg`). |
| `--iswc-text` | Color de texto (vía `--fg`). |
| `--iswc-text-soft` | Color del mensaje. |
| `--iswc-border` | Borde del modal (vía `--border`). |
| `--iswc-brand` | Color de marca (vía `--brand`). |
| `--iswc-brand-fg` | Texto sobre el color de marca (vía `--brand-fg`). |

Los botones por defecto de los slots `confirm` / `cancel` son `<iswc-button>`:
su color y apariencia se controlan desde el propio botón, no desde aquí.

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

Es el diálogo del kit en modo confirmación: modal con velo, foco atrapado,
Escape que cancela y foco devuelto al cerrar. Al abrir, el foco va a Cancelar
(o al campo de verificación, si la hay); el botón de aceptar solo se habilita
cuando el texto escrito es el que hay que escribir.

- Es una capa modal de la pila de `core/position.ts` (`abrirCapaModal`): el
  resto de la página queda `inert`, Tab no sale y Escape solo actúa si es la
  capa de arriba. El scroll del fondo se bloquea mientras está abierto.
- El click fuera lo resuelve el propio backdrop: sólo cancela si el click cae
  en el backdrop, no en la caja del modal.
- Escape y el click fuera equivalen a **cancelar**: emiten
  `iswc-confirm-cancel` y luego `iswc-confirm-hide`.
- Al abrir se guarda el elemento enfocado y se enfoca el botón de cancelar;
  al cerrar se devuelve el foco al elemento original.

## Dependencias y componentes relacionados

- [`../layout/dialog.js`](../layout/dialog.ts) — la implementación (una sola).
- [`../actions/button.js`](../actions/button.ts)

Tags del módulo: `<iswc-confirm-modal>`.

## Accesibilidad

`role="alertdialog"` + `aria-modal="true"` en la caja. El disparador recibe
`aria-haspopup="dialog"`. El foco entra a Cancelar y vuelve al disparador al
cerrar. Escape siempre cancela.

## Ejemplo avanzado

```html
<iswc-button id="btnDelete" color="danger">Borrar</iswc-button>
<iswc-confirm-modal for="btnDelete" heading="Eliminar factura">
  <div slot="message">
    Se borrará la factura y sus movimientos asociados. Esta acción no se puede deshacer.
  </div>
  <iswc-button slot="confirm" color="danger">Sí, eliminar</iswc-button>
  <iswc-button slot="cancel">Volver</iswc-button>
</iswc-confirm-modal>
```

## Errores comunes

- Usar tag sin importar módulo primero.
- Esperar que Escape confirme: siempre cancela.
- Poner `message` y a la vez contenido en el slot `message`: gana el slot.
- Copiar preview contra fuente actual; JS/CSS prevalecen.
- Crear size color; usar font-size contextual y em.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"` salvo contrato explícito.
- Leer callers/shared antes de cambiar; corregir raíz común.
- No modificar API basándose solo en preview.

## Fuentes

- [JavaScript](./confirm-modal.ts)
- [CSS](./confirm-modal.scss)
- [Índice de categoría](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/componentes.md)
- [Preview](./confirm-modal.json)
