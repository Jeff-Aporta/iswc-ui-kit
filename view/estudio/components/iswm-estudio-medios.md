---
name: iswm-estudio-medios
description: El shell de la vista «estudio»: los componentes de medios del plugin, juntos en una página.
tag: iswm-estudio-medios
tags:
  - iswm-estudio-medios
category: vistas
status: public
source: ./iswm-estudio-medios.ts
style: ./iswm-estudio-medios.scss
preview: ./iswm-estudio-medios.json
---
# `<iswm-estudio-medios>`

El shell de la vista `estudio`: una página que junta los componentes de medios del plugin (figura,
persona y QR) para verlos **trabajando juntos**. En la galería se ven uno por uno; aquí se ven en la
misma pantalla, con la maquetación de la vista.

## Anatomía

```
<iswm-estudio-medios>
  #shadow-root
    <header class="cabecera" part="cabecera">
      <h1 class="titulo">…</h1>
      <p class="lema">…</p>
      <div class="chips">…</div>
    </header>
    <div class="rejilla" part="rejilla">
      <iswc-card part="tarjeta">…</iswc-card> × 3
    </div>
```

## Propósito

La vista «estudio» del plugin: el QA aislado donde se comprueba que los componentes de medios se
componen bien entre sí (y no solo por separado).

## Cuándo usarlo

- Para revisar de un vistazo cómo se ven juntos los componentes de medios del plugin.
- Como referencia de cómo se monta una página con piezas del kit (`iswc-card`, `iswc-tag`,
  `iswc-icon`) y del plugin (`iswc-figure`, `iswc-person`, `iswc-qrcode`).

## Cuándo no usarlo

- Para ver un componente con su playground: eso es la galería (`view/demo/manifest.json`).
- Para componer una página de una app: ahí los componentes del plugin se piden al loader por su
  tag (`iswcLoader.load('iswc-figure')`), no con este shell.

## Importación

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha40>/dist/cdn/core/loader.min.mjs"></script>
<!-- o con el loader ya presente: await iswcLoader.ensure('iswm-estudio-medios') -->
```

## Ejemplo mínimo

```html
<iswm-estudio-medios></iswm-estudio-medios>
```

## Atributos observados

| Atributo | Tipo | Qué hace |
| --- | --- | --- |
| `titulo` | string | Texto del encabezado de la vista. Por defecto «Estudio de medios». |

## Props

| Prop | Tipo | Qué hace |
| --- | --- | --- |
| `titulo` | string | Texto del encabezado de la vista (mismo valor que el atributo `titulo`). |

## Eventos

<!-- exclude: Eventos -->

La vista es de lectura: no emite eventos.

## Slots

<!-- exclude: Slots -->

No tiene slots: el shell pinta todo su contenido.

## Ejemplos

```html
<!-- La vista tal cual (con el encabezado por defecto) -->
<iswm-estudio-medios></iswm-estudio-medios>

<!-- Con otro encabezado -->
<iswm-estudio-medios titulo="Prueba de medios"></iswm-estudio-medios>
```
