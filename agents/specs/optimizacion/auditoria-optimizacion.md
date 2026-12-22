---
title: "AUDITORIA-OPTIMIZACION — los mecanismos de optimización del kit, aplicados por los plugins"
description: "Inventario de los mecanismos de carga y de render que define el kit iswc-base, auditoría plugin por plugin (iswc-ui-kit, iswc-data-kit, iswc-docs-kit), lo aplicado en el ui-kit, las propuestas al kit y las mediciones."
tags: [iswc, optimizacion, plugins, carga, rendimiento]
---

# AUDITORIA-OPTIMIZACION — los mecanismos del kit, aplicados por los plugins

> Encargo del autor (13-dic-2026): «en iswc hay algoritmos y cosas de optimización que todos los plugins deben aplicar
> completamente». Este documento es el inventario, la auditoría y la cuenta de lo aplicado.
>
> Alcance de este encargo: la LIB `iswc-ui-kit` (el worktree de este agente). `iswc-data-kit` y `iswc-docs-kit` se
> **auditan** (el encargo no traía worktree para ellos): su tabla está en §2 y lo que falta en ellos, en §4.

## 1. Los mecanismos que define el kit (`iswc-base`)

El kit es la fuente de la verdad: un plugin no reimplementa ninguno de estos mecanismos, los **importa** (por CDN, con
el SHA pineado). La columna «dónde» es del repo del kit (`Jeff-Aporta/is-webcomponents`, pin `4dd66f1b`).

| # | Mecanismo | Dónde vive en el kit | Cómo se comprueba |
| --- | --- | --- | --- |
| M1 | **Carga perezosa por tag**: cada tag se pide cuando se usa | `src/cdn/loader.ts` (`iswcLoader.load/ensure`), `src/cdn/load-plan.ts` | `agents/tests/gobernanza/cdn-loader.test.ts`; en el plugin: que el HTML de una vista NO traiga el módulo de un tag que no usa (`W-OPT-E1`) |
| M2 | **Carga perezosa por vista**: cada página pide su juego de tags | `src/cdn/build/construir-app.ts` (el bloque `iswc:precarga` de cada HTML) | `agents/tests/gobernanza/construir-app.test.ts`; en el plugin: `W-OPT-04` |
| M3 | **Chunking automático a `.min.mjs`** (`_chunks/chunk-<hash>.mjs`) | `src/cdn/build/construir-app.ts`, `bundle-min.ts` | `agents/tests/gobernanza/build-unico.test.ts`; en el plugin: `W-OPT-01` |
| M4 | **`?v=` y hashes de contenido** (caché invalidable) | `src/cdn/build/asset-url.ts` (`withAssetHash`, `lookupHash`), `stamp-hashes.ts` | `agents/tests/gobernanza/asset-hash.test.ts`; en el plugin: `W-OPT-02` (contrato) |
| M5 | **Precarga del cierre** (sin cascadas) | `construir-app.ts` (paso 7) y `deps.json` | `agents/tests/gobernanza/contrato-rendimiento.test.ts`; en el plugin: `W-OPT-E2` |
| M6 | **Hojas compartidas y `adoptedStyleSheets`** (0 peticiones de CSS por componente) | `src/core/iswc-element.ts` (`sheetsBase()`, una `CSSStyleSheet` para todos los shadows) | `agents/tests/gobernanza/molde-iswc-element.test.ts` |
| M7 | **Render reactivo sin repintar** (coalescencia por microtarea + diff por parte) | `src/core/iswc-reactive.ts` (`solicitarRender`), `src/core/plantilla.ts` (`html`, `repetir`) | `agents/tests/gobernanza/reactivo.test.ts`; en el plugin: `W-OPT-E3` |
| M8 | **`response-cache`** (SWR en IndexedDB, nunca bloquea el pintado) | `src/components/helpers/utils/response-cache.ts` (`createResponseCache`) | `agents/tests/gobernanza/helpers-homogeneity.test.ts` |
| M9 | **Caché de hojas CSS** en el loader | `src/cdn/sheet-cache.ts`, `loader-sheets.ts` | `agents/tests/gobernanza/loader-capas.test.ts` |
| M10 | **Carga por plugin externo** (el kit enruta el tag al repo del plugin) | `src/cdn/loader-plugin.ts` + `agents/scripts/plugins.json` | `agents/tests/gobernanza/loader-plugin.test.ts` |
| M11 | **CONTRATO de rendimiento** (el guardián que mira lo publicado) | `src/cdn/build/contrato-rendimiento.ts` (`verificarContratoRendimiento`) | `agents/tests/gobernanza/contrato-rendimiento.test.ts`; en el plugin: `W-OPT-02` |
| M12 | **Medición de carga** (peticiones, bytes, ráfagas, web vitals) | `agents/scripts/medir-carga.mjs` | `agents/tests/navegador/carga.test.ts` (presupuestos) |
| M13 | **Caché de controllers y de iconos** | `src/core/cargar-controllers.ts`, `src/core/icon-loader.ts` | `agents/tests/core/cargar-controllers.test.ts` |

