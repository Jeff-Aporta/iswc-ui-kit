---
name: consolidar-componentes
description: Consolidar un grupo de componentes redundantes de una LIB ISWC en UNA entrada publica (una sola implementacion) y dejar los nombres viejos como alias (puente). Usar cuando el plan del ecosistema pida "una entrada" para una funcion (elegir fecha, elegir hora, una tabla, un boton), o cuando haya tags duplicados que comparten motor.
disparadores:
  - consolidar componentes
  - una entrada publica
  - una sola implementacion
  - alias legacy
  - pieza interna
  - grupo de redundancia
  - TAGS_ALIAS
  - plan-ecosistema-plugins
  - elegir fecha
  - elegir hora
---

# Runbook: consolidar un grupo de componentes en una entrada pública

Varios componentes que hacen lo mismo pasan a ser UNA entrada pública con UNA implementación. Los tags viejos no se borran: quedan
como alias, con su ficha, su demo y su fecha de retirada.

## Rutas

`<BAUL>` es la carpeta de trabajo del PC (la carpeta `VPS` del disco `D:`).

| PC | VPS |
| --- | --- |
| `<BAUL>/transversales/iswc-full/base/iswc-ui-kit` | `/root/work/transversales/iswc-full/base/iswc-ui-kit` |
| `<BAUL>/transversales/iswc-full/base/is-webcomponents` | `/root/work/transversales/iswc-full/base/is-webcomponents` |

Los pasos se corren en un worktree propio de la primera. La segunda es el núcleo: su `agents/specs/plan-ecosistema-plugins.md` dice
qué queda de cada grupo y su `agents/scripts/plugins.json` es el registro.

## Pasos

1. Ejecuta: `sed -n '/^### 4.1/,/^### 4.2/p' <núcleo>/agents/specs/plan-ecosistema-plugins.md`
   - Verifica: la tabla dice cuál es la pieza canónica y cuáles quedan internas.
   - Si falla: si el grupo no está, PARA: decidir qué queda es del autor.
2. Ejecuta: `grep -rn "<tag-a>\|<tag-b>" src/js/components/`
   - Verifica: sabes qué módulos son copias (mismo motor, otro tag) y cuáles son piezas distintas.
   - Si falla: si comparten motor pero no hoja ni comportamiento, no las fusiones: saca el motor a `utils/`. Componer una pieza encima de otra no es duplicar.
3. Ejecuta: da a la pieza canónica un atributo que fije el modo (`mode`, `type`, `shape`), en `OBSERVED` y con un modo por defecto
   - Verifica: cambiar el atributo cambia la pieza sin recrearla.
   - Si falla: las dos mitades viven en el mismo shadow y la que no toca lleva `hidden`.
4. Ejecuta: registra el alias en el módulo canónico, como en «El alias», y quita con `git rm` su `.ts`, su `.scss` y sus esquemas
   - Verifica: `grep -rn "'<tag-viejo>'" src/js/components/` solo da el módulo canónico.
   - Si falla: si otro módulo lo importa, cámbialo para que cree la pieza canónica con su modo.
5. Ejecuta: en `src/js/kit-tags.ts` deja en `APP_TAGS` solo la entrada pública, pasa el alias a `TAGS_ALIAS` y apunta su `RUTAS` al módulo canónico; corre `deno task build`
   - Verifica: `dist/cdn/plugin.json` trae el alias con la dirección del módulo canónico.
   - Si falla: «el tag X no empieza por iswu-»: falta el alias en `plugin.registra` de `src/utils/build.ts`.
6. Ejecuta: en el `.md` del alias pon `status: alias`, de qué pieza lo es y su fecha de retirada; `source` y `style` apuntan al canónico; actualiza el `README.md` del dominio
   - Verifica: la ficha `.json` y la demo del alias siguen en `view/demo/manifest.json`.
   - Si falla: repón la ficha: el nombre viejo tiene que seguir funcionando.
