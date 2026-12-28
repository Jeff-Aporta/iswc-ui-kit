---
tag: iswc-api-credentials
tags:
  - iswc-api-credentials
category: forms
status: public
source: ./api-credentials.ts
style: ./api-credentials.scss
preview: ./api-credentials.json
---
# `<iswc-api-credentials>`

## Propósito

La credencial (clave de API) de una integración: la guarda en la base de datos del navegador, la
enmascara y avisa si la copia falla. El campo de dentro es `<iswc-input>` (la base de
`<iswc-masked-input>`): etiqueta, ayuda, error, variantes y foco vienen de ahí.

Este módulo registra `<iswc-api-credentials>`.

## Cuándo usarlo

Para guardar la clave o el token de una integración: el campo va enmascarado, se puede enseñar con un
clic, se copia al portapapeles y se guarda en la base de datos del navegador (motor de DER).

## Cuándo no usarlo

Para texto libre usar `<iswc-input>`; para un formato fijo (tarjeta, NIT) usar `<iswc-masked-input>`;
para una contraseña de usuario usar `<iswc-login>`; para guardar datos que no son secretos usar el
control de formulario que corresponda.

## Importación

```js
import './api-credentials.js';
```

## Ejemplo mínimo

```html
<iswc-api-credentials integration="stripe" label="Clave de API"></iswc-api-credentials>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `integration` | string | Id de la integración: la fila donde se guarda la credencial. |
| `value` | string | La credencial. No se refleja: el secreto no se escribe en el DOM. |
| `reveal` | boolean | La credencial se ve en claro (por defecto va enmascarada). |
| `autoload` | boolean | Al conectar carga la credencial guardada (default `true`). |
| `base` | string | Nombre de la base de datos del navegador (default `iswc-api-credentials`). |
| `name` | string | Nombre form-associated. |
| `label` | string | Etiqueta del campo. |
| `hint` | string | Texto de ayuda bajo el campo. |
| `error` | boolean | Estado de error fijado desde fuera. |
| `error-text` | string | Mensaje de error. |
| `placeholder` | string | Texto del campo vacío. |
| `variant` | `outlined` \| `filled` \| `underlined` | Default `outlined`. |
| `label-placement` | `top` \| `start` \| `float` | Default `top`. |
| `clearable` | boolean | Botón para vaciar el campo. |
| `full-width` | boolean | Ocupa todo el ancho del contenedor. |
| `disabled` | boolean | Deshabilita y quita el foco. |
| `readonly` | boolean | Solo lectura. |
| `required` | boolean | Sin credencial el campo no es válido. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `value` | lectura/escritura | La credencial. No se refleja al atributo. |
| `integration` | lectura/escritura | Refleja el atributo. |
| `base` | lectura/escritura | Refleja el atributo. |
| `autoload` | lectura/escritura | Refleja el atributo. |
| `reveal` | lectura/escritura | Refleja el atributo. |

### Slots

| Slot | Uso |
| --- | --- |
| `label` | Etiqueta del campo de dentro. |
| `hint` | Ayuda del campo de dentro. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-credential-save` | `{ integration: string; actualizado: string }` | no |
| `iswc-credential-copy` | `{ ok: boolean }` | no |
| `iswc-credential-error` | `{ message: string }` | no |
| `iswc-credential-input` | `{ length: number }` | no |
| `iswc-credential-change` | `{ length: number }` | no |

<!-- /eventos -->

La credencial **no** viaja en el `detail` de los eventos: solo su longitud. Quien la necesite la lee
de `value`.

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `focus(options?)` | Enfoca el campo de dentro. |
| `blur()` | Quita el foco del campo de dentro. |

### CSS parts

