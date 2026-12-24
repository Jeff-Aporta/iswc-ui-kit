# Informe · ameh-perf-kit (iswc-ui-kit)

> Encargo: esclavo dsh sobre `iswc-ui-kit` (rama `dsh/ameh-perf-kit`, worktree `/root/relevo-claude/wt/ameh-perf-kit`).
> Claude ya había escrito el código y el estilo (commit `7f1a0d40`); este encargo lo REGISTRA, lo DOCUMENTA,
> lo PRUEBA y arregla los fallos reales que las pruebas demuestran. El SCSS solo se ha tocado donde una
> prueba del gate lo exigía (el color quemado).

## 1. Qué se ha hecho

| # | Trabajo | Ficheros |
|---|---|---|
| 1 | Registro del componente | `src/js/kit-tags.ts` (`APP_TAGS` + `RUTAS`), `view/demo/manifest.json`, `demo/manifest.json`, `src/js/components/iswu/navigation/README.md`, `deno.json` (`check` con `src/js/rendimiento/`) |
| 2 | Los cuatro ficheros del menú | `src/js/components/iswu/navigation/adaptive-menu.md`, `adaptive-menu.json` (iswc-preview/v1: demo con `target` y los controles `mode`, `label`, `more-label`; evento `iswc-adaptive-mode` coherente con `AdaptiveMenuEventos`) |
| 3 | Doc de los módulos de rendimiento | `src/js/rendimiento/carga-diferida.md`, `imagen-perezosa.md`, `bundle.md`, `agents/scripts/rendimiento/thumbs.md` (propósito, API, ejemplos, reglas para LLM y consumo por CDN con SHA pineado) |
| 4 | Demos | `view/adaptive-menu/index.html` (dos menús), `view/rendimiento/index.html` (200 tarjetas con `porTrozos`, imágenes con `atributosImagen`, un import en reposo y el contador de tareas largas), registradas en `src/utils/build.ts` |
| 5 | Pruebas | `agents/tests/rendimiento/{carga-diferida,imagen-perezosa,bundle,thumbs}.test.ts` (16 pruebas) y `agents/tests/e2e/adaptive-menu.test.ts` (6 pruebas) |
| 6 | Índice y limpieza | `AGENTS.md` (índice regenerado con `migrar-agents.mjs`: 254 `.md`, 0 huérfanos), `out.md` |

Catálogos: `agents/specs/iswc/kit/catalog.md` y `agents/specs/iswc/kit/SKILL.md` **no** se han tocado a mano:
son copias del kit con el aviso «No editar: se refresca con `deno task vendor:iswc`» (el kit los regenera
con el catálogo del ecosistema, que ya incluye los tags publicados por esta LIB).

## 2. Fallos reales del código de Claude (arreglados, con su prueba)

1. **El detector de formato del repo en rojo** (`W-FORMATO-01`): `interface OpcionesReposo`
   (`src/js/rendimiento/carga-diferida.ts`), `interface OpcionesImagen`
   (`src/js/rendimiento/imagen-perezosa.ts`), `interface Trabajo` (`agents/scripts/rendimiento/thumbs.ts`) y el
   tipo `ConReposo` repartido en varias líneas. El estándar del repo es `type`, un tipo por línea.
   Arreglo: los tres `interface` son `type` y `ConReposo` va en una línea. El detector da 0 violaciones.
2. **`ColaDiferida` no ordenaba por prioridad** (`src/js/rendimiento/carga-diferida.ts`): cada clase usaba su
   propio temporizador (`visible` → `trasPrimerPintado()`, `reposo` → `enReposo()`) y ganaba el que se
   agendaba primero; encolando `reposo`, `visible` y `critica` el orden real era `critica, reposo, visible`.
   Arreglo: un único drenaje que vacía primero lo `visible` (tras el primer pintado) y solo después lo
   `reposo` (en ratos libres). La prueba `W-RND-CD-03` (que el subagente había dejado en nivel `aviso` para
   que no saliera en rojo) vuelve a nivel `error` y pasa.
3. **Color quemado en la hoja del menú** (`W-COLOR-05`): `adaptive-menu.scss` traía `#131a24`, `#2a3442` y
   `rgb(0 0 0 / 0.35)` fijos, y usaba tres tokens que **no existen** en el kit (`--iswc-surface`,
   `--iswc-shadow-lg`, `--iswc-radius-md`). Arreglo: los colores salen ahora de la paleta con el patrón del
   kit (`oklch(from var(--iswc-color-neutral) …)`) sobre los tokens que sí existen (`--iswc-bg-elev`,
   `--iswc-border`, `--iswc-radius`, `--iswc-shadow`), con el MISMO color.

Nada más del código de Claude se ha tocado: el `adaptive-menu.ts`, el `bundle.ts`, el `imagen-perezosa.ts`,
el `figure.ts` y el `theme-img.ts` siguen como los dejó Claude.

## 3. Pruebas

- `agents/tests/rendimiento/` (16 pruebas, sin navegador): `porTrozos` cede el hilo y procesa todo en orden;
  la cola corre `critica` → `visible` → `reposo` y `listo()` espera a todo lo encolado; el nombre de la
  variante, el `srcset` y los atributos de carga (la del LCP `eager` + `fetchpriority=high`, el resto `lazy` +
  `decoding=async`); el bloque de precargas (`crossorigin` en `fetch` y `font`, no en `image`) y su escapado;
  el plan de variantes de `thumbs`, `esVariante`, `variante` y `argsFfmpeg`; y la generación REAL de
  miniaturas con **ffmpeg** sobre dos imágenes creadas en una carpeta temporal (borrada en el `finally`).
