---
tag: iswc-block-layout
tags:
  - iswc-block-layout
category: layout
status: alias
source: ./flex-layout.ts
style: ./flex-layout.scss
preview: ./block-layout.json
---
# `<iswc-block-layout>`

## Propósito

Puente del nombre viejo: es el MISMO contenedor flexible con el modo bloque ya fijado
(`display="block"`), no un contenedor aparte (grupo 19 del plan del ecosistema).

Su implementación vive en [`iswc-flex-layout`](./flex-layout.md): una sola pieza por función.

El tag sigue enrutando y conserva su ficha y su demo; se retira del registro el 12-dic-2027.

## Cuándo usarlo

Solo por compatibilidad con el nombre viejo: use `iswc-flex-layout` con `display="block"`.

## Importación

```js
import './plans/flex-layout.js';
```

## Ejemplo mínimo

```html
<iswc-block-layout>
  <span>Contenido en bloque</span>
</iswc-block-layout>
```

## API

Los atributos y las propiedades son los de [`iswc-flex-layout`](./flex-layout.md), con `display="block"` ya fijado.

### CSS parts

| Part | Uso |
| --- | --- |
| `content` | Contenido del contenedor. |

## Comportamiento

Documentación de cabecera preservada desde fuente:

> <iswc-block-layout> — el puente del nombre viejo: el MISMO flexible con el modo bloque ya fijado.
> No es un contenedor aparte (no tiene motor propio): el tag sigue enrutando y conserva su ficha.

## Dependencias y componentes relacionados

- [`iswc-flex-layout`](./flex-layout.md) — la pieza canónica.

Tags del módulo: `<iswc-flex-layout>`, `<iswc-block-layout>` (puente).

## Accesibilidad

La del flexible: con `label` o `labelledby` el host es un landmark (`role="region"`).

## Errores comunes

- Tratarlo como un contenedor con motor propio: el motor vive en `iswc-flex-layout`.
- Importar `./block-layout.js`: el módulo es `flex-layout.js`.

## Reglas para LLM

- Usar la pieza canónica (`iswc-flex-layout`) en código nuevo.
- Mantener nombres exactos de tags y API.

## Fuentes

- [JavaScript](./flex-layout.ts)
- [CSS](./flex-layout.scss)
- [Preview](./block-layout.json)
