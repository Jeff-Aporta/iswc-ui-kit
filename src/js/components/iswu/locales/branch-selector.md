---
tag: iswc-branch-selector
tags:
  - iswc-branch-selector
category: locales
status: public
source: ./branch-selector.ts
style: ./branch-selector.scss
preview: ./branch-selector.json
---
# `<iswc-branch-selector>`

## Propósito

El selector de local de una cadena: la jerarquía (cadena → zona → local), el camino del nodo activo y el aviso del alcance de los datos (qué se ve al cambiar de local).

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- En la cabecera o en el menú de una app con varios locales: para elegir en qué local se trabaja.
- Cuando los locales están en la MISMA base de datos del resto de la app (motor de DER del navegador).
- Cuando hay que avisar del alcance: si el nodo activo es una cadena o una zona, se ven los datos de varios locales.

## Cuándo no usarlo

- Para elegir el cliente de la app (la empresa o la organización): usa `<iswc-tenant-selector>` (un desplegable plano).
- Para dar de alta o editar un local: esta pieza solo elige.
- Para comparar locales: usa el panel de métricas, no el selector.

## Importación

```js
import './branch-selector.js';
```

## Ejemplo mínimo

```html
<iswc-branch-selector base="iswc-demo-locales" activa="l-1"></iswc-branch-selector>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | La base de datos del navegador de la que se leen los locales. Vacío = solo la propiedad. Por defecto `iswc-branch-selector`. |
| `activa` | string | El id del nodo activo (vacío = el guardado en la base de datos o el primero). |
| `locales` | json | Los locales (la semilla cuando la base de datos está vacía): `[{"id":"c-1","nombre":"Cadena Norte","tipo":"cadena"},{"id":"z-1","nombre":"Zona Centro","tipo":"zona","padreId":"c-1"},{"id":"l-1","nombre":"Local Centro","tipo":"local","padreId":"z-1","codigo":"SUC-03"}]`. |
| `alcance` | enum | `auto` (el aviso solo si el nodo lo declara), `visible` (siempre) u `oculta` (nunca). Por defecto `auto`. |
| `etiqueta` | string | El título del selector (vacío = el texto del idioma). |
| `busqueda` | string | La búsqueda (el texto que se escribe para filtrar). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `base` | lectura/escritura | La base de datos del navegador. |
| `activa` | lectura/escritura | El id del nodo activo. |
| `locales` | lectura/escritura | Los locales (la semilla). |
| `alcance` | lectura/escritura | El aviso del alcance (`auto`, `visible` u `oculta`). |
| `etiqueta` | lectura/escritura | El título del selector. |
| `busqueda` | lectura/escritura | La búsqueda. |
| `visibles` | solo lectura | Los locales que se pintan (en el orden de la jerarquía y filtrados). |
| `localActual` | solo lectura | El nodo activo (o `null`). |
| `ruta` | solo lectura | El camino del nodo activo (los nombres de la raíz al nodo). |
| `total` | solo lectura | Cuántos locales hay. |

### Slots

| Slot | Contenido |
| --- | --- |
| — | El componente no tiene slots (los datos los pone la base de datos o la propiedad `locales`). |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-branch-load` | `{ total, origen }` | Los locales se cargaron (`origen`: `base` o `propiedad`). |
| `iswc-branch-change` | `{ id, tipo, nombre, jerarquia, alcance, datos }` | Se eligió un nodo (un local, una zona o una cadena). |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `elegir(id)` | Elige un nodo (lo eligen las opciones de la lista). |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La caja del selector. |
| `cabecera` | La cabecera (el título y el camino). |
| `titulo` | El título del selector. |
| `ruta` | El camino del nodo activo (la cadena, la zona y el local). |
| `filtro` | La fila de la búsqueda (la etiqueta y el control). |
| `filtro-etiqueta` | La etiqueta de la búsqueda. |
| `filtro-control` | El control de la búsqueda (el `input`). |
| `lista` | La lista de las opciones (el grupo de radios). |
| `opcion` | Una opción de la lista (la cadena, la zona o el local). |
| `opcion-input` | El radio de la opción. |
| `opcion-nombre` | El nombre del nodo. |
| `opcion-codigo` | El código del local. |
| `vacio` | El aviso de que no hay nada que mostrar. |
| `alcance` | El aviso del alcance de los datos. |
| `alcance-titulo` | El título del aviso. |
| `alcance-texto` | El texto del alcance. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Está leyendo la base de datos del navegador. |
| `empty` | No hay locales que mostrar (la base está vacía o la búsqueda no coincide). |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-branch-bg` | `--iswc-bg` | El fondo de la caja. |
| `--iswc-branch-surface` | `--iswc-bg-elev` | El fondo de la opción al pasar por encima y del control de búsqueda. |
| `--iswc-branch-text` | `--iswc-text` | El texto. |
| `--iswc-branch-muted` | `--iswc-text-soft` | El texto de las etiquetas y del aviso. |
| `--iswc-branch-border` | `--iswc-border` | El borde de la caja, de las opciones y del aviso. |
| `--iswc-branch-radius` | `--iswc-radius-sm` | El radio de la caja, de las opciones y del aviso. |
| `--iswc-branch-accent` | `--iswc-color-brand` | El color de acento (el foco y el borde del aviso). |
| `--iswc-branch-warn` | `--iswc-color-warning` | El borde del aviso cuando el nodo es una cadena o una zona. |

### Integración con formularios

El componente NO es un control de formulario: los locales se leen de la base de datos del navegador (motor de DER), no del `FormData` de la página.

## Comportamiento

1. **La lista** muestra los locales en el orden de la jerarquía: la cadena, sus zonas y los locales de cada zona (con la sangría de su nivel).
2. **El camino** de la cabecera dice dónde está el nodo activo (cadena · zona · local). Sin `activa` (y sin selección guardada), el nodo activo es el primer local de la cadena.
3. **La búsqueda** filtra por nombre o por código: solo quedan los nodos que coinciden y sus antecesores (para que se vea el camino).
4. **Al elegir un nodo** se suelta `iswc-branch-change` (con el id, el tipo, el nombre, el camino y el alcance) y la elección se guarda en la base de datos del navegador (al recargar, vuelve al local elegido).
5. **El aviso del alcance** dice qué datos cambian: con `alcance="auto"` solo sale si el nodo lo declara; con `visible` sale siempre y con `oculta"` nunca. La cadena y la zona avisan (se ven datos de varios locales) y el local informa.
6. **La base de datos manda**: si la base tiene locales, se pintan ellos (y la propiedad ya no los cambia). Sin base de datos (o con `base` vacío), se pinta lo que llega en la propiedad `locales`.
7. **La carga** se avisa con `iswc-branch-load` (con cuántos locales hay y de dónde salieron).

