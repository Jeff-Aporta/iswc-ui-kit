---
tag: iswc-spinner
tags:
  - iswc-spinner
category: feedback
status: public
source: ./spinner.ts
style: ./spinner.scss
preview: ./spinner.json
---
# `<iswc-spinner>`

## Propósito

Indicador de carga animado. Es la UNA pieza de los estados de carga: el anillo, su etiqueta
(`label`) y su modo capa (`overlay`).

Este módulo registra `<iswc-spinner>` y su alias `<iswc-loading>` (el puente de los nombres viejos).

## Cuándo usarlo

Estado, progreso, confirmación, carga o resultado de operaciones.

## Cuándo no usarlo

No saturar interfaz con señales redundantes o alertas sin acción.

## Importación

```js
import './spinner.js';
```

## Ejemplo mínimo

```html
<iswc-spinner></iswc-spinner>
<iswc-spinner label="Cargando mensajes…"></iswc-spinner>
<iswc-spinner overlay label="Cargando…"></iswc-spinner>
```

## API

### Atributos y propiedades

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `label` | string | "" | La etiqueta: el texto que acompaña al anillo. |
| `overlay` | boolean | false | El modo capa: el anillo se centra sobre un velo que tapa la superficie. |

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `label` | string | La etiqueta (se refleja). |
| `overlay` | boolean | El modo capa (presencia del atributo). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `label` | lectura/escritura | Declarada por clase. |
| `overlay` | lectura/escritura | Declarada por clase. |

### Slots

No expone.

### Eventos


| Evento | Descripción |
| --- | --- |

No expone.


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-spinner');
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
| `spinner` | Personalizable con `::part(spinner)`. |
| `etiqueta` | La etiqueta: personalizable con `::part(etiqueta)`. |

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--track-width` | Token leído o definido por componente. |
| `--track-color` | Token leído o definido por componente. |
| `--indicator-color` | Token leído o definido por componente. |
| `--speed` | Token leído o definido por componente. |
| `--iswc-control-border` | Token leído o definido por componente. |
| `--iswc-color-brand-500` | Token leído o definido por componente. |
| `--iswc-spinner-size` | Tamaño del anillo (`100%` sin etiqueta, `1em` con ella, `3em` en modo capa). |
| `--iswc-spinner-backdrop` | El velo del modo capa. |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

Documentación de cabecera preservada desde fuente:

> <iswc-spinner> — Web Component (vanilla).
> Indicador de carga animado (anillo via border).
> Es la UNA pieza de los estados de carga (grupo 14 del plan del ecosistema):
> el anillo, su etiqueta (`label`) y su modo capa (`overlay`).
> role=status en el host; respeta prefers-reduced-motion.
> CSS Parts: ::part(spinner), ::part(etiqueta)
> CSS vars: --iswc-spinner-track-width, --iswc-spinner-track-color, --iswc-spinner-color, --iswc-spinner-speed

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)

Tags del módulo: `<iswc-spinner>` y `<iswc-loading>` (alias del spinner, 12-dic-2026).

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-hidden`, `aria-live`, `aria-label`.

## Ejemplo avanzado

```html
<iswc-spinner style="--speed:1.05s"></iswc-spinner>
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

- [JavaScript](./spinner.ts)
- [CSS](./spinner.scss)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./spinner.json)
