# AGENTS.md — Jeff-Aporta/iswc-medios

Punto de entrada para cualquier agente. LIB (plugin) de web components sobre el kit **iswc-base**, creada con
`create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc.

> Una LIB no tiene shell propio: se consume desde otra app (`iswcLoader.loadPlugin` o importando su registrador
> `dist/cdn/<prefijo>Loader.min.mjs`). Sus componentes se declaran en `src/js/kit-tags.ts` (`APP_TAGS` + `RUTAS`).

<!-- INICIO ÍNDICE GENERADO POR migrar-agents.mjs -->
## Runbooks

- [README](agents/runbooks/README.md) — Los runbooks (el CÓMO)

## Especificaciones

- [FOUNDATION](agents/specs/FOUNDATION.md) — Prompt guía para lanzar agentes HOW «ciegos» que reconstruyan `src/` y `view/` SOLO a partir de
- [README](agents/specs/README.md) — Las specs (el QUÉ): el comportamiento observable, los contratos y los criterios de aceptación de la LIB.
- [W2H](agents/specs/W2H.md) — Pasos que sigue el agente que cambia Jeff-Aporta/iswc-medios para dejar `agents/specs/foundation/` al día, con foco en
- [especificar-what](agents/specs/especificar-what.md) — Cómo se escriben specs y pruebas en una app ISWC (estándar común). Úsala antes de escribir o cambiar una spec, una prueba o un comportamiento observable.
- [10-plataforma](agents/specs/foundation/10-plataforma.md) — Alcance: qué es Jeff-Aporta/iswc-medios, cómo arranca la página, las tareas de Deno, el build a `dist/cdn/` y los
- [20-componentes-y-vistas](agents/specs/foundation/20-componentes-y-vistas.md) — Alcance: cómo se define un componente `iswm-*`, cómo se registra, cómo se define una vista
- [30-galeria-y-estilos](agents/specs/foundation/30-galeria-y-estilos.md) — Alcance: la galería (la SPA de la demo) y los estilos propios de la LIB. Fuera: el comportamiento de cada
- [70-pruebas-gate-y-sync](agents/specs/foundation/70-pruebas-gate-y-sync.md) — Alcance: el sistema común de pruebas del kit, la batería `test:all` y el sync al entregable.
- [80-vista-estudio](agents/specs/foundation/80-vista-estudio.md) — Alcance: la vista propia de la LIB `iswc-medios`: qué se ve en ella, qué datos usa y qué no hace.
- [README](agents/specs/foundation/README.md) — Desde estas specs se reconstruye la app (`../FOUNDATION.md`); se mantienen con
- [_BRIEF](agents/specs/foundation/_BRIEF.md) — Objetivo: specs AUTOSUFICIENTES. Si `src/` y `view/` se borran, agentes HOW «ciegos» deben poder
- [README](agents/specs/iswc/README.md) — Copias sembradas por `create-iswc-app` desde el kit (`iswc-base/skills/iswc-foundation`). Son el
- [actualizar-pin](agents/specs/iswc/actualizar-pin.md) — Subir el kit iswc-base a otro SHA en una app ISWC (pin congelado + vendor + gate). Úsala para alinear la app con la última versión del kit, periódicamente.
- [demo-componente](agents/specs/iswc/demo-componente.md) — Escribir el playground .json (iswc-preview/v1) y registrar un componente en la galería de la app. Úsala al crear un componente o al cambiar su API pública.
- [PROMPT](agents/specs/iswc/kit/PROMPT.md) — ISWC (Instrucciones para LLM)
- [SKILL](agents/specs/iswc/kit/SKILL.md) — Obliga a reusar el kit iswc-* (Jeff-Aporta/is-webcomponents) al fundar o extender apps de web components sin framework. Usar cuando hay CDN loader.min.mjs / is-base / palettes, tags iswc-button iswc-dialog iswc-data-grid iswc-chart iswc-icon, APIs IswcUi / md-hydrate / response-cache, apps tipo frontend-webcomponents / tk-*, migraciones desde React/MUI/Svelte, o cuando se pueda reinventar UI del catálogo.
- [catalog](agents/specs/iswc/kit/catalog.md) — Fuente viva: regenerar con `node scripts/sondas/sync-skill-catalog.mjs`.
- [reference](agents/specs/iswc/kit/reference.md) — Intención → componente is-
- [build](agents/specs/iswc/kit/tools/build.md) — /iswc-base:build
- [local](agents/specs/iswc/kit/tools/local.md) — /iswc-base:local
- [migrate](agents/specs/iswc/kit/tools/migrate.md) — /iswc-base:migrate
- [runtime](agents/specs/iswc/kit/tools/runtime.md) — /iswc-base:runtime — APIs sin custom element
- [nueva-vista](agents/specs/iswc/nueva-vista.md) — Crear una vista view/<v>/ en una app ISWC (shell, página aislada, demo, utils y registro). Úsala cuando nace un dominio nuevo de la app.
- [nuevo-componente](agents/specs/iswc/nuevo-componente.md) — Crear un componente iswm-* en una app iswc. Úsala cada vez que nace una pieza visible nueva o se migra una existente al estándar.

## Herramientas y scripts

- [README](agents/scripts/README.md) — Los scripts (las herramientas)

## Subproyectos

- [010-Que-es](docs/010-General/010-Que-es.md) — Qué es iswc-medios
- [README](docs/README.md) — iswc-medios · Documentación
- [README](labs/README.md) — Los labs son experimentos que no forman parte del kit: miden, comprueban o enseñan algo puntual.
- [README](src/js/components/iswm/files/README.md) — Archivos: visores y editores de texto, CSV, DOCX, PPTX y PDF.
- [csv-edit](src/js/components/iswm/files/csv-edit.md) — tag: iswc-csv-edit
- [csv-view](src/js/components/iswm/files/csv-view.md) — tag: iswc-csv-view
- [docx-view](src/js/components/iswm/files/docx-view.md) — tag: iswc-docx-view
- [file-edit](src/js/components/iswm/files/file-edit.md) — tag: iswc-file-edit
- [file-view](src/js/components/iswm/files/file-view.md) — tag: iswc-file-view
- [pptx-view](src/js/components/iswm/files/pptx-view.md) — tag: iswc-pptx-view
- [txt-edit](src/js/components/iswm/files/txt-edit.md) — tag: iswc-txt-edit
- [txt-view](src/js/components/iswm/files/txt-view.md) — tag: iswc-txt-view
- [README](src/js/components/iswm/media/README.md) — Multimedia: iconos, imagenes, video, audio y codigos.
- [ai-tool](src/js/components/iswm/media/ai-tool.md) — tag: iswc-ai-tool
- [avatar](src/js/components/iswm/media/avatar.md) — tag: iswc-avatar
- [barcode-scanner](src/js/components/iswm/media/barcode-scanner.md) — tag: iswc-barcode-scanner
- [barcode](src/js/components/iswm/media/barcode.md) — tag: iswc-barcode
- [figure](src/js/components/iswm/media/figure.md) — tag: iswc-figure
- [image-editor](src/js/components/iswm/media/image-editor.md) — tag: iswc-image-editor
- [media-recorder](src/js/components/iswm/media/media-recorder.md) — tag: iswc-media-recorder
- [parallax-collage](src/js/components/iswm/media/parallax-collage.md) — tag: iswc-parallax-collage
- [person](src/js/components/iswm/media/person.md) — tag: iswc-person
- [qrcode](src/js/components/iswm/media/qrcode.md) — tag: iswc-qrcode
- [speech](src/js/components/iswm/media/speech.md) — tag: iswc-speech
- [theme-img](src/js/components/iswm/media/theme-img.md) — tag: iswc-theme-img
- [video-playlist](src/js/components/iswm/media/video-playlist.md) — tag: iswc-video-playlist
- [video](src/js/components/iswm/media/video.md) — tag: iswc-video
- [README](src/js/components/iswm/overlays/README.md) — Superposiciones: ventanas, paleta de comandos, visor JSON y busqueda.
- [pdf-viewer](src/js/components/iswm/overlays/pdf-viewer.md) — tag: iswc-pdf-viewer
- [README](view/estudio/README.md) — Vista autocontenida de la LIB: la página que junta los componentes de medios del plugin para
- [iswm-estudio-medios](view/estudio/components/iswm-estudio-medios.md) — El shell de la vista «estudio»: los componentes de medios del plugin, juntos en una página.

## Documentación

- [CLAUDE](CLAUDE.md) — Contrato completo en `AGENTS.md`. Estándar común de las LIBs ISWC:
- [README](README.md) — Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib`

