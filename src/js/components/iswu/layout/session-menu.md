---
tag: iswc-session-menu
tags:
  - iswc-session-menu
category: layout
status: public
source: ./session-menu.ts
style: ./session-menu.css
preview: ./session-menu.json
---
# `<iswc-session-menu>`

## Propósito

La sesión en la barra: **una sola pieza con dos modos** (grupo 20 del plan del ecosistema).

- `mode="login"` (default): el botón "Entrar" que despliega usuario/contraseña (y opcionalmente pegar un
  token), con paso de elección entre opciones (p. ej. empresas de un usuario multi-empresa).
- `mode="session"`: el chip del usuario (avatar + primer nombre) con su menú: nombre completo, subtítulo
  (rol), los items propios (slot) y "Cerrar sesión".

El acceso compacto que antes era `iswc-login-dropdown` es el **alias** de este tag (el mismo con el modo
`login` fijado): una sola implementación.

No conoce ningún backend: no hace fetch, no guarda credenciales ni tokens. Emite `iswc-login-submit` y
`iswc-logout` y la app decide. Contrato WHAT: [`agents/specs/app-shell/spec.md`](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/app-shell/spec.md).

## Cuándo usarlo

- En el slot `actions` de `<iswc-app-shell>`: la barra que alterna entre "Entrar" y "usuario conectado".
- Acceso en la barra de una app (el modo `login`).
- Menú de la sesión activa (el modo `session`).

## Cuándo no usarlo

- Pantalla de login a página completa o con multi-cuenta/sesiones: usa `<iswc-login>`.
- Zona pública + protegida: `<iswc-login-gate>`.
- Selector de cuentas múltiples: `<iswc-login mode="multi">`.

## Importación

```js
await L.load('iswc-session-menu');
```

Dentro de `<iswc-app-shell>` la paleta de marca se carga sola. Usado sin shell, pide la paleta
(`await L.loadPageStyles(['iswc-palettes-default'])`) o los botones quedan en la base neutra.
Iconos locales (sin api.iconify.design): ver `app-shell.md` → «Iconos sin depender de api.iconify.design».

## Ejemplo mínimo

```html
<iswc-session-menu id="sesion" slot="actions" mode="session" name="Ana María Pérez" subtitle="Administradora">
  <iswc-dropdown-item value="perfil">Mi perfil</iswc-dropdown-item>
</iswc-session-menu>
<script type="module">
  sesion.addEventListener('iswc-login-submit', async (e) => {
    sesion.loading = true;
    try {
      const u = await miApi.login(e.detail);
      sesion.logged = true;
      sesion.setAttribute('name', u.nombre);
      sesion.setAttribute('subtitle', u.rol);
    } catch (err) { sesion.error = err.message; }
    finally { sesion.loading = false; }
  });
  sesion.addEventListener('iswc-logout', () => { miApi.logout(); sesion.logged = false; });
</script>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `mode` | `login` \| `session` | Qué muestra la pieza. Default `login`. |
| `logged` | boolean | Puente: hay sesión (equivale a `mode="session"` si no se puso `mode`). |
| `label` | string | Texto del disparador del acceso (default "Entrar"; se oculta < 52rem). |
| `heading` | string | Título opcional del panel de acceso. |
| `placement` | placement | Del desplegable (default `bottom-end`). |
| `modes` | string | `password` (default), `token` o `password token` (muestra selector). |
| `remember` | boolean | Estado inicial de "Recordar". |
| `open` | boolean | Desplegable abierto (reflejado). |
| `password-label`, `token-label` | string | Rótulos de los modos (default "Usuario", "Token"). |
| `token-placeholder` | string | Default "Pega el token". |
| `choices-heading` | string | Texto sobre la lista (default "Elige con cuál entrar"). |
| `back-label` | string | Default "Volver". |
| `name` | string | Nombre completo (el disparador muestra el primer nombre; se oculta < 52rem). |
| `subtitle` | string | Línea secundaria del perfil (rol, empresa, correo…). |
| `avatar` | string | URL de la imagen; sin ella, iniciales de `name`. |
| `logout-label` | string | Default "Cerrar sesión". |
| `tab-label`, `extra-label` | string | Rótulos de las pestañas del acceso. |

#### Propiedades públicas

| Propiedad | Tipo | Notas |
| --- | --- | --- |
| `mode` | `login` \| `session` | Atajo del atributo. |
| `logged` | boolean | Atajo del atributo (puente: `mode="session"`). |
| `error` | string | Mensaje visible en el panel; `''` lo quita. |
| `loading` | boolean | Bloquea el envío y muestra carga. |
| `choices` | `{ id, label, icon? }[]` | Si no está vacío, muestra la lista en lugar del formulario. |
| `open` | boolean | Atajo del atributo. |

### Slots

| Slot | Contenido |
| --- | --- |
| (default) | `<iswc-dropdown-item>` propios, y `<iswc-login mode="multi" compact>` para cambiar de cuenta, entre el perfil y "Cerrar sesión". Solo en el modo `session`. |
| `extra` | Segunda pestaña del acceso (solo en el modo `login`). Sin él no hay pestañas. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-login-submit` | `{ username: string; password: string }` | no |
| `iswc-logout` | `Record<string, never>` | no |

<!-- /eventos -->