| Part | Uso |
| --- | --- |
| `field` | El `<iswc-input>` interno. |
| `actions` | La fila de los botones. |
| `copy` | El `<iswc-copy-button>`. |
| `reveal` | El botón de ver (o de ocultar). |
| `save` | El botón de guardar. |
| `warning` | La línea de aviso (copia fallida, guardado o error). |
| `form-control`, `label`, `base`, `input`, `prefix`, `suffix`, `hint`, `error-text` | Reexportados de `<iswc-input>`. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `:state(empty)` | No hay credencial. |
| `:state(saved)` | La credencial está guardada en la base de datos del navegador. |
| `:state(revealed)` | La credencial se ve en claro. |
| `:state(copy-error)` | La última copia falló. |
| `:state(loading)` | Está cargando la credencial guardada. |

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-field-width` | Ancho del campo, default `16rem`. |
| `--iswc-control-bg` | Fondo del campo. |
| `--iswc-control-border` | Borde del campo. |
| `--iswc-color-danger` | Color del aviso de error. |
| `--iswc-color-success` | Color del aviso de que todo salió bien. |

### Integración con formularios

Form-associated vía `ElementInternals`: con `name` presente aporta la credencial a `FormData`. La
credencial es un secreto: no la pongas en una URL ni en un `data-*`.

## Comportamiento

- Al conectar, si hay `integration` y `autoload`, carga la credencial guardada de esa integración.
- El campo va como contraseña (`type="password"`): la credencial no se ve. El botón de ver la enseña
  (`reveal`) y la vuelve a tapar.
- Con credencial, el campo muestra los cuatro últimos caracteres (`••••abcd`) para reconocerla.
- Copiar pone la credencial en el portapapeles. Si la copia falla, el aviso lo dice
  (`iswc-credential-copy` con `ok: false` y `iswc-credential-error`).
- Guardar escribe la credencial en la base de datos del navegador (motor de DER, por CDN con el SHA
  pinado) en la fila de la integración, y avisa con `iswc-credential-save`.
- Escribir la credencial la deja sin guardar (`saved` se apaga).

## Dependencias y componentes relacionados

- [`./input.js`](input.ts) — el campo de dentro.
- [`../actions/copy-button.js`](../actions/copy-button.ts) — la copia (y su aviso de fallo).
- [`../actions/button.js`](../actions/button.ts) — los botones de ver y de guardar.
- [`../../../../../../agents/skills/iswc-base/SKILL.md`](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md) — la skill del kit.

Tags del módulo: `<iswc-api-credentials>`.

## Accesibilidad

El campo de dentro es un `<input>` nativo con su etiqueta, su ayuda y su error. El botón de ver es un
`<button>` con `aria-label` (ver u ocultar) y `aria-pressed`. El aviso es una región `role="status"`
con `aria-live="polite"`: el fallo de la copia se anuncia sin robar el foco. Todo es alcanzable con el
teclado (`Tab` llega al campo y a los botones; `Enter` y `Space` activan los botones).

## Ejemplo avanzado

```html
<iswc-api-credentials id="stripe" integration="stripe" label="Clave de API"
                      hint="Empieza por sk_live_"></iswc-api-credentials>

<script type="module">
  const credencial = document.getElementById('stripe');
  credencial.addEventListener('iswc-credential-save', (e) => {
    console.log('guardada', e.detail.integration, e.detail.actualizado);
  });
  credencial.addEventListener('iswc-credential-copy', (e) => {
    if (!e.detail.ok) console.log('la copia fallo');
  });
</script>
```

## Errores comunes

- Esperar la credencial en el `detail` del evento: solo va su longitud; la credencial está en `value`.
- Usar `<iswc-masked-input>` para la credencial: su patrón descarta lo que no es alfanumérico y se
  pierden los guiones y los signos de la clave.
- Guardar sin `integration`: no hay fila donde escribir la credencial.
- Dejar la credencial en un atributo del HTML: `value` no se refleja, pero si se escribe a mano en el
  marcado queda en el DOM.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"` salvo contrato explícito.
- No escribir la credencial en un atributo, en un `data-*` ni en el `detail` de un evento.
- No modificar API basándose solo en preview.

## Fuentes

- [JavaScript](./api-credentials.ts)
- [CSS](./api-credentials.scss)
- [Preview](./api-credentials.json)
