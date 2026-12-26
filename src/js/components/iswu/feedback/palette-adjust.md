---
tag: iswc-palette-adjust
tags:
  - iswc-palette-adjust
category: feedback
status: public
source: ./palette-adjust.ts
style: ./palette-adjust.scss
preview: ./palette-adjust.json
---
# `<iswc-palette-adjust>`

## Propósito

Editor del perfil de una paleta: tres pestañas (`bg` fondo, `card` tarjetas, `title` títulos) con dial de tono, dial de ángulo,
rango de brillo (y de saturación en fondo y tarjetas) y el mismo trío para el color final (`to`) del degradado, con vista previa
en vivo y «Restablecer a la paleta». El ajuste se guarda por paleta (`iswc:app-cfg`, `perfil-<value>`) y se aplica al instante.

El módulo trae sus controles: importa `<iswc-angle-dial>` y `<iswc-color-range>`, así que quien carga el editor (o el selector,
 que lo importa) los recibe sin pedirlos aparte. Es lo que hace que el panel funcione en un consumidor por CDN que declara un
 solo tag.

Este módulo registra `<iswc-palette-adjust>`.

## Cuándo usarlo

Dentro de `<iswc-palette-selector>` (botón «Ajustar»), o suelto en una pantalla de apariencia de una app.

## Cuándo no usarlo

Para elegir la paleta, `<iswc-palette-selector>`. Los controles son `<iswc-angle-dial>` e `<iswc-color-range>`.

## Importación

```js
import './palette-adjust.js';
```

## Ejemplo mínimo

```html
<iswc-palette-adjust value="delfin" h="210" s="100%" b="56%"></iswc-palette-adjust>
```

## API

### Atributos y propiedades

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `value` | string | `value` de la paleta que se ajusta. |
| `h`, `s`, `b` | string | Semillas de esa paleta (las pasa el selector); sin ellas no hay vista previa. |
| `tema` | `light` \| `dark` | Tema EFECTIVO (el del target); si falta, se lee del documento. |
| `panda` | `true` \| `false` | Panda EFECTIVO (el del target); si falta, se lee del documento. |
| `tab` | `bg` \| `card` \| `title` | Pestaña activa (propiedad). |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-adjust-change` | `{ value: string; perfil: Record<string, unknown> }` | no |
| `iswc-adjust-reset` | `{ value: string }` | no |

<!-- /eventos -->

### CSS parts

| Part | Uso |
| --- | --- |
| `adjust`, `tabs`, `tab`, `panel` | Estructura y pestañas. |
| `preview` | Vista previa de la entidad (fondo, tarjeta o título). |
| `dial`, `range` | Los controles de tono, ángulo, brillo y saturación. |
| `reset` | Botón de restablecer. |

### Custom states

No expone custom states.

### CSS custom properties

Usa los tokens `--iswc-*` del tema (`--iswc-border`, `--iswc-text`, `--iswc-brand`).

## Comportamiento

- El brillo (`lum`) es relativo al tema: en light un valor positivo aclara fondo y tarjetas, en dark oscurece (aleja del texto).
- El tema y el Panda que llegan son los EFECTIVOS (los del target donde vive el selector), no los del documento: con Panda el
  fondo de página va invertido y el brillo del fondo se mide sobre ese fondo invertido.
- El perfil se calcula con `derivarPerfil` (núcleo): tarjeta siempre más clara que el fondo y contraste AA.
- Cada cambio llama a `ajustarPerfil(value, perfil)` del núcleo: se guarda y se aplica; «Restablecer» lo borra.

## Dependencias y componentes relacionados

`<iswc-angle-dial>`, `<iswc-color-range>` y el registro de paletas del núcleo (`styles/palette-registry`).

Tags del módulo: `<iswc-palette-adjust>`.

## Accesibilidad

Pestañas con `role="tablist"`/`tab`/`tabpanel`; cada control es un `role="slider"` con nombre accesible.

## Errores comunes

- Usarlo sin `value`: no hay paleta que ajustar.
- Esperar que ajuste la paleta en otras pestañas: el ajuste vive en `localStorage` de la app.

## Reglas para LLM

- Reusar este editor en vez de dibujar otro; mantener nombres exactos de tags y API.