| Evento | `detail` | Cuándo |
| --- | --- | --- |
| `iswc-login-submit` | `{ mode, username, password, remember, provider?, token?, choice? }` | Envío del acceso (modo `login`). Uno por envío. |
| `iswc-logout` | `{}` | Clic en "Cerrar sesión" (modo `session`). |
| `iswc-select` | `{ item }` | Clic en un item propio. El de salida no se emite como `iswc-select`. |

`mode` (el del evento) es `'password'` o `'token'`. Al elegir una opción de `choices` se reemite con las
credenciales del envío anterior más `choice`.

### Métodos y propiedades públicas

| Método | Qué hace |
| --- | --- |
| `show()` / `hide()` | Abre/cierra el desplegable del modo activo. |
| `reset()` | Sin error, sin carga, sin opciones, contraseña y token vacíos, panel cerrado. |

### CSS parts

| Part | Nodo |
| --- | --- |
| `trigger` | Disparador (el del acceso o el del usuario, según el modo). |
| `panel`, `heading` | Contenido del panel de acceso y su título. |
| `modes`, `mode` | Selector de modo y cada opción. |
| `login` | El `<iswc-login compact>` interno. |
| `token`, `token-input`, `error` | Modo token, su campo y su error. |
| `choices`, `choice`, `back` | Lista de opciones, cada opción y "Volver". |
| `tabs`, `tab-main`, `tab-extra`, `extra` | Pestañas del acceso. |
| `avatar`, `name` | Disparador de la sesión. |
| `profile`, `profile-name`, `profile-subtitle` | Bloque de perfil del menú. |
| `logout` | Item "Cerrar sesión". |

### Custom states

| State | Cuándo | Uso |
| --- | --- | --- |
| `logged` | Modo `session` | `iswc-session-menu:state(logged)` |
| `loading` | `loading = true` | `iswc-session-menu:state(loading)` |
| `choosing` | Hay `choices` | `iswc-session-menu:state(choosing)` |
| `open` | Desplegable abierto | `iswc-session-menu:state(open)` |

### CSS custom properties

| Variable | Default |
| --- | --- |
| `--iswc-login-dropdown-width` | `17em` (el panel del acceso) |
| `--iswc-login-dropdown-surface`, `--iswc-login-dropdown-border` | `--iswc-surface`, `--iswc-border` |
| `--iswc-login-dropdown-radius`, `--iswc-login-dropdown-shadow` | radio y sombra del panel de acceso |
| `--iswc-session-menu-surface`, `--iswc-session-menu-border` | superficie y borde del menú |
| `--iswc-session-menu-radius`, `--iswc-session-menu-shadow` | radio y sombra |
| `--iswc-session-menu-label-display` | en pantalla angosta el botón de acceso queda en su icono; `inline` deja también el texto (una portada, donde es la acción principal) |

## Comportamiento

- Los dos modos viven siempre en el shadow; `mode` solo conmuta la visibilidad (no recrea iconos).
- Todo en `em`: el `font-size` del contexto escala el chip y el panel.
- Al abrir el acceso enfoca el usuario (o el token, o la primera opción).
- `remember` solo viaja como booleano en el evento. **El kit no guarda contraseñas**: si la app
  quiere recordar, que use el gestor de contraseñas del navegador (los campos traen `autocomplete`).

## Dependencias y componentes relacionados

`<iswc-dropdown>`, `<iswc-dropdown-item>`, `<iswc-login>`, `<iswc-button>`, `<iswc-icon>`,
`<iswc-callout>`, `<iswc-avatar>`, `<iswc-divider>`. Va en `<iswc-app-shell>`.

El tag viejo del acceso, [`iswc-login-dropdown`](./login-dropdown.md), es su alias (puente mínimo: se
retira del registro el 12-dic-2027).

## Accesibilidad

- El disparador del acceso tiene `aria-label`, `aria-haspopup`, `aria-expanded` (de `<iswc-dropdown>`).
- El disparador de la sesión lleva `aria-label="Sesión de <name>"`; el menú hereda de `<iswc-dropdown>`
  flechas, Escape y foco. "Cerrar sesión" usa `color="danger"`.
- El selector de modo es `tablist` con flechas/Home/End.
- Los errores son `role="alert"`.

## Ejemplo avanzado

```html
<iswc-session-menu mode="session" name="Ana María Pérez" subtitle="Administradora" avatar="/u/ana.png">
  <iswc-dropdown-item value="perfil"><iswc-icon slot="icon" icon="mdi:account"></iswc-icon>Mi perfil</iswc-dropdown-item>
  <iswc-dropdown-item value="ajustes">Ajustes</iswc-dropdown-item>
</iswc-session-menu>
```

## Errores comunes

- Pintar avatar y menú a mano en la app: usa `name`/`subtitle`/`avatar` y el slot.
- Esperar `iswc-select` del item de salida: es `iswc-logout`.
- Poner los dos tags (`iswc-session-menu` y `iswc-login-dropdown`) a la vez: es la misma pieza.

## Reglas para LLM

- El tag no lee tokens ni JWT: la app pone `logged`, `name` y `subtitle`.
- Un solo tag con dos modos: no crees un segundo componente para el acceso.
- Items extra = `<iswc-dropdown-item>` en el slot, y [`<iswc-login mode="multi" compact>`](login.md) para las cuentas; nada de HTML suelto.
- No acoples roles, "ver como" ni permisos de un backend: van como items propios.

## Fuentes

- `src/components/layout/session-menu.ts`, `session-menu.scss`.
- Spec: [`agents/specs/app-shell/spec.md`](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/app-shell/spec.md).
