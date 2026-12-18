---
tag: iswc-progress-bar
tags:
  - iswc-progress-bar
category: feedback
status: alias
source: ./progress-ring.ts
style: ./progress-ring.scss
preview: ./progress-bar.json
---
# `<iswc-progress-bar>`

## Propósito

> Alias de `<iswc-progress-ring>`: la MISMA pieza con la forma `bar` ya fijada. El tag sigue enrutando (su ficha y su demo se conservan), pero la implementacion es una sola: la de `<iswc-progress-ring>`.

El progreso es UNA pieza con dos formas: el anillo (`shape="ring"`, por defecto) y la barra (`shape="bar"`). La barra de progreso es el anillo con la forma de barra: misma medida (`value`, `min`, `max`), mismo texto y mismo color.

Este módulo registra `<iswc-progress-bar>`.

## Cuándo usarlo

Estado, progreso, confirmación, carga o resultado de operaciones.

## Cuándo no usarlo

No saturar interfaz con señales redundantes o alertas sin acción.

## Importación

```js
import './status/progress-ring.js';
```

## Ejemplo mínimo

```html
<iswc-progress-bar value="65" label="Carga"></iswc-progress-bar>
<iswc-progress-bar indeterminate label="Procesando"></iswc-progress-bar>
```

Quien quiera la barra usa la pieza publica con la forma fijada:

```html
<iswc-progress-ring shape="bar" value="65" label="Carga"></iswc-progress-ring>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `value` | string/según contrato | Fuente define default/restricción. |
| `min` | number | El minimo de la medida (0). |
| `max` | number | El maximo de la medida (100). |
| `shape` | `ring` / `bar` | La forma del progreso (`bar` ya fijada en este alias). |
| `label` | string | Nombre accesible (`aria-label`). No se pinta: el texto visible va en el slot. |
| `indeterminate` | boolean | Sin progreso real: una franja recorre la barra. |
| `color` | `brand` / `info` / `success` / `warning` / `danger` | Color de la barra (default `brand`). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `value` | lectura/escritura | Declarada por clase. |
| `min` | lectura/escritura | Declarada por clase. |
| `max` | lectura/escritura | Declarada por clase. |
| `shape` | lectura/escritura | Declarada por clase. |
| `label` | lectura/escritura | Declarada por clase. |
| `indeterminate` | lectura/escritura | Declarada por clase. |

### Slots

| Slot | Uso |
| --- | --- |
| `default` | Contenido proyectado. |

### Eventos


| Evento | Descripción |
| --- | --- |

No expone.


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-progress-bar');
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
| `progress-bar` | Personalizable con `::part(progress-bar)`. |
| `track` | Personalizable con `::part(track)`. |
| `indicator` | Personalizable con `::part(indicator)`. |
| `label` | Personalizable con `::part(label)`. |

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--track-height` | Token leído o definido por componente. |
| `--iswc-control-bg` | Token leído o definido por componente. |
| `--iswc-font-family` | Token leído o definido por componente. |
| `--iswc-text-soft` | Token leído o definido por componente. |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

El slot por defecto es el texto bajo la barra («Subiendo 4 de 10»); sin contenido no reserva espacio. `aria-valuetext` da siempre el porcentaje y `aria-label` el nombre. Con movimiento reducido la franja indeterminada va más lenta, nunca quieta.

Documentación de cabecera preservada desde fuente:

> <iswc-progress-bar> — Web Component (vanilla).
> Atributos
>   value           number 0–100
>   label           string — aria-label
>   indeterminate   boolean
> Slots: default — etiqueta interna
> role=progressbar
> CSS Parts: ::part(progress-bar) ::part(indicator) ::part(label)

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)

Tags del módulo: `<iswc-progress-bar>`.

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-label`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, `aria-valuetext`.

## Ejemplo avanzado

```html
<iswc-progress-bar value="65" label="Carga"></iswc-progress-bar>
<iswc-progress-bar indeterminate label="Procesando"></iswc-progress-bar>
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

- [JavaScript](./progress-bar.ts)
- [CSS](./progress-bar.scss)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./progress-bar.json)
