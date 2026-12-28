---
tag: iswc-ai-tool
tags:
  - iswc-ai-tool
category: media
status: public
source: ./ai-tool.ts
style: ./ai-tool.scss
preview: ./ai-tool.json
---
# `<iswc-ai-tool>`

## Propósito

Una herramienta de IA que corre en el navegador con `runonweb`, elegida por props. La herramienta decide la entrada (imagen, audio o texto), las opciones y el resultado. Nada sale del equipo: el modelo se baja una vez y queda en la caché del navegador.

Con `panel`, el componente es el **botón de IA**: abre el panel de conversación y cada respuesta trae su gráfico (la serie de la respuesta, pintada en SVG con el motor de gráficas del kit).

La UI es opcional: toda la lógica vive en `lib/ai/` y cualquier componente la usa sin este tag. Guía: [`src/ai/ai.md`](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/src/ai/ai.md).

## Cuándo usarlo

- Una pantalla donde la persona corre OCR, transcripción, traducción, quitar fondo o similares por su cuenta.
- La galería de capacidades de IA de una app.

## Cuándo no usarlo

- Un componente que necesita el resultado sin mostrar esta UI: `ejecutar('ocr', imagen)` de `lib/ai/motores.min.mjs`.
- Buscar por significado: `vectorLocal` y `ordenarPorSentido` de `lib/ai/vector-local.min.mjs`.
- Una búsqueda global con paleta: `iswc-semantic-search`, con el orden inyectado.

## Importación

```js
await iswcLoader.load('iswc-ai-tool');
```

## Ejemplo mínimo

```html
<iswc-ai-tool herramienta="translate" texto="Hola"></iswc-ai-tool>
```

## API

### Atributos y propiedades

Los datos van por atributos o por `el.props = { … }` (se mezcla con lo anterior y solo repinta si algo cambió).

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `herramienta` | string | `ocr` | `ocr`, `remove-bg`, `stt`, `caption`, `depth`, `detect`, `embed`, `classify`, `translate`, `clean`, `emoji`, `tts` o `image`. Una desconocida cae en `ocr`. |
| `texto` | string | `''` | Texto inicial; sin él se muestra el ejemplo de la herramienta. |
| `variant` | `plain` \| `card` | `plain` | `plain` queda dentro de lo que ya la enmarca; `card` trae borde, radio y papel. |
| `panel` | boolean | – | El componente es el botón de IA: abre el panel de conversación (la pregunta, la respuesta y su gráfico). |
| `titulo` | string | `''` | Título del panel; sin él, el del idioma («Asistente de IA»). |
| `grafico` | `barras` \| `linea` \| `ninguno` | `barras` | El tipo de gráfico que trae la respuesta. |
| `modo` | `tool` \| `app` | `tool` | Quién responde: `tool` la herramienta local; `app` la app, que escucha `iswc-ai-pregunta` y contesta con `responder()`. |
| `base` | string | `iswc-ia` | La base de datos del navegador donde vive la conversación. |
| `clave` | string | `principal` | La clave de la conversación dentro de la base (dos conversaciones no se mezclan). |

Cambiar `herramienta` o `texto` rehace el formulario y descarta el resultado; cambiar `variant`, no. En el panel, cambiar `base` o `clave` recarga la conversación.

### Slots

No tiene slots.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-ai-result` | `{ herramienta: string; salida: unknown; entrada: unknown }` | no |
| `iswc-ai-error` | `{ herramienta: string; mensaje: string }` | no |
| `iswc-ai-pregunta` | `{ pregunta: string }` | no |
| `iswc-ai-answer` | `{ pregunta: string; texto: string; series: unknown[] }` | no |

<!-- /eventos -->

| Evento | Detalle | Cuándo |
| --- | --- | --- |
| `iswc-ai-result` | `{ herramienta, salida, entrada }` | Terminó bien. `salida` trae `texto`, `imagen`, `audio`, `cajas` o `barras`. |
| `iswc-ai-error` | `{ herramienta, mensaje }` | Falló. Posponer la descarga no es un error y no lo emite. |
| `iswc-ai-pregunta` | `{ pregunta }` | La persona preguntó en el panel (solo en `modo="app"`): la app contesta con `responder()`. |
| `iswc-ai-answer` | `{ pregunta, texto, series }` | Llegó la respuesta: su texto y su serie (los puntos del gráfico). |

### Métodos y propiedades públicas

`ejecutar()` corre la herramienta con lo que hay en sus campos y resuelve con la `salida`, o `null` si faltó la entrada, se pospuso o falló. Si ya está corriendo, no hace nada. En el panel hace la pregunta del campo de abajo.

`abrir()` y `cerrar()` abren y cierran el panel de conversación.

`responder({ texto, series })` pinta la respuesta de la app en la conversación (con su gráfico) y emite `iswc-ai-answer`. Es lo que llama la app cuando escucha `iswc-ai-pregunta`.

### CSS parts

| Part | Elemento |
| --- | --- |
| `herramienta` | La columna completa. |
| `resultado` | La zona del resultado. |
| `abrir` | El botón que abre el panel. |
| `panel` | El panel (el cajón con la conversación). |
| `hilos` | La lista de mensajes de la conversación. |
| `mensaje` | Cada mensaje de la conversación. |

### Custom states

No expone custom states.

### CSS custom properties

No define custom properties propias: toma los tokens del tema.

### Integración con formularios

No participa en formularios.

## Anatomía

```html
<section part="herramienta">
  <header><iswc-icon></iswc-icon> nombre, descripción <iswc-tag>peso</iswc-tag></header>
  <iswc-textarea></iswc-textarea> o <iswc-dropzone></iswc-dropzone>
  <iswc-media-recorder></iswc-media-recorder>
  opciones: <iswc-select></iswc-select> / <iswc-input></iswc-input>
  <iswc-callout></iswc-callout>
  <iswc-button>Ejecutar</iswc-button> estado
  <div part="resultado"></div>
