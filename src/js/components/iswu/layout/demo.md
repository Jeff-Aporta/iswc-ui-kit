---
tag: iswc-demo
tags:
  - iswc-demo
category: layout
status: alias
source: ./doc-demo.ts
preview: ./demo.json
---
# `<iswc-demo>`

## Propósito

Puente del nombre viejo: la demo de una app tiene UNA pieza, el shell de documentación
[`<iswc-doc-demo>`](./doc-demo.md), y esta caja de ejemplo es su parte interna (grupo 21 del plan
del ecosistema).

Su implementación vive en [`iswc-doc-demo`](./doc-demo.md): una sola implementación de la familia.

El tag sigue enrutando y conserva su ficha y su demo; se retira del registro el 12-dic-2027.

## Cuándo usarlo

Solo por compatibilidad con el nombre viejo: la demo de una app se monta con `<iswc-doc-demo>`.

## Cuándo no usarlo

No es una tarjeta de producto: para eso está `<iswc-card>`. Solo vive en demos y galerías.

## Ejemplo mínimo

```html
<iswc-demo heading="Ejemplo">
  <iswc-button>Hola</iswc-button>
</iswc-demo>
```

## Estilo

Vive en light DOM a propósito, así que no lleva `.scss` propio: su caja la define `src/styles/presentation.scss`.

## Slots

Solo el contenido por defecto: el ejemplo tal cual, sin shadow.

## CSS parts

No expone: no tiene shadow DOM.

## API

| Atributo | Notas |
| --- | --- |
| `heading` | Título de la caja. |

## Eventos

| Evento | Descripción |
| --- | --- |
| _(ninguno)_ | Este componente no emite eventos personalizados. |

<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-demo');
// El componente no emite eventos personalizados.
// Escucha los nativos si los necesitas:
el.addEventListener('click', (e) => {
  console.log('click', e);
});
```

</details>

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-demo-connected` | `undefined` | no |

<!-- /eventos -->

## Comportamiento

Va en light DOM: su caja vive en `styles/presentation.scss`, por eso no tiene `.scss` propio. Al montarse emite `iswc-demo-connected`.

## Accesibilidad

El `heading` da nombre visible al ejemplo. El contenido conserva su propia semántica.

## Reglas para LLM

- Solo en demos y galerías.
- No le añadas un `.scss`: el estilo es de la presentación común.
- Es el alias del shell: no lo busques como un componente aparte.