## Excepciones

- `scripts/` no se mueve: scripts/ es el pipeline del producto (build, gate, vendor, sync) sembrado del kit iswc-base: su ruta es contrato con las tareas de deno.json y usa rutas relativas a src/, view/ y assets/

<!-- FIN ÍNDICE GENERADO POR migrar-agents.mjs -->

## Antes de tocar código

1. [`agents/specs/README.md`](agents/specs/README.md) → [`agents/specs/especificar-what.md`](agents/specs/especificar-what.md).
   Componentes del kit disponibles: [`agents/specs/iswc/kit/catalog.md`](agents/specs/iswc/kit/catalog.md) (no reinventes ninguno).
2. La spec fundación del área (`agents/specs/foundation/NN-*.md`).
3. La skill de la tarea en [`agents/specs/iswc/`](agents/specs/iswc/README.md) (componente, demo, vista, pin).

## Comandos

```bash
deno install                 # dependencias (npm: por deno.json; sin package.json)
deno task icons              # íconos usados (+ extra de dl.js) → assets/iconify/<set>/<n>.svg (va dentro de build)
deno task build              # icons + src/ + view/ → dist/cdn/ (SCSS, ?v=<hash>, registrador, plugin.json)
deno task dev                # build en vigilancia
deno task serve              # http://127.0.0.1:4300/
deno task check              # typecheck
deno task test:all           # build → check → pin → test:health → test:e2e (cooldown x600)
deno task pin                # inventario de pines (un SHA, sin refs mutables)
deno task pin --nuevo=<sha40|ultimo> && deno task vendor:ISWC   # subir el kit
deno task sync:entregable    # solo si existe el par _entregable: gate en verde → copia
```

