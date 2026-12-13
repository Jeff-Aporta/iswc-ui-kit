---
tag: iswc-ai-chat-panel
tags:
  - iswc-ai-chat-panel
category: media
status: public
source: ./ai-chat-panel.ts
style: ./ai-chat-panel.scss
preview: ./ai-chat-panel.json
---
# `<iswc-ai-chat-panel>`

## Propósito

El panel de **pregunta y respuesta sobre los datos del negocio**: la persona pregunta en lenguaje natural y la respuesta trae el **dato** y el **gráfico que lo respalda**. Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`).

El panel es de **solo lectura**: lee la conversación de la base de datos del navegador (motor de DER) y nunca escribe en ella. Guardar la conversación es de quien la escribe ([`iswc-ai-tool`](./ai-tool.md)).

## Cuándo usarlo

- Una pantalla donde la persona pregunta por los datos («¿cómo fueron las ventas?») y necesita el dato con el gráfico que lo respalda.
- Un informe que ya tiene la conversación guardada y solo quiere mostrar el hilo con sus gráficos.

## Cuándo no usarlo

- Para hablar con la IA en general (el botón de IA y sus herramientas): [`iswc-ai-tool`](./ai-tool.md).
- Para pedir datos con filtros y columnas: [`iswc-data-grid`](https://github.com/Jeff-Aporta/is-webcomponents) o la tabla de la app.
- Para escribir datos: este panel no escribe (es de solo lectura).

## Importación

```js
await iswcLoader.load('iswc-ai-chat-panel');
```

## Ejemplo mínimo

```html
<iswc-ai-chat-panel base="iswc-ia" clave="principal"></iswc-ai-chat-panel>
```

## API

### Atributos y propiedades

| Atributo / prop | Tipo | Default | Notas |
| --- | --- | --- | --- |
| `base` | string | `iswc-ia` | La base de datos del navegador donde vive la conversación (la lee; nunca escribe). |
| `clave` | string | `principal` | La clave de la conversación dentro de la base (dos conversaciones no se mezclan). |
| `titulo` | string | `''` | Título del panel; sin él, el del idioma («Pregunta a los datos»). |
| `grafico` | `barras` \| `linea` \| `ninguno` | `barras` | El tipo de gráfico que respalda la respuesta. |
| `placeholder` | string | `''` | El texto de ejemplo del campo de la pregunta. |

Cambiar `base` o `clave` relee la conversación; cambiar `grafico` redibuja los gráficos.

### Slots

No tiene slots.

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-ai-chat-question` | `{ pregunta: string }` | no |
| `iswc-ai-chat-answer` | `{ pregunta: string; texto: string; series: unknown[] }` | no |
| `iswc-ai-chat-error` | `{ mensaje: string }` | no |

<!-- /eventos -->

| Evento | Detalle | Cuándo |
| --- | --- | --- |
| `iswc-ai-chat-question` | `{ pregunta }` | La persona preguntó: la app lee los datos y contesta con `responder()`. |
| `iswc-ai-chat-answer` | `{ pregunta, texto, series }` | Llegó la respuesta: su texto (el dato) y su serie (los puntos del gráfico). |
| `iswc-ai-chat-error` | `{ mensaje }` | No se pudo leer la conversación. |

### Métodos y propiedades públicas

`preguntar()` hace la pregunta que hay escrita en el campo y avisa con `iswc-ai-chat-question`.

`responder({ texto, series })` muestra la respuesta con su gráfico (en memoria: el panel no escribe) y emite `iswc-ai-chat-answer`. Es lo que llama la app cuando escucha `iswc-ai-chat-question`.

`fallar(mensaje)` muestra que la respuesta no llegó y emite `iswc-ai-chat-error`.

`reload()` vuelve a leer la conversación de la base de datos del navegador (por si la app la guardó).

### CSS parts

| Part | Elemento |
| --- | --- |
| `base` | El panel completo. |
| `cabecera` | La cabecera (el título y el resumen). |
| `titulo` | El título del panel. |
| `resumen` | El resumen (cuántos mensajes hay). |
| `hilos` | La lista de mensajes. |
| `mensaje` | Cada mensaje del hilo. |
| `frase` | El texto del mensaje. |
| `vacio` | El aviso de que no hay preguntas. |
| `esperando` | El aviso de que se espera la respuesta. |
| `pie` | La fila de la pregunta. |
| `pregunta` | El campo de la pregunta. |
| `enviar` | El botón de preguntar. |

