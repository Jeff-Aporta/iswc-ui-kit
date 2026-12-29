# iswc-ui-kit — Kit de interfaz ISWC

Librería (plugin) de Web Components sobre el kit **iswc-base**, creada con `create-iswc-lib`
(estándar **iswc-foundation**): misma estructura, mismas tareas y mismas reglas que las apps iswc.

- **Kit**: `Jeff-Aporta/is-webcomponents` pineado a `95ee962f8a8d2458b98b741fb5ff024eec22e5a8`.
- **Repo**: `Jeff-Aporta/iswc-ui-kit` · **Prefijos de tags**: `iswu-` (principal), `iswm-` (medios), `iswv-` (vistas). Los tags `iswc-*` no cambiaron de nombre.
- **Publicación**: https://jeff-aporta.github.io/iswc-ui-kit/ · loader único `dist/cdn/iswuLoader.min.mjs` (alias `iswmLoader.min.mjs` e `iswvLoader.min.mjs`, que importan el loader único).
- **Contenido (consolidación de dic-2026)**: este repo reúne `iswc-ui` (interfaz: actions, code, feedback, forms, layout, navigation, overlays), `iswc-medios` (media, files, pdf-viewer, vista `estudio`) e `iswc-views` (vistas por template: `views/admin-agentes.template.html`). Los README/AGENTS originales de los absorbidos están en `docs/absorbidos/`.
- **Demo**: dentro de `view/` (`view/demo/`) — el playground de TODO (componentes y vistas): `view/demo/index.html` (el shell compartido del kit, `<iswc-doc-demo>` + `montarGaleria`), `view/demo/manifest.json` (el catálogo) y `view/demo/<v>/index.html` (la página de cada vista). La raíz `index.html` redirige a `view/demo/` conservando `?s=` y el ancla.

## Comandos

```bash
deno install                 # dependencias (npm: por deno.json; sin package.json)
deno task icons              # íconos usados → src/assets/iconify/<set>/<n>.svg
deno task build              # icons + src/ → dist/cdn/ (SCSS, ?v=<hash>, registrador, plugin.json)
deno task dev                # build en vigilancia
deno task serve              # http://127.0.0.1:4300/
deno task check              # typecheck
deno task test:all           # build → check → pin → test:health → test:e2e
deno task pin                # inventario de pines (un SHA, sin refs mutables)
deno task vendor:ISWC        # re-vendorizar las tools del kit (al pin)
deno task sync:entregable    # solo si existe el par _entregable: gate en verde → copia
```

## Layout

```
iswc-ui-kit/
├── index.html                  ← redirige a view/demo/ (conserva ?s= y el ancla)
├── deno.json · tsconfig.json   ← `iswc.host`: dónde se publica
├── src/
│   ├── assets/                 ← dl.js (rutas) · iconify/<set>/<n>.svg
│   ├── js/
│   │   ├── iswc.ts             ← pin canónico del kit
│   │   ├── kit-tags.ts         ← REGISTRO ÚNICO de tags (kit, app, vistas) + RUTAS
│   │   ├── boot.ts             ← tema antes del primer pintado (script plano)
│   │   ├── base/               ← zod.ts, props-registro.ts (la clase base viene del núcleo)
│   │   ├── consts/schemas/     ← *.schemas.ts (Zod; los tipos salen de aquí)
│   │   └── components/{iswu,iswm}/ ← componentes del plugin (por dominio)
│   ├── styles/                 ← _tokens.scss, _mixins.scss, app.scss
│   ├── utils/build.ts          ← build (construirApp con `plugin`)
│   └── vendor/iswc-base/       ← tools del kit (no editar)
├── views/                      ← vistas por template (ex iswc-views)
├── view/demo/                  ← el playground de TODO: index.html, manifest.json y <v>/index.html
├── view/estudio/               ← la vista: solo index.html + README.md (sin componentes)
├── view/tree-view/             ← la pagina de prueba de `iswc-tree-view` (arrastre y estado por mesa)
├── view/btn-ref/               ← la pagina de testing de `iswc-btn-ref` (el picker, con datos DER)
├── agents/scripts/{build,gate,vendor}/
├── agents/tests/<area>/*.test.ts      ← pruebas (formato común del kit)
├── specs/                      ← FOUNDATION, W2H, especificar-what, foundation/, iswc/
└── dist/cdn/                   ← artefactos del build (se versionan: es lo que se sirve)
```

## Índice de testing

Las paginas de prueba de los componentes (una por componente): se abren solas, con sus datos sembrados.

| Página | Qué prueba |
|---|---|
| `view/tree-view/index.html` | `iswc-tree-view`: el arrastre de mesa entre sectores, el estado por mesa y la base de datos del navegador (motor de DER). |
| `view/btn-ref/index.html` | `iswc-btn-ref`: el campo de referencia con modo picker: busca por texto en la entidad DER del navegador, muestra resultados, elige uno y da de alta el que no existe. |
| `view/ai-chat-panel/index.html` | `iswc-ai-chat-panel`: la pregunta en lenguaje natural, la respuesta con el dato y el gráfico que lo respalda (el panel es de solo lectura). |

## Reglas duras

1. Vanilla + Web Components, Deno. Cero React/MUI/JSX/Babel, cero bundler en runtime.
2. UI con el kit (`iswc-*`): no reinventar botones, campos, diálogos, tablas, toasts, iconos ni formatos.
3. Colores solo por tokens `--iswc-*`; estilos en `.scss` hermano del componente.
4. Cada componente: `.ts` + `.scss` + `.md` + `.json`, registrado UNA vez en `src/js/kit-tags.ts` (`APP_TAGS` +
   `RUTAS`) y en `view/demo/manifest.json`.
5. Tipos con Zod en `src/js/consts/schemas/*.schemas.ts`; datos externos se parsean, nunca `as`.
6. Pines fijos: un SHA de 40 hex del kit en toda la LIB; tools vendorizadas al mismo SHA. Nunca `@main`.
7. `src/vendor/` no se edita: se cambia en el kit y se re-vendoriza (`deno task vendor:ISWC`).
8. Specs WHAT primero; pruebas de caja negra en `agents/tests/` con el formato común del kit.
9. Hecho = `deno task test:all` en verde.

Agentes: `AGENTS.md` → `agents/specs/README.md` → `agents/specs/iswc/` (nuevo-componente, demo-componente, nueva-vista, actualizar-pin).