## Reglas duras

1. Vanilla + Web Components, Deno. Cero React/MUI/JSX/Babel, cero bundler en runtime.
2. UI con el kit (`iswc-*`): no reinventar botones, campos, diálogos, tablas, toasts, iconos ni formatos.
3. Colores solo por tokens `--iswc-*`; estilos en `.scss` hermano del componente.
4. Cada componente: `.ts` + `.scss` + `.md` + `.json`, registrado UNA vez en `src/js/kit-tags.ts` (los
   transversales en `APP_TAGS` + `RUTAS`; los de una vista en `VIEW_TAGS.<vista>`) y en
   `view/demo/manifest.json`.
5. Tipos con Zod en `src/js/consts/schemas/*.schemas.ts`; datos externos se parsean, nunca `as`.
6. Pines fijos: un SHA de 40 hex del kit en toda la LIB; tools vendorizadas al mismo SHA. Nunca `@main`.
7. `src/vendor/` no se edita: se cambia en el kit y se re-vendoriza (`deno task vendor:ISWC`).
8. Specs WHAT primero; pruebas de caja negra en `tests/` con el formato común del kit.
9. Íconos: `<iswc-icon icon="set:nombre">` con el id literal; viven en `assets/` (no se piden a mano a la
   API). Un id armado en ejecución va en `extra` de `assets/dl.js`. Detalle: `10-iconos.md` del estándar.
10. Hecho = `deno task test:all` en verde.

## Layout

```
iswc-medios/
├── index.html                  ← la demo (shell del kit + catálogo de la LIB)
├── deno.json · tsconfig.json   ← `iswc.host`: dónde se publica la LIB
├── assets/                     ← dl.js (rutas) · iconify/<set>/<n>.svg
├── src/
│   ├── js/
│   │   ├── iswc.ts             ← pin canónico del kit
│   │   ├── kit-tags.ts         ← REGISTRO ÚNICO de tags (kit, app, vistas) + RUTAS
│   │   ├── boot.ts             ← tema antes del primer pintado (script plano)
│   │   ├── base/               ← componente.ts, zod.ts, props-registro.ts
│   │   ├── consts/schemas/     ← *.schemas.ts (Zod; los tipos salen de aquí)
│   │   └── components/iswm/   ← componentes del plugin (por dominio)
│   ├── styles/                 ← _tokens.scss, _mixins.scss, app.scss
│   ├── utils/build.ts          ← build (construirApp con `plugin`)
│   └── vendor/iswc-base/       ← tools del kit (no editar)
├── view/
│   ├── demo/                     ← galería de componentes (manifest.json)
│   └── estudio/                  ← la vista propia de la LIB (index.html, README.md, demo/, components/, utils/)
├── docs/                         ← documentación del repo (índice + visor)
├── agents/                       ← material de los agentes (specs, runbooks, scripts)
├── scripts/{build,gate,vendor}/
├── tests/<area>/*.test.ts      ← pruebas (formato común del kit)
├── agents/specs/               ← FOUNDATION, W2H, especificar-what, foundation/, iswc/
└── dist/cdn/                   ← artefactos del build (se versionan: es lo que se sirve)
```

<!-- INICIO-INDEX-DOCS -->

## Documentos (índice)