7. Ejecuta: escribe `agents/tests/<dominio>/<familia>.test.ts` y corre `deno run -A agents/scripts/gate/test-health.mjs --solo=<PREFIJO>`
   - Verifica: verde: una entrada pública, el alias resuelve a ella, conserva ficha y demo, y no hay módulos duplicados.
   - Si falla: si choca con la prueba de otro grupo, manda el plan, no la prueba más nueva.
8. Ejecuta: abre la demo de la pieza y del alias en el navegador, en todos sus modos
   - Verifica: se pintan igual que antes.
   - Si falla: la compilación no avisa de una clase perdida: mira que `part` y `class` sigan separados.
9. Ejecuta: `deno task test:all` (en el VPS, `turno-pesado deno task test:all`; en el PC, en el turno compartido)
   - Verifica: `build`, `check`, `pin`, `test:health` y `test:e2e` en PASS, `peor exit = 0` y 0 saltadas.
   - Si falla: arregla el primer rojo y repite. No aflojes ni saltes pruebas; el enfriamiento de las verdes no se desactiva.
10. Ejecuta: confirma solo tus rutas con `git add -- <rutas>` y publica: `git fetch origin`; si main avanzó, `git merge origin/main` y repite el paso anterior; después, `git push origin HEAD:main`
   - Verifica: `git rev-parse HEAD origin/main` da dos veces el mismo SHA.
   - Si falla: en un conflicto de `kit-tags.ts`, `view/demo/manifest.json`, `build.ts` o `view/index.html` conserva las entradas de los DOS lados; `dist/` se regenera, no se resuelve a mano. Nunca rebase ni push forzado.

## El alias

```ts
class IswcPager extends IswcPagination {
  static override tag = 'iswc-pager';
  protected override modoPorDefecto(): PaginationModo { return 'prev-next'; }
}
define(IswcPager, true);
```

El atributo se pone al conectar, no en el constructor: el DOM lo prohíbe ahí.

## Reglas por caso

| Caso | Qué hacer | Ejemplo |
| --- | --- | --- |
| Dos piezas, una con modo | una hoja separada por `:host([mode='…'])`; sin ese corte, las clases repetidas se pisan | `iswc-time-clock` · `iswc-digital-clock` |
| Dos formas de la misma medida | conservar los `part` y los tokens de cada forma | `iswc-progress-ring` · `iswc-progress-bar` |
| Despachador con hojas internas | las hojas conservan módulo y ruta (se cargan con `import()`); la tarjeta la pinta la puerta | `iswc-file-view` |
| Mismo motor, otro contexto | una fábrica en `utils/`; el contexto lo fija ella, no un atributo | `iswc-inline-edit` · `iswc-txt-edit` |
| Una pieza monta a otra | los controles viven una vez, en la interna | `iswc-video-playlist` · `iswc-video` |
| Una compone a la otra | no hay alias: las dos son públicas y la regla vive en una | `iswc-person` · `iswc-avatar` |

- Los nombres de eventos, `part` y tokens son la API: no cambian. Un token nuevo encadena el viejo como respaldo.
- Si el núcleo también publica el tag, hay dos dueños: el trabajo no está cerrado hasta quitarlo de allí.

## Saber si un rojo ya estaba en main

1) Abre un worktree limpio de `origin/main` en otra carpeta. 2) Corre allí la MISMA prueba (`--solo=<id>`). 3) Roja en los dos: ya
estaba; anótalo en el informe y no publiques hasta que quede verde. Verde solo en main: el fallo es tuyo. 4) Borra ese worktree con
`git worktree remove`. No uses `git stash`: se comparte entre worktrees y puedes mezclar el trabajo de otro.

## Informe

```
RUNBOOK: consolidar-componentes
NODO: <PC|VPS>
PASOS: <n ok>/10
RESULTADO: <OK|FALLO>
DETALLE: <pieza canónica> · <alias> · <módulos retirados> · <pruebas> · <SHA>
```
