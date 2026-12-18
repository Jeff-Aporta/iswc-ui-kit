---
tag: iswc-loading
tags:
  - iswc-loading
category: feedback
status: alias
source: ./spinner.ts
style: ./spinner.scss
preview: ./loading.json
---
# `<iswc-loading>`

## Propósito

> Alias de `<iswc-spinner>`: el MISMO anillo con la etiqueta (`label`). El tag sigue enrutando (su ficha y su demo se conservan), pero la implementacion es una sola: la de `<iswc-spinner>`.

Indicador de carga en línea: spinner y texto opcional. El mismo en chats, registros y diálogos.

Este módulo registra `<iswc-loading>`.

## Cuándo usarlo

- Dentro de un panel o de una lista mientras llega algo.

## Cuándo no usarlo

- Bloquear una zona: `iswc-spinner` con `overlay`.
- Caja con título y acción: `iswc-empty-state`.

## Importación

```js
import './status/spinner.js';
```

## Ejemplo mínimo

```html
<iswc-loading texto="Cargando mensajes…"></iswc-loading>
```

## API

### Atributos y propiedades

Los datos van por atributos o por propiedades. `texto` es el nombre viejo de la etiqueta (`label`).

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `texto` | string | "" | El nombre viejo de `label`: la etiqueta junto al anillo. |
| `label` | string | "" | La etiqueta (la de la pieza canonica). |
| `overlay` | boolean | false | El modo capa (la de la pieza canonica). |

### Slots

No tiene slots.

### Eventos

No emite eventos propios.

### Métodos y propiedades públicas

`label` y `overlay`: las props de la pieza canonica.

### CSS parts

| Part | Elemento |
| --- | --- |
| `spinner` | El anillo. |
| `etiqueta` | La etiqueta. |

### Custom states

No expone custom states.

### CSS custom properties

| Propiedad | Default | Uso |
| --- | --- | --- |
| `--iswc-spinner-size` | `100%` | El tamaño del anillo. |
| `--iswc-spinner-backdrop` | velo del fondo | El velo del modo capa. |

### Integración con formularios

No participa en formularios.

## Comportamiento

Documentación de cabecera preservada desde fuente:

> <iswc-loading> — Alias de <iswc-spinner>: el MISMO anillo con la etiqueta.
> El tag viejo sigue enrutando (el puente de los nombres viejos, 12-dic-2026) y conserva su
> ficha y su demo, pero ya no es un componente: no hay copia del codigo.

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)

Tags del módulo: `<iswc-loading>` (alias de `<iswc-spinner>`).

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-hidden`, `aria-live`, `aria-label`.

## Ejemplo avanzado

```html
<iswc-loading label="Cargando mensajes…"></iswc-loading>
```

## Errores comunes

- Usar tag sin importar módulo primero.
- Inventar API por similitud con otro componente.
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
- [Preview](./loading.json)
