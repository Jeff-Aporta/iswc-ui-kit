# Componentes · media

Multimedia: iconos, imagenes, video, audio y codigos.

## Componentes

<!-- generado:componentes -->
| Tag | Título | Documento |
|---|---|---|
| `iswc-avatar` | Avatar | [avatar.md](avatar.md) |
| `iswc-theme-img` | Theme Img | [theme-img.md](theme-img.md) |
| `iswc-figure` | Figure | [figure.md](figure.md) |
| `iswc-video` | Video | [video.md](video.md) |
| `iswc-speech` | Speech | [speech.md](speech.md) |
| `iswc-media-recorder` | Media Recorder | [media-recorder.md](media-recorder.md) |
| `iswc-video-playlist` | Video Playlist | [video-playlist.md](video-playlist.md) |
| `iswc-parallax-collage` | Parallax Collage | [parallax-collage.md](parallax-collage.md) |
| `iswc-ai-tool` | AI Tool | [ai-tool.md](ai-tool.md) |
| `iswc-ai-chat-panel` | AI Chat Panel | [ai-chat-panel.md](ai-chat-panel.md) |
| `iswc-person` | Person | [person.md](person.md) |
| `iswc-barcode` | Barcode | [barcode.md](barcode.md) |
| `iswc-barcode-scanner` | Barcode Scanner | [barcode-scanner.md](barcode-scanner.md) |
| `iswc-image-editor` | Image Editor | [image-editor.md](image-editor.md) |
| `iswc-qrcode` | QR Code | [qrcode.md](qrcode.md) |
<!-- /generado:componentes -->

## Piezas internas (no son componentes)

El video es UNA pieza (grupo 27 del plan del ecosistema): `iswc-video-playlist` (el reproductor con
lista) es la unica entrada publica de la familia. El reproductor simple (`iswc-video`) es el NUCLEO:
pinta el chrome (play, progreso con buffer, volumen, velocidad, pantalla completa y
picture-in-picture) y la lista lo usa como clip. Los controles de reproducción viven UNA vez, en el
nucleo: el playlist no repite ni el play ni la barra de progreso ni el volumen.

El tag del nucleo sigue enrutando y conserva su ficha y su demo (el puente minimo, con fecha: se retira
del registro el 12-dic-2027), pero no es un componente publico.

| Tag | Pieza | Documento |
|---|---|---|
| `iswc-video` | nucleo del reproductor (lo monta la lista como clip) | [video.md](video.md) |

> El ícono (`iswc-icon`) y su explorador (`iswc-icon-explorer`) NO se mueven: siguen en el núcleo
> (`iswc-base`), que es quien los publica.

> La identidad de una persona es UNA pieza: `iswc-avatar` (la imagen, las iniciales y el nombre; aquí vive la
> regla de las iniciales). `iswc-person` se construye ENCIMA de ella: le da el `name` y le añade el texto.
> (Grupo 28 del plan del ecosistema.)

## Reglas del dominio

- Los cuatro archivos de cada componente: `<nombre>.ts`, `<nombre>.scss`, `<nombre>.md` y `<nombre>.json`.
- El `.md` del componente es su ficha: props, eventos, slots y ejemplos.
- El `.json` es el contrato que leen la galeria, el audit y el constructor de apps.
- El SCSS entra por `@use 'iswc:css'` (el alias) o por el modulo compartido `kit`.
- El `.ts` lleva la cabecera `// @contexto INDICE.md · <md del dominio>`.

La familia de IA tiene UNA conversación y UN gráfico: los usa `<iswc-ai-tool>` (que escribe) y `<iswc-ai-chat-panel>`
(que solo lee). El panel no dibuja su propio gráfico ni define su propia entidad: las toma de `utils/ai-grafico.ts` y de
`utils/ai-conversacion.ts`.

## Guardianes

- `tests/gobernanza/contrato-cuatro-archivos.test.ts` — los cuatro archivos de cada componente.
- `tests/gobernanza/componentes-contrato.test.ts` — props, eventos y slots contra el `.json`.
- `tests/gobernanza/sin-codigo-muerto.test.ts` — nada sin importador ni export sin consumidor.
- `tests/gobernanza/indice-md.test.ts` — cada tag tiene su md y el indice esta al dia.

## Documentos relacionados

- [INDICE.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/AGENTS.md) — el indice de todos los documentos del kit.
- [agents/specs/constitution.md](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/constitution.md) — lo que no se negocia.