### Custom states

| Estado | Uso |
| --- | --- |
| `loading` | El panel está leyendo la base de datos del navegador. |
| `empty` | No hay ningún mensaje que ver. |
| `waiting` | Se espera la respuesta de la app. |

### CSS custom properties

No define custom properties propias: toma los tokens del tema.

### Integración con formularios

No participa en formularios.

## Anatomía

```html
<article part="base">
  <header part="cabecera"><h2 part="titulo"></h2><p part="resumen" role="status"></p></header>
  <div part="hilos" role="log" aria-live="polite">
    <article part="mensaje" data-rol="persona"><p class="frase">pregunta</p></article>
    <article part="mensaje" data-rol="asistente">
      <p class="frase">respuesta (el dato)</p>
      <figure class="grafico"><svg role="img" aria-label="..."></svg></figure>
    </article>
    <p part="esperando" role="status">Pensando…</p>
  </div>
  <div part="pie">
    <iswc-input part="pregunta"></iswc-input>
    <iswc-button part="enviar">Preguntar</iswc-button>
  </div>
</article>
```

## Comportamiento

- Al conectar, el panel lee la conversación de la base de datos del navegador (motor de DER) y la pinta: cada pregunta y cada respuesta, con su gráfico.
- El panel **no escribe**: la conversación guardada es de `<iswc-ai-tool>` (o de la app). Si la app guarda la respuesta, llama a `reload()` para que el panel la relea.
- La pregunta se manda con <kbd>Enter</kbd> en el campo o con el botón «Preguntar». El campo se vacía al preguntar.
- Al preguntar, el panel pinta la pregunta y el estado «pensando» (mientras espera la respuesta de la app).
- `responder({ texto, series })` pinta la respuesta: el texto (el dato) y, si trae serie, el gráfico que lo respalda.
- El gráfico es el MISMO que el de `<iswc-ai-tool>` (el motor de gráficas del kit, `utils/ai-grafico.ts`): de barras (`grafico="barras"`, el defecto) o de líneas (`grafico="linea"`).
- El resumen de la cabecera dice cuántos mensajes hay; el hilo es una región viva (se avisa sin sacar el foco).

## Dependencias y componentes relacionados

Usa `iswc-input` (el campo de la pregunta) e `iswc-button` (el botón de preguntar).

La conversación la guarda y lee el motor de DER del navegador (`src/js/base/der-navegador.ts`, el mismo que usan el QR, el calendario y `<iswc-ai-tool>`); el gráfico lo pinta el motor de gráficas del kit (`core/svg-chart-engine`), a través de `utils/ai-grafico.ts`.

## Accesibilidad

El hilo es una región viva (`role="log"` con `aria-live="polite"`) y el resumen va en `role="status"`. El gráfico es una imagen con su `aria-label` (los valores de la serie, leídos). El campo de la pregunta lleva su etiqueta y <kbd>Enter</kbd> envía.

## Ejemplo avanzado

```html
<iswc-ai-chat-panel id="panel" base="iswc-ia" clave="principal"></iswc-ai-chat-panel>
<script type="module">
  const panel = document.querySelector('#panel');
  panel.addEventListener('iswc-ai-chat-question', async (e) => {
    const datos = await consultar(e.detail.pregunta);
    panel.responder({ texto: datos.resumen, series: datos.serie });
  });
</script>
```

## Errores comunes

- Pintar el gráfico a mano: la serie la pinta `utils/ai-grafico.ts` con el motor de gráficas del kit.
- Guardar la conversación desde aquí: el panel es de solo lectura; la escribe `utils/ai-conversacion.ts` (la usa `<iswc-ai-tool>`).
- Duplicar la serie o el mensaje: los tipos se reusan de `schemas/ai-tool.schemas.ts`.

## Reglas para LLM

- El panel no inventa la respuesta: pregunta (`iswc-ai-chat-question`) y espera a `responder()`.
- El panel nunca escribe en la base de datos.
- La serie son puntos `{ etiqueta, valor }`: el gráfico los respeta tal cual.
- Si la respuesta ya está guardada, `reload()` la trae; no se pintan dos veces.

## Fuentes

- [ai-chat-panel.ts](./ai-chat-panel.ts) · [ai-chat-panel.scss](./ai-chat-panel.scss) · [ai-chat-panel.json](./ai-chat-panel.json) · [ai-tool.md](./ai-tool.md)
