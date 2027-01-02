---
tag: iswc-motion-toggle
tags:
  - iswc-motion-toggle
category: feedback
status: public
source: ./motion-toggle.ts
style: ./motion-toggle.scss
preview: ./motion-toggle.json
---
# `<iswc-motion-toggle>`

## Propósito

Deja elegir animaciones automáticas, completas o ligeras. Marca `html[data-motion]` y recuerda la elección.

## Cuándo usarlo

En la barra de una app con animaciones que un equipo modesto no aguante.

## Cuándo no usarlo

- Para el tema: [`<iswc-theme-toggle>`](theme-toggle.md).

## Importación

```js
import './motion-toggle.js';
```

## Ejemplo mínimo

```html
<iswc-motion-toggle></iswc-motion-toggle>
```

El componente solo marca el documento. La app decide qué aligera:

```css
[data-motion='lite'] *, [data-motion='lite'] *::before, [data-motion='lite'] *::after { animation: none !important; transition: none !important; }
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `compact` | bool | Solo el ícono. En pantallas de menos de 600 px siempre va así. |

#### Propiedades públicas

| Propiedad | Tipo | Notas |
| --- | --- | --- |
| `mode` | `auto` \| `full` \| `lite` | La elección. Al escribirla se guarda. |
| `lite` | boolean (lectura) | Si ahora rige lo ligero. |

### Slots

No expone.

### Eventos

| Evento | Detalle | Cuándo |
| --- | --- | --- |
| `iswc-motion-change` | `{ mode, lite }` | Cambia la elección o lo que rige. Lo emite cada botón de la página. |

### Métodos

`cycle()`: pasa de Auto a Completas y a Ligeras.

### CSS

Parts: `button`, `text`. Custom state: `:state(lite)`.

## Comportamiento

- La llave es `iswc:motion`. [`<iswc-prefs-clear>`](prefs-clear.md) la borra y el botón vuelve a Auto.
- Auto va ligera con `prefers-reduced-motion: reduce`, sin medir.
- Auto mide 1,5 s de fotogramas al entrar y cada minuto. Con menos de 40 por segundo confirma a los 4 s.
- Con dos muestras lentas seguidas aligera y se queda así hasta recargar o cambiar de modo.
- Una muestra con la pestaña oculta, o con un parón de más de 1 s, no cuenta.
- Completas a mano manda sobre la preferencia del sistema en `data-motion`. Las hojas con `prefers-reduced-motion` siguen igual.
- Todos los botones de la página comparten el estado.

## Accesibilidad

Es un botón: Enter y espacio cambian de modo. Su nombre dice el modo («Animaciones: Auto»). Tras cambiarlo, el modo se anuncia.