## Dependencias y componentes relacionados

- `<iswc-tenant-selector>` — el selector del cliente de la app (este elige el local dentro de la cadena).
- `<iswc-callout>` — el aviso de alcance en versión destacada.
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- El shadow delega el foco (`delegatesFocus`): el foco entra en el control de búsqueda.
- La lista es un grupo de radios (`role="radiogroup"` con `aria-label`): las flechas recorren los locales y el `Tab` sale del grupo.
- Cada opción es una etiqueta con su radio: el nombre y el código se leen con el radio.
- La jerarquía se dice con la sangría Y con el camino de la cabecera (el texto, no solo la posición).
- El aviso del alcance es una región `role="status"` con `aria-live="polite"`: al cambiar de local, el lector de pantalla oye el alcance nuevo.
- El estado del nodo se dice con TEXTO («cadena», «zona», «local»), no solo con la sangría.
- El «no hay locales» se dice con texto, no con una caja vacía.

## Ejemplo avanzado

```html
<iswc-branch-selector id="selector" base="iswc-demo-locales" alcance="visible"></iswc-branch-selector>
<script>
  document.getElementById('selector').addEventListener('iswc-branch-change', (e) => {
    console.log('Local elegido', e.detail.nombre, e.detail.jerarquia.join(' > '));
    console.log('Alcance', e.detail.alcance);
  });
</script>
```

## Errores comunes

- Poner en `locales` un JSON que no es un array: el selector se queda sin locales (y lo dice).
- Poner un `padreId` que no existe: ese nodo queda como raíz (aparece arriba, sin sangría).
- Esperar que el `alcance="auto"` avise siempre: solo avisa si el nodo declara `alcance` o `datos` (usa `visible` para que avise siempre).
- Dejar `base` con el nombre de otra base que use otras tablas: el motor de DER del navegador no admite dos conexiones con tablas distintas en la misma base.

## Reglas para LLM

- Los datos vienen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) o de la propiedad `locales`; la base manda.
- La jerarquía es la de las tablas de la app: `cadena` → `zona` → `local` (la columna `padre_id`).
- La pieza ESCRIBE: al elegir un local, la elección se guarda en la base de datos del navegador.
- Los eventos son `iswc-branch-load` y `iswc-branch-change`.
- La jerarquía (el camino y la profundidad) la calcula el módulo compartido `jerarquia.ts` (lo usa también `iswc-tenant-selector`): no hay dos copias.

## Fuentes

- [JavaScript](./branch-selector.ts)
- [Reglas del selector](./utils/branch-selector.ts)
- [CSS](./branch-selector.scss)
- [Preview](./branch-selector.json)