- `agents/tests/e2e/adaptive-menu.test.ts` (6 pruebas, Playwright): ratón (aparece «Más», lo que no cabe va
  con `slot=mas` y `role=menuitem`, la fila no desplaza), teclado (el foco entra en «Más», `ArrowDown` abre y
  enfoca el primero, flechas/`Home`/`End` mueven, `Escape` cierra y devuelve el foco, `aria-expanded`
  correcto), táctil (no hay «Más», todo en la fila y la fila se desplaza), el cambio en caliente del
  puntero (cambia `data-modo`, se esconde el desplegable y avisa con `iswc-adaptive-mode`), el ensanchado de
  la ventana (los enlaces vuelven a la fila) y `iswc-figure` (pasa `srcset`, `sizes`, `fetchpriority` y
  `loading` a la `<img>` de su `iswc-theme-img` interno).

**Pruebas borradas por refactor**: ninguna. **Pruebas sembradas**: 22 (16 unitarias + 6 e2e).

## 4. Nota del entorno (emulación del puntero en las e2e)

Chromium **fija el puntero principal** (`(hover: hover) and (pointer: fine)`) al crear el contexto del
navegador, `Emulation.setEmulatedMedia` **ignora** las funciones `hover`/`pointer`/`any-pointer`, y la primera
llamada a `Emulation.setTouchEmulationEnabled` deja el puntero en grueso para el resto de la vida de la
página (medido con sondas, no supuesto). Por eso:

- el modo de cada prueba se fija con el **contexto** (`hasTouch`/`isMobile`);
- el cambio **en caliente** se prueba de ratón a táctil (el sentido que el navegador permite): de táctil a
  ratón no se puede emular en vivo;
- la fila «no desplaza» se afirma con el `scrollLeft` (con `overflow:hidden` el `scrollWidth` sigue siendo
  mayor, así que ese número no vale).

Queda en el runbook del perfil: `dsh-my-coder/iswc/emular-puntero-en-e2e-playwright.md` (**RUNBOOK NUEVO**).

## 5. Gate

```
nice -n 19 flock -w 3600 /root/relevo-claude/gate.lock timeout 1800 deno task test:all
```

```
========================================================================
[test:all] RESUMEN
========================================================================
  build          PASS       8521ms
  check          PASS       316ms
  pin            PASS       576ms
  test:health    PASS       7942ms
  test:e2e       PASS       93402ms

[test:all] peor exit = 0
```

Detalle: `test:health` → `total=357 ok=357 rojos=0 avisos=0 saltadas=0` (cooldown=1) ·
`test:e2e` → `total=258 ok=258 rojos=0 avisos=0 saltadas=0` (cooldown=2).
**Total: 615 pruebas, 0 rojas, 0 saltadas.** El cooldown va ACTIVO (nada de `--sin-cooldown`); para que
corriera la e2e que había cambiado se usó el mecanismo del repo (su `until` a `-1` en
`.tmp/test-cooldown.json`).

## 6. Commits (rama `dsh/ameh-perf-kit`)

| SHA | Qué |
|---|---|
| `1ef34f74` | fix(rendimiento): los tipos del formato y el orden de prioridad de la cola |
| `d9e55fa2` | docs(rendimiento): la ficha del menú adaptativo y la doc de los módulos de rendimiento |
| `44bf4a79` | feat(registro): iswc-adaptive-menu en el registro de la LIB y src/js/rendimiento en el typecheck |
| `ca37f8e0` | feat(demos): las páginas de prueba del menú adaptativo y del rendimiento |
| `678872ea` | test(rendimiento): las pruebas WHAT de los módulos de rendimiento |
| `a1844f44` | test(e2e): las pruebas del menú adaptativo en el navegador |
| `309f441f` | fix(adaptive-menu): los colores del desplegable salen de la paleta |
| `659e7f39` | chore(build): los sellos de las páginas tras el build |

(Encima de ellos, el `7f1a0d40` de Claude, que ya estaba en la rama.)

```informe-json
{
  "encargo": "ameh-perf-kit",
  "reglas": "vbea5a0ce98ce",
  "commits": [
    { "repo": "Jeff-Aporta/iswc-ui-kit", "sha": "1ef34f74", "archivo": "src/js/rendimiento/carga-diferida.ts" },
    { "repo": "Jeff-Aporta/iswc-ui-kit", "sha": "d9e55fa2", "archivo": "src/js/components/iswu/navigation/adaptive-menu.md" },
    { "repo": "Jeff-Aporta/iswc-ui-kit", "sha": "44bf4a79", "archivo": "src/js/kit-tags.ts" },
    { "repo": "Jeff-Aporta/iswc-ui-kit", "sha": "ca37f8e0", "archivo": "view/rendimiento/index.html" },
    { "repo": "Jeff-Aporta/iswc-ui-kit", "sha": "678872ea", "archivo": "agents/tests/rendimiento/carga-diferida.test.ts" },
    { "repo": "Jeff-Aporta/iswc-ui-kit", "sha": "a1844f44", "archivo": "agents/tests/e2e/adaptive-menu.test.ts" },
    { "repo": "Jeff-Aporta/iswc-ui-kit", "sha": "309f441f", "archivo": "src/js/components/iswu/navigation/adaptive-menu.scss" }
  ],
  "pruebas": { "total": 615, "rojas": 0, "saltadas": 0 },
  "reset": null,
  "pendiente": []
}
```
