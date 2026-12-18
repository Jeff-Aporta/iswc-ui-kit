---
tag: iswc-tenant-selector
tags:
  - iswc-tenant-selector
category: forms
status: public
source: ./tenant-selector.ts
style: ./tenant-selector.scss
preview: ./tenant-selector.json
---
# `<iswc-tenant-selector>`

## Propósito

Selector del cliente activo (empresa, organización, espacio) para apps con varios clientes. Solo elige: la app guarda la elección y recarga lo que dependa de ella. Con las opciones en jerarquía (las que declaran `padreId`) muestra además el camino del nodo activo y dice qué datos cambian con él.

## Cuándo usarlo

- En la barra de una app con sesión y varios clientes.
- En una app de locales (cadena → zona → local): la jerarquía y el alcance de datos salen del propio selector.

## Cuándo no usarlo

- Dentro de una vista: el cliente activo es uno para toda la app.
- Un valor cualquiera de formulario: `iswc-select`.
- Para elegir el local de una operación puntual (una reserva, una caja): `iswc-select` con sus opciones.

## Importación

```js
import './tenant-selector.js';
```

## Ejemplo mínimo

```html
<iswc-tenant-selector id="s"></iswc-tenant-selector>
<script type="module">
  const s = document.querySelector('#s');
  s.props = { opciones: [{ id: 1, nombre: 'Demo S.A.S.' }], activa: 1 };
  s.addEventListener('iswc-tenant-change', (e) => guardar(e.detail.id));
</script>
```

## API

### Atributos y propiedades

Los datos van por atributos o por `el.props = { … }` (se mezcla con lo anterior y solo repinta si algo cambió). Un arreglo o un objeto va como JSON en el atributo; las funciones, solo por `props`.

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `opciones` | `{ id, nombre, … }[]` | `[]` | Clientes del usuario (ver «Las opciones»). |
| `activa` | string \| number \| null | `null` | Id activo; sin él, la primera opción. |
| `icono` | string | `mdi:domain` | Ícono del select. |
| `etiqueta` | string | `Cliente activo` | `aria-label`. |
| `sin-opciones` | string | `Sin opciones` | Texto cuando no hay opciones (`withoutOptions` en `props`). |
| `jerarquia` | `auto` \| `visible` \| `oculta` | `auto` | `auto` muestra el camino solo si las opciones tienen `padreId`. |
| `alcance` | `auto` \| `visible` \| `oculta` | `auto` | `auto` muestra el alcance solo si la opción activa lo declara. |
| `titulo-jerarquia` | string | `Jerarquía` | Título del camino (`tituloJerarquia` en `props`); vacío = el texto del idioma. |
| `titulo-alcance` | string | `Alcance de datos` | Título del alcance (`tituloAlcance` en `props`); vacío = el texto del idioma. |

### Las opciones

Cada opción es un objeto; solo `id` y `nombre` son obligatorios.

| Clave | Tipo | Qué es |
| --- | --- | --- |
| `id` | string \| number | Identificador del nodo. |
| `nombre` | string | Nombre visible. |
| `padreId` | string \| number | Id del padre: con él las opciones forman la jerarquía (cadena → zona → local). |
| `alcance` | string | Qué datos cambian al activar este nodo. |
| `datos` | string | Detalle del alcance (nº de locales, registros…). |

### Slots

No tiene slots.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-tenant-change` | `TenantChangeDetail` | no |

<!-- /eventos -->

| Evento | Detalle | Cuándo |
| --- | --- | --- |
| `iswc-tenant-change` | `{ id, jerarquia?, alcance? }` | Al elegir otro cliente. `id` conserva su tipo; `jerarquia` son los nombres del camino (raíz → nodo) y `alcance` qué datos cambian. |

### Métodos y propiedades públicas

`props`: las claves de la tabla anterior, en camelCase.

### CSS parts

| Part | Elemento |
| --- | --- |
| `contenedor` | La caja que agrupa el selector, la jerarquía y el alcance. |
| `selector` | El `iswc-select`. |
| `jerarquia` | El `iswc-breadcrumb` con el camino del nodo activo. |
| `alcance` | La línea que dice qué datos cambian. |
| `sin-opciones` | La etiqueta sin opciones. |

### Custom states

No expone custom states.

### CSS custom properties

No define custom properties propias: toma los tokens del tema.

### Integración con formularios

No participa en formularios.

## Anatomía

```html
<div part="contenedor">
  <iswc-select part="selector"><iswc-icon slot="start"></iswc-icon><iswc-option>…</iswc-option></iswc-select>
  <iswc-breadcrumb part="jerarquia"><iswc-breadcrumb-item>…</iswc-breadcrumb-item></iswc-breadcrumb>
  <p part="alcance" role="status"><iswc-icon></iswc-icon><span>Alcance de datos</span><span>…</span></p>
</div>
```

## Comportamiento

- Sin opciones muestra una etiqueta en lugar del select.
- Elegir la opción activa no emite nada.
- Con `padreId` en las opciones, el desplegable sangra cada opción según su nivel y el camino del nodo activo se pinta debajo (migas de pan).
- El alcance de datos del nodo activo (su `alcance` y su `datos`) se pintan debajo y también como descripción de cada opción en el desplegable.
- Sin jerarquía ni alcance, el componente se comporta como el selector simple de siempre.

## Dependencias y componentes relacionados

Usa `iswc-select`, `iswc-option`, `iswc-tag`, `iswc-icon`, `iswc-breadcrumb` e `iswc-breadcrumb-item`.

## Accesibilidad

- El select lleva `aria-label` con `etiqueta`.
- El camino es un `iswc-breadcrumb` con su `aria-label` (el título de la jerarquía) y el nodo activo marcado con `aria-current`.
- La línea del alcance es una región `role="status"` con `aria-live="polite"`: al cambiar de cliente se anuncia qué datos cambian.

## Ejemplo avanzado

```html
<iswc-tenant-selector id="s"></iswc-tenant-selector>
<script type="module">
  const s = document.querySelector('#s');
  s.props = {
    opciones: [
      { id: 'c1', nombre: 'Cadena Norte', nivel: 'Cadena', alcance: 'Todos los locales de la cadena', datos: '12 locales' },
      { id: 'z1', nombre: 'Zona Centro', padreId: 'c1', nivel: 'Zona', alcance: 'Los locales de la zona', datos: '4 locales' },
      { id: 'l1', nombre: 'Local Centro', padreId: 'z1', nivel: 'Local', alcance: 'Solo este local', datos: 'ventas, mesas y caja' },
    ],
    activa: 'l1',
  };
  s.addEventListener('iswc-tenant-change', (e) => recargar(e.detail.jerarquia));
</script>
```

## Errores comunes

- Esperar que guarde la elección: eso lo hace quien oye el evento.
- Esperar que cambie `activa` solo: el componente avisa, la app guarda y vuelve a pintar.
- Poner la jerarquía en `opciones` sin `padreId`: sin `padreId` no hay camino (el selector sigue funcionando, pero sin jerarquía).

## Reglas para LLM

- Traduce tus datos a `{ id, nombre }`; el tag no conoce tu modelo.
- La jerarquía se declara con `padreId` (el padre, no la lista de hijos).
- El alcance es texto tuyo (`alcance`): el tag no inventa qué datos cambian.

## Fuentes

- [tenant-selector.ts](./tenant-selector.ts) · [tenant-selector.scss](./tenant-selector.scss) · [tenant-selector.json](./tenant-selector.json)
