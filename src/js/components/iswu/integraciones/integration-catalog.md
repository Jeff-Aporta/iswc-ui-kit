---
tag: iswc-integration-catalog
tags:
  - iswc-integration-catalog
category: integraciones
status: public
source: ./integration-catalog.ts
style: ./integration-catalog.scss
preview: ./integration-catalog.json
---
# `<iswc-integration-catalog>`

## Propósito

El catálogo de integraciones: la lista filtrable por país, por categoría y por estado, con la ficha de cada integración.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados. La ficha se pinta con `<iswc-card>` (la tarjeta del kit).

## Cuándo usarlo

- La pantalla de integraciones: el catálogo de las plataformas con las que el negocio conversa.
- Cuando las integraciones viven en la base de datos del navegador (motor de DER, la tabla `integraciones`).
- Cuando hay que filtrar por país, por categoría y por estado antes de elegir una.
- Cuando quien usa el componente tiene que enterarse del filtro o de la integración elegida (para abrir su credencial o refrescar la lista).

## Cuándo no usarlo

- Para ver o cambiar la credencial de una integración: usa la pieza de credenciales (la de la API).
- Para la bandeja de pedidos de una plataforma: usa `<iswc-delivery-board>`.
- Para la bitácora de las llamadas: usa la bitácora de eventos.

## Importación

```js
import './integration-catalog.js';
```

## Ejemplo mínimo