Mecanismos que **el kit NO define** (no son deuda de los plugins, son propuestas): helper reutilizable de
`debounce`/`requestAnimationFrame`, virtualización de listas y `content-visibility`/`contain-intrinsic-size`.

## 2. Auditoría plugin por plugin

`SI` = lo aplica con evidencia · `PARCIAL` = lo aplica en parte · `NO` = no lo aplica · `N/A` = no aplica a ese plugin.

### 2.1 `iswc-ui-kit` (esta LIB)

| # | SI/PARCIAL/NO | Evidencia |
| --- | --- | --- |
| M1 | SI | `src/js/kit-tags.ts:81` (RUTAS), `dist/cdn/iswuLoader.min.mjs` (registra 181 tags, sin importarlos) |
| M2 | SI | `src/utils/build.ts` (el bloque `kit`/`app` por HTML), `view/*/index.html` |
| M3 | SI | `src/utils/build.ts:13` (`construirApp` del kit), `dist/cdn/_chunks/` |
| M4 | SI | `dist/cdn/asset-hashes.json`, los `?v=` de los HTML y de `plugin.json` |
| M5 | SI | el bloque `<template data-iswc="precarga"></template>` de las 50 páginas |
| M6 | SI | `src/js/base/componente.ts` (el molde `IswcElement` adopta `static css` y las hojas base del kit) |
| M7 | **PARCIAL** | 81 módulos usan `IswcReactive` y 35 la plantilla con diff del kit; el molde local de `props` (`src/js/base/componente.ts`) repintaba aunque el valor no cambiara (CORREGIDO en este encargo, §3) |
| M8 | N/A | la LIB no lee de una API remota: sus datos salen del motor de DER del navegador (`src/js/base/der-navegador.ts`) |
| M9 | N/A | no hay hojas por `<link>`: el CSS va incrustado en los módulos |
| M10 | SI | `dist/cdn/plugin.json` (`iswc-plugin/v1`), `dist/cdn/iswuLoader.deps.json` |
| M11 | **NO (ahora SI)** | el guardián del kit no estaba en el gate de la LIB (CORREGIDO en este encargo, §3) |
| M12 | **NO (ahora SI)** | la LIB no medía su propia carga (CORREGIDO en este encargo, §3) |
| M13 | N/A | no hay controllers ni iconos propios |

### 2.2 `iswc-data-kit`

| # | SI/PARCIAL/NO | Evidencia |
| --- | --- | --- |
| M1 | SI | `src/js/kit-tags.ts:105` (RUTAS), `dist/cdn/iswdtLoader.min.mjs` |
| M2 | SI | `view/kanban/index.html:50` (`L.load(...)` solo de esa vista) |
| M3 | SI | `src/utils/build.ts:220` (`construirApp`), `dist/cdn/_chunks/` |
| M4 | SI | `?v=` en los HTML y `dist/cdn/asset-hashes.json` |
| M5 | SI | `view/kanban/index.html:27-28` (`modulepreload` del chunk de la vista) |
| M6 | SI | el molde del kit (`IswcElement`): una `CSSStyleSheet` por clase |
| M7 | **PARCIAL** | solo 8 módulos usan `IswcReactive`; el resto pinta con `innerHTML` en bucles (`src/js/components/iswdt/data/kanban.ts:572`) |
| M8 | N/A | los datos salen del motor de DER del navegador |
| M9 | N/A | el CSS va incrustado |
| M10 | SI | `dist/cdn/plugin.json` |
| M11 | **NO** | el guardián del contrato de rendimiento no está en su gate |
| M12 | **NO** | no mide su carga |
| M13 | N/A | — |

### 2.3 `iswc-docs-kit`