> Los `.md` de la espina documental del repo (raíz, `docs/`, `agents/`, `agents/specs/`, `agents/runbooks/`),
> con lo que sirve cada uno. Los huérfanos los comprueba el verificador de estructura.

### Raíz

| Documento | Para qué sirve |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Contrato completo en [`AGENTS.md`](AGENTS.md). Estándar común de las LIBs ISWC: [iswc-foundation](https://github.com/Jeff-Aporta/is-webcomponents/blob/5bf9166f897ba640f5161ca23f638e4b94b67be2/skill… |
| [README.md](README.md) | Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc. |

### `docs/` (documentación)

| Documento | Para qué sirve |
|---|---|
| [docs/README.md](docs/README.md) | Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc. |
| [docs/010-General/010-Que-es.md](docs/010-General/010-Que-es.md) | Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib` (estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc. |

### `agents/` (material de los agentes)

| Documento | Para qué sirve |
|---|---|
| [agents/runbooks/README.md](agents/runbooks/README.md) | Los **runbooks** describen el CÓMO: los encargos repetibles ya resueltos, con pasos numerados, verificación por paso y qué hacer si falla. |
| [agents/scripts/README.md](agents/scripts/README.md) | Los **scripts** son las herramientas: escaneos, verificadores y pins. Con `--ayuda`, salida JSON y códigos 0/1/2. |
| [agents/specs/README.md](agents/specs/README.md) | Las **specs** describen el QUÉ: el comportamiento observable, los contratos y los criterios de aceptación. Sobreviven a los refactors. |

### `agents/specs/` (specs WHAT)

| Documento | Para qué sirve |
|---|---|
| [agents/specs/FOUNDATION.md](agents/specs/FOUNDATION.md) | 1. **Fuente única**: `agents/specs/foundation/*.md`. El estándar de cómo se escriben: [`especificar-what.md`](agents/specs/especificar-what.md). 2. **Prioridad**: `[W-*]` primero; `[HW-*]` como guía con libertad; `[HS… |
| [agents/specs/README.md](agents/specs/README.md) | **Normativo**: [`FOUNDATION.md`](agents/specs/FOUNDATION.md), [`W2H.md`](agents/specs/W2H.md) y [`foundation/`](agents/specs/foundation/README.md). Si algo en otra parte contradice a `foundation/`, gana `foundation/`. |
| [agents/specs/W2H.md](agents/specs/W2H.md) | Antes de cerrar cualquier cambio observable: lo que el usuario ve o puede hacer, un estado, un mensaje, un componente o vista nuevos (o su API pública: tag, atributos, props, eventos), una llamada… |
| [agents/specs/especificar-what.md](agents/specs/especificar-what.md) | Copia sembrada por `create-iswc-app` desde el kit (`iswc-base/skills/iswc-foundation`). Todas las apps ISWC especifican y prueban igual, para que cualquier agente, en cualquier sesión, siga lo mismo. |
| [agents/specs/foundation/10-plataforma.md](agents/specs/foundation/10-plataforma.md) | Jeff-Aporta/iswc-medios es una aplicación estática (HTML + módulos ES servidos tal cual, sin framework) construida con el kit iswc-base (`iswc-*`) y componentes propios `iswm-*`. |
| [agents/specs/foundation/20-componentes-y-vistas.md](agents/specs/foundation/20-componentes-y-vistas.md) | La app es una única página hecha de piezas con nombre propio (`<iswm-…>`) sobre el kit iswc-base. Cada pieza muestra una parte concreta, recibe datos (atributos o `props`) y avisa hacia arriba con… |
| [agents/specs/foundation/30-galeria-y-estilos.md](agents/specs/foundation/30-galeria-y-estilos.md) | La galería de una LIB (plugin) es su demo: una ficha por componente (`iswc-preview/v1`), el catálogo en la barra lateral y el estado en la URL (`?s=`). La LIB no reimplementa la galería: usa la del… |
| [agents/specs/foundation/70-pruebas-gate-y-sync.md](agents/specs/foundation/70-pruebas-gate-y-sync.md) | Ningún cambio llega al entregable sin la batería COMPLETA en verde. Las pruebas son la especificación ejecutable: si `src/` y `view/` se reconstruyen, el catálogo de la sección 6 dice qué debe segu… |
| [agents/specs/foundation/80-vista-estudio.md](agents/specs/foundation/80-vista-estudio.md) | La LIB `iswc-medios` publica componentes de medios sueltos (figura, persona, QR, vídeo, grabador, editor de imagen, visores de ficheros…). La vista `estudio` es la página donde se ven **juntos**: u… |
| [agents/specs/foundation/README.md](agents/specs/foundation/README.md) | Desde estas specs se reconstruye la app ([`../FOUNDATION.md`](agents/specs/FOUNDATION.md)); se mantienen con [`../W2H.md`](agents/specs/W2H.md). Prioridad: WHAT > HOW WEAK > HOW STRONG. Reglas de redacción: [`_BRIEF.m… |
| [agents/specs/foundation/_BRIEF.md](agents/specs/foundation/_BRIEF.md) | Objetivo: specs AUTOSUFICIENTES. Si `src/` y `view/` se borran, agentes HOW «ciegos» deben poder reconstruir la app SOLO con estas specs (con patrones nuevos si quieren), cumpliendo todo lo exigido… |
| [agents/specs/iswc/README.md](agents/specs/iswc/README.md) | Copias sembradas por `create-iswc-app` desde el kit (`iswc-base/skills/iswc-foundation`). Son el estándar común de TODAS las apps ISWC: si una regla cambia, cambia en el kit y se vuelve a sembrar. |
| [agents/specs/iswc/actualizar-pin.md](agents/specs/iswc/actualizar-pin.md) | Los pines son **fijos**: un único SHA de 40 hex ya publicado, igual en todo HTML/TS. Nunca `@main`, `@latest`, SHA corto, GitHub Pages ni ramas en raw. El kit no escribe en la app: la app se actual… |
| [agents/specs/iswc/demo-componente.md](agents/specs/iswc/demo-componente.md) | La galería (`view/demo/index.html`) es la **compartida del kit** (el shell `<iswc-doc-demo>` + la galería del kit): la app no pinta nav, ni layout, ni playground. Solo aporta su catálogo (`view/dem… |
| [agents/specs/iswc/nueva-vista.md](agents/specs/iswc/nueva-vista.md) | Referencia viva: `view/hola/`. Cada vista es un mini-proyecto autocontenido. |
| [agents/specs/iswc/nuevo-componente.md](agents/specs/iswc/nuevo-componente.md) | Referencia viva: `<iswm-hola>` (`view/hola/components/`). Copia su forma. |
| [agents/specs/iswc/kit/PROMPT.md](agents/specs/iswc/kit/PROMPT.md) | Utiliza **ISWC** exclusivamente mediante **CDN** (o copia local vía `/iswc-base:local`). |
| [agents/specs/iswc/kit/SKILL.md](agents/specs/iswc/kit/SKILL.md) | Usa el kit **solo por CDN** (jsDelivr o GitHub Pages). Prohibido `npm install`, `npx`, `yarn`, `pnpm`, `bun`, y bundlers (`vite`, `webpack`, …) para consumir el kit — no hay paquete publicado y no… |
| [agents/specs/iswc/kit/catalog.md](agents/specs/iswc/kit/catalog.md) | Fuente viva: regenerar con `node scripts/sondas/sync-skill-catalog.mjs`. Skill general: [agents/specs/iswc/kit/SKILL.md](agents/specs/iswc/kit/SKILL.md) · Runtime sin tag: [agents/specs/iswc/kit/tools/runtime.md](agents/specs/iswc/kit/tools/runtime.md). |
| [agents/specs/iswc/kit/reference.md](agents/specs/iswc/kit/reference.md) | Usar este mapa al elegir tag. API exacta: MD del módulo en el repo. |
| [agents/specs/iswc/kit/tools/build.md](agents/specs/iswc/kit/tools/build.md) | Fundar una app nueva o extender una existente reusando el kit `is-*` por CDN (o por copia local si la app ya corrió [[transversales/iswc-full/base/is-webcomponents/skills/iswc-base/tools/local|/iswc-base:local]]). |
| [agents/specs/iswc/kit/tools/local.md](agents/specs/iswc/kit/tools/local.md) | Preferir copias **locales** del kit (JS + CSS) sobre CDN para una app consumidora, con CDN solo como fallback. |
| [agents/specs/iswc/kit/tools/migrate.md](agents/specs/iswc/kit/tools/migrate.md) | Convertir un frontend con framework (React, MUI, Svelte, Vue, Angular, etc.) a vanilla JS + `iswc-base`, eliminando la dependencia del framework. |
| [agents/specs/iswc/kit/tools/runtime.md](agents/specs/iswc/kit/tools/runtime.md) | Herramientas del kit que **no** son tags `iswc-*`. Los agentes deben conocerlas igual que el catálogo de componentes: no reinventar loader, hydrate MD, caché ni `IswcUi`. |

<!-- FIN-INDEX-DOCS -->