```html
<iswc-integration-catalog base="iswc-demo-integraciones"></iswc-integration-catalog>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | La base de datos del navegador de las integraciones. Vacío = solo la propiedad. Por defecto `iswc-integraciones`. |
| `integraciones` | JSON | Las integraciones (la semilla cuando la base de datos está vacía): `id`, `proveedor`, `pais`, `categoria`, `estado`, `descripcion`, `version`, `documentacion` y `secretRef`. |
| `pais` | string | El filtro por país (vacío = todos). |
| `categoria` | string | El filtro por categoría (vacío = todas). |
| `estado` | string | El filtro por estado (vacío = todos). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `base` | lectura/escritura | La base de datos del navegador. |
| `integraciones` | lectura/escritura | Las integraciones (la semilla). |
| `pais` | lectura/escritura | El filtro por país. |
| `categoria` | lectura/escritura | El filtro por categoría. |
| `estadoIntegracion` | lectura/escritura | El filtro por estado (el atributo es `estado`). |
| `integracionesVisibles` | solo lectura | Las integraciones que pasan el filtro. |
| `total` | solo lectura | Cuántas integraciones hay (antes del filtro). |
| `filtros` | solo lectura | Los tres filtros que hay puestos. |
| `seleccion` | solo lectura | La integración elegida (su ficha). |

### Slots

| Slot | Contenido |
| --- | --- |
| `cabecera` | Lo que se pinta en la cabecera (la app). |
| `vacio` | Lo que se pinta cuando no hay integraciones que mostrar. |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-integration-filter` | `{ pais, categoria, estado }` | Cambió uno de los filtros. |
| `iswc-integration-select` | `{ integracion }` | Se eligió una integración (su ficha). |
| `iswc-integration-load` | `{ total }` | Las integraciones se cargaron. |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `limpiarFiltros()` | Quita los tres filtros (se ve todo) y avisa `iswc-integration-filter`. |
| `seleccionar(id)` | Elige una integración y avisa `iswc-integration-select`. |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La pieza (todo). |
| `cabecera` | La cabecera (el título y el conteo). |
| `titulo` | El título del catálogo. |
| `conteo` | El conteo (`aria-live`: cuántas se ven de cuántas hay). |
| `filtros` | La fila de los filtros. |
| `filtro` | Un filtro (la etiqueta y la lista). |
| `filtro-etiqueta` | La etiqueta del filtro. |
| `filtro-control` | La lista del filtro. |
| `limpiar` | El botón de quitar los filtros. |
| `lista` | La rejilla de las fichas. |
| `ficha` | Una ficha (la tarjeta de la integración). |
| `tarjeta` | La tarjeta (`<iswc-card>`). |
| `proveedor` | El nombre del proveedor. |
| `estado` | La pastilla del estado. |
| `descripcion` | Lo que hace la integración. |
| `datos` | Los datos de la ficha (país, categoría, versión, documentación). |
| `dato` | Un dato (la etiqueta y el valor). |
| `dato-etiqueta` | La etiqueta del dato. |
| `dato-valor` | El valor del dato. |
| `vacio` | El aviso cuando no hay nada que mostrar. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Se está leyendo la base de datos del navegador. |
| `empty` | No hay integraciones que mostrar. |
| `filtered` | Hay algún filtro puesto. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-integration-catalog-bg` | `--iswc-bg` | El fondo de la pieza. |
| `--iswc-integration-catalog-surface` | `--iswc-bg-elev` | El fondo de la superficie. |
| `--iswc-integration-catalog-text` | `--iswc-text` | El texto. |
| `--iswc-integration-catalog-muted` | `--iswc-text-soft` | El texto secundario (las etiquetas). |
| `--iswc-integration-catalog-border` | `--iswc-control-border` | Los bordes de los controles. |
| `--iswc-integration-catalog-control-bg` | `--iswc-control-bg` | El fondo de los controles. |
| `--iswc-integration-catalog-control-text` | `--iswc-control-text` | El texto de los controles. |
| `--iswc-integration-catalog-radius` | `--iswc-radius-sm` | El radio de los controles. |
| `--iswc-integration-catalog-accent` | `--iswc-focus` | El anillo de foco. |

## Comportamiento

1. **Tres filtros, uno por dimensión**: país, categoría y estado; cada lista se arma con los valores que HAY en el catálogo (nada de valores inventados).
2. **La base de datos manda**: las integraciones se leen de la tabla `integraciones` cuando hay `base` y la tabla tiene filas; si no, se usan las de la propiedad `integraciones`.
3. **La ficha es una tarjeta**: cada integración se pinta con `<iswc-card>` (el proveedor en la cabecera, el estado al lado, la descripción y los datos en el cuerpo).
4. **El filtro es acumulativo**: los tres filtros se aplican a la vez (país Y categoría Y estado).
5. **El botón de limpiar**: quita los tres filtros de golpe y avisa `iswc-integration-filter`.
6. **Eligiendo una ficha**: con el ratón o con el teclado (`Enter` o `Space`) se avisa `iswc-integration-select` y la ficha queda marcada (`aria-pressed`).
7. **Sin resultados**: si el filtro deja la lista vacía, se dice que ninguna integración lo pasa (si no hay filtro, se dice que no hay integraciones).

## Dependencias y componentes relacionados

- `<iswc-card>` — la tarjeta de la ficha de cada integración.
- `<iswc-tag>` — la pastilla de un estado suelta (aquí la pastilla la pinta el propio catálogo).
- `<iswc-empty-state>` — el aviso de que no hay nada (la pieza la pinta en su shadow).
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- Los tres filtros son listas nativas (`<select>`) con su `<label>`: se recorren con el teclado y se leen con el lector de pantalla.
- El conteo va con `aria-live="polite"`: al filtrar se anuncia cuántas integraciones se ven.
- Cada ficha es un botón (`role="button"` con `tabindex="0"`): `Enter` y `Space` la eligen, y su nombre accesible dice qué proveedor y en qué país está.
- La ficha elegida se marca con `aria-pressed="true"`.
- El anillo de foco se ve en las listas, en el botón de limpiar y en las fichas.

## Ejemplo avanzado

```html
<iswc-integration-catalog id="catalogo" base="iswc-demo-integraciones"></iswc-integration-catalog>
<script>
  const catalogo = document.getElementById('catalogo');
  catalogo.addEventListener('iswc-integration-filter', (e) => {
    console.log('Filtro', e.detail.pais, e.detail.categoria, e.detail.estado);
  });
  catalogo.addEventListener('iswc-integration-select', (e) => {
    console.log('Elegida', e.detail.integracion.proveedor);
  });
</script>
```

## Errores comunes

- Esperar que el componente traiga las integraciones de la plataforma: las trae la app (por la propiedad) o la base de datos del navegador.
- Filtrar por un país que no está en el catálogo: la lista del filtro solo tiene los países que hay.
- Poner el secreto de la credencial en la ficha: la ficha lleva la REFERENCIA (`secretRef`), nunca el secreto.
- Esperar que el componente active una integración: solo avisa; activarla es de otra pieza.

## Reglas para LLM

- La entidad de las integraciones (la tabla `integraciones`) vive en `utils/integraciones-der.ts`: una sola definición.
- La ficha se pinta con `<iswc-card>`: no se rehace la tarjeta con HTML suelto.
- `estado` es un método de los custom states: la propiedad del filtro por estado se llama `estadoIntegracion`.
- El componente es de solo lectura: no activa, no borra y no guarda integraciones.
- Los tres filtros son acumulativos: para ver todo hay que quitar los tres.

## Fuentes

- [JavaScript](./integration-catalog.ts)
- [Reglas del catálogo](./utils/integration-catalog.ts)
- [Base de datos](./utils/integraciones-der.ts)
- [CSS](./integration-catalog.scss)
- [Preview](./integration-catalog.json)