| # | SI/PARCIAL/NO | Evidencia |
| --- | --- | --- |
| M1 | SI | `src/js/kit-tags.ts:10` (DOCS_KIT_TAGS), `dist/cdn/docsLoader.min.mjs` |
| M2 | SI | `view/app/index.html:42-44` y `view/minidoc/index.html:44` (cada vista importa su módulo) |
| M3 | **NO** | `agents/scripts/build.ts:97-128` (esbuild por fichero, `bundle:false`): no hay `construirApp`, ni `_chunks/`, ni `.min.mjs` por módulo |
| M4 | **PARCIAL** | `dist/cdn/plugin.json` y `docsLoader.min.mjs` llevan `?v=`; los HTML **no** (`view/app/index.html:43`) |
| M5 | **NO** | ni `modulepreload` ni `dns-prefetch` en sus HTML |
| M6 | SI | `src/js/base/componente.ts:59` (adopta hojas construidas) |
| M7 | **PARCIAL** | render manual (`src/js/components/docs/docs-layout.ts:144`); la búsqueda **no** tiene debounce (`src/js/components/docs/docs-nav.ts:4`) |
| M8 | N/A | — |
| M9 | N/A | — |
| M10 | SI | `dist/cdn/plugin.json` |
| M11 | **NO** | el guardián del contrato no está en su gate |
| M12 | **NO** | no mide su carga |
| M13 | N/A | — |

**Lo más grave de los tres**: `iswc-docs-kit` no usa el conversor del kit (M3): sin splitting, sin `.min.mjs` por módulo
y sin precarga del cierre. Es el trabajo pendiente más grande del ecosistema (ver §4).

## 3. Lo aplicado en `iswc-ui-kit` (este encargo)

| Cambio | Fichero | Qué arregla | Prueba |
| --- | --- | --- | --- |
| El guardián del contrato de rendimiento del kit, en el gate | `agents/tests/estructura/optimizacion.test.ts` | la LIB cumple M5, M4, M10 y M11 y lo comprueba sola | `W-OPT-02` (roja si el contrato se rompe) |
| Las hojas del plugin se sellan (`?v=`) y las precargas inútiles se quitan | `src/utils/build.ts` (`limpiarPrecargasYSellar`) | 3 peticiones al `.css` que nadie usa (el CSS va dentro del módulo) y 3 referencias sin sello (la caché del navegador servía la hoja vieja) | `W-OPT-02` (antes: 3 incumplimientos `html-sello`; ahora: cumple) |
| El molde local de `props` solo repinta si el valor cambia | `src/js/base/componente.ts` (mecanismo `iguales`, el del `PropsElement` del kit) | un refresco idéntico ya no reconstruye el shadow | `W-OPT-E3` (el nodo del DOM es el mismo) |
| Tipado fuerte: 0 `any` en `src/js` | `src/js/components/iswu/layout/login.ts`, `login-gate.ts` | 25 `any` (12 en el login) | `deno task check` |
| Medición de la carga de la LIB (fría y caliente) | `agents/scripts/medir-carga.mjs`, `deno task medir` | M12: la LIB mide su propia cascada | `deno task medir -- --url=view/split-bill/index.html --warm` |
| Los modulos que la pagina carga tarde (el pie de las paginas) se precargan desde el bloque | `src/utils/build.ts` (`precargarTarde`) | el pie se pedia al final del body: un nivel de red de mas (el guardián del kit lo marca como `html-cascada`) | `W-OPT-E2` |
| Pruebas WHAT de la optimización (e2e) | `agents/tests/e2e/optimizacion.test.ts` | M1 (el tag que no se usa no se descarga), M5 (sin cascadas), M7 (no se repinta) | `W-OPT-E1`, `W-OPT-E2`, `W-OPT-E3` |

## 4. Propuestas al kit (las aprueba el autor; NO se cambian en el base)

1. **El preloader de CSS del conversor es redundante**: `construir-app.ts:539` emite `<link rel="preload" as="fetch">`
   del `.css` hermano de cada módulo precargado, pero el CSS va **incrustado** en el módulo (`import css from 'iswc:css'`)
   y ese `.css` no se usa como hoja: son peticiones que nadie pide, y en origen mutable además salen sin `?v=` (rompen
   el contrato de rendimiento). While: `iswc-ui-kit` lo limpia en su build; lo propio es quitarlo en el kit.
2. **`medir-carga.mjs` del kit solo mide con Edge** (`channel: 'msedge'`): los nodos sin Edge (el VPS) no pueden
   medir. Propuesta: aceptar `--navegador=chromium`.
3. **Helper reutilizable de `debounce`/`requestAnimationFrame`**: el kit los usa ad hoc (`src/core/position.ts:522`) pero
   no exporta ninguno; cada plugin se inventa el suyo. Propuesta: `core/tiempo.min.mjs` con `debounce`, `throttle` y `raf`.
