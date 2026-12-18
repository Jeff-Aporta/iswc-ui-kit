---
tag: iswc-login-dropdown
tags:
  - iswc-login-dropdown
category: layout
status: alias
source: ./session-menu.ts
style: ./session-menu.scss
preview: ./login-dropdown.json
---
# `<iswc-login-dropdown>`

## Propósito

Puente del nombre viejo: es el MISMO acceso de la barra, no una pieza aparte (grupo 20 del plan del
ecosistema). La sesión en la barra es **una sola pieza con dos modos**: [`iswc-session-menu`](./session-menu.md)
es el modo `login` (este acceso) y el modo `session` (el menú de la sesión activa).

Su implementación vive en [`iswc-session-menu`](./session-menu.md): una sola pieza por función.

El tag sigue enrutando y conserva su ficha y su demo; se retira del registro el 12-dic-2027.

## Cuándo usarlo

Solo por compatibilidad con el nombre viejo: use `iswc-session-menu` con `mode="login"` (o sin `mode`).

## Importación

```js
import './chrome/session-menu.js';
```

## Ejemplo mínimo

```html
<iswc-login-dropdown id="acceso" modes="password token"></iswc-login-dropdown>
<script type="module">
  acceso.addEventListener('iswc-login-submit', async (e) => {
    acceso.loading = true;
    try {
      await miApi.login(e.detail);
      acceso.reset();
    } catch (err) {
      acceso.error = err.message;
    } finally {
      acceso.loading = false;
    }
  });
</script>
```

## API

Los atributos y las propiedades son los de [`iswc-session-menu`](./session-menu.md), con `mode="login"`
ya fijado (este alias NO cambia de modo: `logged` no lo mueve).

### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `label` | string | Texto del disparador (default "Entrar"; se oculta < 52rem). |
| `heading` | string | Título opcional del panel. |
| `placement` | placement | Default `bottom-end` (los de `<iswc-dropdown>`). |
| `modes` | string | `password` (default), `token` o `password token` (muestra selector). |
| `remember` | boolean | Estado inicial de "Recordar". |
| `open` | boolean | Panel abierto (reflejado). |
| `password-label`, `token-label` | string | Rótulos de los modos (default "Usuario", "Token"). |
| `token-placeholder` | string | Default "Pega el token". |
| `choices-heading` | string | Texto sobre la lista (default "Elige con cuál entrar"). |
| `back-label` | string | Default "Volver". |

### Propiedades públicas

| Propiedad | Tipo | Notas |
| --- | --- | --- |
| `error` | string | Mensaje visible en el panel; `''` lo quita. |
| `loading` | boolean | Bloquea el envío y muestra carga. |
| `choices` | `{ id, label, icon? }[]` | Si no está vacío, muestra la lista en lugar del formulario. |
| `open` | boolean | Atajo del atributo. |

### Slots

| Slot | Contenido |
| --- | --- |
| `extra` | Segunda pestaña del acceso; sin él no hay pestañas. |

### Eventos

| Evento | `detail` | Cuándo |
| --- | --- | --- |
| `iswc-login-submit` | `{ mode, username, password, remember, provider?, token?, choice? }` | Envío válido (botón o Enter; en token, Ctrl/Cmd+Enter). Uno por envío. |

### Métodos y propiedades públicas

| Método | Qué hace |
| --- | --- |
| `show()` / `hide()` | Abre/cierra el panel. |
| `reset()` | Sin error, sin carga, sin opciones, contraseña y token vacíos, panel cerrado. |

### CSS parts

Los del modo `login` de [`iswc-session-menu`](./session-menu.md): `trigger`, `panel`, `heading`, `tabs`,
`tab-main`, `tab-extra`, `modes`, `mode`, `login`, `token`, `token-input`, `error`, `choices`, `choice`,
`back`, `extra`.

### Custom states

| State | Cuándo | Uso |
| --- | --- | --- |
| `loading` | `loading = true` | `iswc-login-dropdown:state(loading)` |
| `choosing` | Hay `choices` | `iswc-login-dropdown:state(choosing)` |
| `open` | Panel abierto | `iswc-login-dropdown:state(open)` |

### CSS custom properties

| Variable | Default |
| --- | --- |
| `--iswc-login-dropdown-width` | `17em` |
| `--iswc-login-dropdown-surface`, `--iswc-login-dropdown-border` | `--iswc-surface`, `--iswc-border` |
| `--iswc-login-dropdown-radius`, `--iswc-login-dropdown-shadow` | radio y sombra del panel |

## Comportamiento

- Todo en `em`: cambia `font-size` del host y escala el panel completo.
- Al abrir enfoca el usuario (o el token, o la primera opción).
- `remember` solo viaja como booleano en el evento. **El kit no guarda contraseñas**: si la app
  quiere recordar, que use el gestor de contraseñas del navegador (los campos traen `autocomplete`).

## Dependencias y componentes relacionados

`<iswc-dropdown>`, `<iswc-login>`, `<iswc-button>`, `<iswc-icon>`, `<iswc-callout>`. La pieza
canónica es [`iswc-session-menu`](./session-menu.md).

## Accesibilidad

- El disparador tiene `aria-label`, `aria-haspopup`, `aria-expanded` (de `<iswc-dropdown>`).
- El selector de modo es `tablist` con flechas/Home/End.
- Los errores son `role="alert"`. Escape cierra y devuelve el foco al disparador.

## Errores comunes

- Tratarlo como una pieza aparte: es el modo `login` de `iswc-session-menu`.
- Importar `./login-dropdown.js`: el módulo es `session-menu.js`.
- Esperar `iswc-logout` en este tag: el alias es solo el acceso.

## Reglas para LLM

- Usar la pieza canónica (`iswc-session-menu`) en código nuevo.
- Nada de fetch ni tokens dentro del tag; la app resuelve con el evento.
- Mismo nombre de evento que `<iswc-login>` (`iswc-login-submit`); distingue por `detail.mode`.
- `choices` generaliza "terceros/empresas": no añadas campos de dominio.

## Fuentes

- [JavaScript](./session-menu.ts)
- [CSS](./session-menu.scss)
- [Preview](./login-dropdown.json)