</section>
```

Con `panel`:

```html
<section part="herramienta" data-modo="panel">
  <iswc-button part="abrir">Abrir el panel de IA</iswc-button>
  <iswc-drawer part="panel">
    <div part="hilos" role="log" aria-live="polite">
      <article part="mensaje" data-rol="persona"><p class="frase">pregunta</p></article>
      <article part="mensaje" data-rol="asistente"><p class="frase">respuesta</p><figure class="grafico"><svg role="img"></svg></figure></article>
    </div>
    <iswc-input class="pregunta"></iswc-input>
    <iswc-button>Preguntar</iswc-button>
  </iswc-drawer>
</section>
```

## Comportamiento

- La etiqueta de peso sigue a las opciones: en OCR, Rápida baja 6 MB y Alta 139 MB.
- Hasta 20 MB la descarga arranca sola con un toast; más, un modal la anuncia y empieza a los 5 s. «Ahora no» deja el formulario como estaba.
- El texto generado aparece mientras llega. El resultado largo hace scroll propio.
- La descripción se limita a dos líneas; las etiquetas largas se cortan con puntos suspensivos.
- Si cambian de herramienta a mitad de una ejecución, el resultado no se pinta pero el evento se emite.
- Con `panel`, el componente pinta un botón: al pulsarlo se abre el panel (un cajón) con la conversación.
- La conversación vive en la base de datos del navegador (motor de DER): lo que se pregunta y lo que se responde se guardan y vuelven al recargar.
- La pregunta se manda con <kbd>Enter</kbd> en el campo o con el botón «Preguntar».
- Cada respuesta con serie trae su gráfico: de barras (`grafico="barras"`, el defecto) o de líneas (`grafico="linea"`). El gráfico se pinta con el motor de gráficas del kit (`core/svg-chart-engine`) y se lee con su `aria-label`.
- En `modo="app"` el panel espera la respuesta de la app (estado «pensando») y la pinta cuando llega `responder()`.
- En `modo="tool"` la respuesta la da la herramienta local: su texto y, si la salida trae `barras`, su serie.

## Dependencias y componentes relacionados

Usa `iswc-button`, `iswc-copy-button`, `iswc-progress-ring`, `iswc-tag`, `iswc-dropzone`, `iswc-input`, `iswc-select`, `iswc-textarea`, `iswc-callout`, `iswc-icon`, `iswc-drawer` e `iswc-media-recorder`. Los modelos van en `lib/ai/motores/`, fuera del bundle del tag: pesa lo mismo con una herramienta que con trece.

La conversación la guarda el motor de DER del navegador (`src/js/base/der-navegador.ts`, el mismo que usan el QR y el calendario) y el gráfico lo pinta el motor de gráficas del kit (`core/svg-chart-engine`).

## Accesibilidad

El estado va en `role="status"` y el resultado en `aria-live="polite"`. El texto de entrada lleva `aria-label` con el nombre de la herramienta. El resultado de imagen trae `alt`.

En el panel: el botón lleva `aria-haspopup="dialog"` y `aria-expanded`; la conversación es una región viva (`role="log"` con `aria-live="polite"`); el gráfico es una imagen con su `aria-label` (los valores de la serie, leídos); el panel es un cajón modal del kit (foco atrapado, <kbd>Escape</kbd> lo cierra y el foco vuelve al botón).

## Ejemplo avanzado

```html
<iswc-ai-tool id="ocr" herramienta="ocr" variant="card"></iswc-ai-tool>
<script type="module">
  document.querySelector('#ocr').addEventListener('iswc-ai-result', (e) => guardar(e.detail.salida.texto));
</script>
```

El panel de conversación (la app contesta con su serie):

```html
<iswc-ai-tool id="ia" panel modo="app" titulo="Consultas"></iswc-ai-tool>
<script type="module">
  const ia = document.querySelector('#ia');
  ia.addEventListener('iswc-ai-pregunta', async (e) => {
    const datos = await consultar(e.detail.pregunta);
    await ia.responder({ texto: datos.resumen, series: datos.serie });
  });
</script>
```

## Errores comunes

- Meter un motor en un bundle propio: se importa `lib/ai/motores.min.mjs`, nunca `runonweb`.
- Usar el modelo por defecto de `runonweb/embed`: en español devuelve ruido. El estándar es `MODELO_LOCAL`.
- Pintar el gráfico a mano en el panel: la serie la pinta `utils/ai-grafico.ts` con el motor de gráficas del kit.
- Guardar la conversación en otro sitio: los datos del panel van al motor de DER del navegador (`utils/ai-conversacion.ts`).

## Reglas para LLM

- Una herramienta nueva es una entrada en `src/ai/herramientas.ts` y su motor en `src/ai/motores/<id>.ts`; no toca este componente.
- Nada de descargas propias: toda carga pasa por `conDescarga`.
- El panel no inventa respuestas: en `modo="app"` espera a la app (`responder()`) y en `modo="tool"` usa la herramienta local.
- La serie de la respuesta son puntos `{ etiqueta, valor }`: el gráfico los respeta tal cual.

## Fuentes

- [ai-tool.ts](./ai-tool.ts) · [ai-tool.scss](./ai-tool.scss) · [ai-tool.json](./ai-tool.json) · [ai.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/src/ai/ai.md)