4. **Virtualización de listas**: el kit no la define. `iswc-data-kit` ya tiene la suya (`utils/datagrid-core/viewport.ts`);
   `iswc-ui-kit` no tiene ninguna y sus listas grandes (`iswc-catalog-grid`, `iswc-fiscal-document-list`,
   `iswc-courier-list`) pintan todas las filas. Propuesta: subir la de `iswc-data-kit` al kit y aplicarla en el ui-kit.
5. **`PropsElement` (molde de `props` del kit) publicado sin tipos**: `extends PropsElement<Props>` no compila en un repo
   que typechequee el fichero (el kit publica el JS minificado, sin `.d.ts`). El ui-kit tiene su propio molde de `props`
   (`src/js/base/componente.ts`) por eso. Propuesta: que el kit publique los tipos de sus moldes.

## 5. Mediciones (Chromium local, cache fría y caliente)

Servidor local del repo + espejo local del CDN (el de las e2e), `deno task medir`, 3 corridas por página (mediana).
`transferido` son los bytes que viajan por la red; `hito` es el tiempo hasta `data-app-ready`.

| Página | Cache | Peticiones | Recursos | Transferido | Decodificado | Hito (mediana) | Long tasks |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `view/split-bill/index.html` (la vista más grande) | fría | 36 | 35 | 524,2 KB | 513,9 KB | 712 ms | 0 |
| `view/split-bill/index.html` | caliente | 35 | 34 | 0,0 KB | 513,7 KB | 1.132 ms | 0 |
| `view/full-calendar/index.html` | fría | 32 | 31 | 514,3 KB | 505,2 KB | 518 ms | 0 |
| `view/full-calendar/index.html` | caliente | 32 | 31 | 0,0 KB | 505,2 KB | 523 ms | 0 |
| `view/kds-board/index.html` | fría | 28 | 27 | 491,6 KB | 483,7 KB | 570 ms | 0 |
| `view/kds-board/index.html` | caliente | 28 | 27 | 0,0 KB | 483,7 KB | 287 ms | 0 |

Antes/después de este encargo, en las vistas: **sin diferencia medible** (este encargo quita 3 peticiones de la página
de la demo, no de las vistas; y las vistas no cambian de peso). Lo que sí cambia:

| Qué | Antes | Ahora |
| --- | --- | --- |
| Precargas de CSS inútiles en `view/demo/index.html` | 3 | 0 |
| Modulos que la pagina carga tarde y NO venian precargados (el pie) | 1 por pagina | 0 |
| Referencias a lo publicado sin `?v=` en `view/demo/index.html` | 3 | 0 |
| Cumplimiento del contrato de rendimiento del kit | 3 incumplimientos | cumple |
| `any` en `src/js` | 25 | 0 |

**Aviso (preexistente, no de este encargo)**: la página `view/demo/index.html` **no llega a pintar** en este worktree: el
registrador local no registra los tags que el loader del kit le pide (`iswcLoader.loadPlugin(iswc-ui-kit): iswuLoader.min.mjs
no registró iswc-accordion-group, …`). Es el pin del kit (`4dd66f1b`), que es anterior al reparto en plugins: la demo
necesita el kit que ya registra el plugin. Por eso las mediciones de este encargo son de vistas.

## 6. Trabajo nuevo detectado (NO se encola: lo decide el autor)

1. `iswc-docs-kit`: migrar su build a `construirApp` del kit (M3) y sellar sus HTML con `?v=` (M4/M5). Es lo más
   grande y lo puede hacer el mecanismo del base tal cual.
2. `iswc-data-kit`: llevar su molde de `props` y su render a `IswcReactive` + plantilla con diff (M7), y meter el
   guardián del contrato (M11) y la medición (M12) en su gate.
3. `iswc-ui-kit`: subir al kit la virtualización de listas de `iswc-data-kit` y aplicarla a `iswc-catalog-grid`,
   `iswc-fiscal-document-list` y `iswc-courier-list` (M4 de la tabla de §1: el kit no la define).
4. `iswc-ui-kit`: migrar `iswm-estudio-medios` (el único usuario del molde local de `props`) al `PropsElement` del
   kit y borrar el molde local, cuando el kit publique sus tipos (propuesta 5).
5. `iswc-ui-kit`: actualizar el pin del kit (`4dd66f1b` → el SHA que registre el plugin) para que la demo vuelva a
   pintar; es lo que rompe la demo hoy.
