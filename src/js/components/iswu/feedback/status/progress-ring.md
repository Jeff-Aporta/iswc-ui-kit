---
tag: iswc-progress-ring
tags:
  - iswc-progress-ring
category: feedback
status: public
source: ./progress-ring.ts
style: ./progress-ring.scss
preview: ./progress-ring.json
---
# `<iswc-progress-ring>`

## Propósito

<iswc-progress-ring>

El progreso es UNA pieza con dos formas: el anillo (`shape="ring"`, por defecto) y la barra (`shape="bar"`). La medida va de `min` a `max` (0 a 100 por defecto), asi que el mismo anillo sirve de barra y de indicador con rango.

`<iswc-progress-bar>` es su alias: la MISMA pieza con la forma de barra ya fijada.

Este módulo registra `<iswc-progress-ring>`.

## Cuándo usarlo

Estado, progreso, confirmación, carga o resultado de operaciones.

## Cuándo no usarlo

No saturar interfaz con señales redundantes o alertas sin acción.

## Importación

```js
import './progress-ring.js';
```

## Ejemplo mínimo

```html
<span style="font-size:4rem">
<iswc-progress-ring value="75" label="75%"></iswc-progress-ring>
</span>
```

La misma pieza, con la forma de barra:

```html
<iswc-progress-ring shape="bar" value="65" label="Subiendo"></iswc-progress-ring>
```

Con su rango (un anillo con `min` y `max`):

```html
<iswc-progress-ring min="0" max="120" value="60" label="60 de 120"></iswc-progress-ring>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `value` | string/según contrato | Fuente define default/restricción. |
| `min` | number | El minimo de la medida (0). |
| `max` | number | El maximo de la medida (100). |
| `shape` | `ring` / `bar` | La forma del progreso (`ring` por defecto). |
| `label` | string/según contrato | Fuente define default/restricción. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `value` | lectura/escritura | Declarada por clase. |
| `min` | lectura/escritura | Declarada por clase. |
| `max` | lectura/escritura | Declarada por clase. |
| `shape` | lectura/escritura | Declarada por clase. |
| `label` | lectura/escritura | Declarada por clase. |

### Slots

No expone.

### Eventos


| Evento | Descripción |
| --- | --- |

No expone.


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-progress-ring');
el.addEventListener('click', (e) => {
  console.log('click', e.detail);
});
```

</details>

### Métodos y propiedades públicas

No expone.

Propiedades públicas aparecen en tabla anterior; APIs heredadas se verifican en dependencia base.

### CSS parts

| Part | Uso |
| --- | --- |
| `progress-ring` | Personalizable con `::part(progress-ring)`. |
| `progress-bar` | Personalizable con `::part(progress-bar)`. |
| `track` | Personalizable con `::part(track)`. |
| `indicator` | Personalizable con `::part(indicator)`. |
| `label` | Personalizable con `::part(label)`. |

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--track-width` | Token leído o definido por componente. |
| `--indicator-width` | Token leído o definido por componente. |
| `--track-color` | Token leído o definido por componente. |
| `--iswc-control-border` | Token leído o definido por componente. |
| `--indicator-color` | Token leído o definido por componente. |
| `--iswc-accent` | Token leído o definido por componente. |
| `--iswc-color-brand-500` | Token leído o definido por componente. |
| `--iswc-font-family` | Token leído o definido por componente. |
| `--iswc-text` | Token leído o definido por componente. |
| `--iswc-progress-bar-track-height` | Token leído o definido por componente. |
| `--iswc-progress-bar-track-color` | Token leído o definido por componente. |
| `--iswc-progress-bar-color` | Token leído o definido por componente. |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

Con `indeterminate` un arco gira sin porcentaje; con movimiento reducido gira más lento, nunca se detiene. El anillo mide 1em: se escala con `font-size` (por debajo de ~3em el rótulo central deja de leerse). La forma `bar` mide el ancho del contenedor y su texto va en el slot.

Documentación de cabecera preservada desde fuente:

> <iswc-progress-ring> — Web Component (vanilla).
> El progreso es UNA pieza con dos formas: el anillo (shape="ring", por defecto) y la barra
> (shape="bar"). La medida va de min a max (0 a 100 por defecto).
> Atributos
>   value   number — el valor de la medida
>   min     number — el minimo de la medida (0)
>   max     number — el maximo de la medida (100)
>   shape   ring | bar — la forma del progreso (ring)
>   label   string — aria-label / texto central
> CSS Parts: ::part(progress-ring) ::part(progress-bar) ::part(track) ::part(indicator) ::part(label)

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)

Tags del módulo: `<iswc-progress-ring>`.

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-label`, `aria-hidden`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`.

## Ejemplo avanzado

```html
<span style="font-size:4rem">
<iswc-progress-ring value="75" label="75%"></iswc-progress-ring>
</span>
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

- [JavaScript](./progress-ring.ts)
- [CSS](./progress-ring.scss)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./progress-ring.json)
