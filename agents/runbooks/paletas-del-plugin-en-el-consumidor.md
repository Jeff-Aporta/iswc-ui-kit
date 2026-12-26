---
name: paletas-del-plugin-en-el-consumidor
description: "Publicar las paletas propias de un plugin (las 30 bases con su init/perfil y sus variantes) para que un consumidor por CDN las vea en su selector: el archivo de ruta fija (src/palettes.json -> dist/cdn/palettes.json), el prefijo del plugin, el pin del consumidor y las tres comprobaciones (curl, selector, eleccion que sobrevive a la recarga). Usar cuando las paletas de un plugin no aparezcan en el selector de un consumidor que declara \"paletas\": [\"*\"], cuando el loader las rechace, o cuando haya que repinear el consumidor tras publicar un catalogo nuevo."
disparadores:
  - las paletas del plugin no aparecen en el selector
  - el loader rechaza el archivo de paletas
  - el prefijo de las paletas del plugin
  - el consumidor declara paletas wildcard
  - repinear el consumidor tras publicar paletas
  - la paleta elegida no sobrevive a la recarga
  - el consumidor pide un tag y sus controles internos no llegan
  - el boton Ajustar del selector de paletas no abre el editor
---

# Runbook: las paletas de un plugin en el selector de un consumidor por CDN

> Qué resuelve: que las paletas propias de un plugin (con su `init`/perfil) lleguen al selector de una página
> que consume el kit por CDN. El fallacy es doble: el **archivo publicado** puede no llevar las propias, y el
> **prefijo** puede no ser el del plugin (el loader rechaza el archivo entero). Con las dos cosas bien, la página
> que declara `"paletas": ["*"]` las ve y la elección sobrevive a la recarga.

Encargo `pal-17` (24-dic-2026, fase 11 del plan de paletas declarativas): el visor del DER pineaba el plugin en un
SHA anterior a la fase 10 y servía 25 paletas (las del kit) sin `init`; las 37 propias (30 bases + 7 variantes)
nunca se registraron.

## Rutas (por equipo)

| Qué | PC | VPS |
|---|---|---|
| El plugin que publica las paletas | `D:/Dev/wt/<encargo>-iswc-ui-kit` (worktree) | el checkout de `iswc-ui-kit` del VPS |
| El consumidor (el visor) | `D:/Dev/wt/<encargo>-der` (worktree) | el checkout de `der` del VPS |
| El kit (el que define el catálogo y el loader) | `D:/VPS/transversales/iswc-full/base/is-webcomponents` | `/root/work/transversales/iswc-full/base/is-webcomponents` |
| El perfil (los runbooks) | `D:/VPS/transversales/dsh-full/agents/dsh-perfiles` | el repo de perfiles del VPS |

## Las tres reglas (lo que no se rompe)

1. **UN archivo, ruta fija**: el plugin publica TODAS sus paletas en `src/palettes.json` (las 25 del kit, copiadas
   tal cual, + las propias de `src/palettes-uikit.json`) y el build lo copia a `dist/cdn/palettes.json`. El loader lo
   busca siempre ahí: `<raiz>/palettes.json`, junto a `plugin.json`.
2. **El prefijo es el del plugin**: cada `value` de una paleta propia empieza por el prefijo que declara
   `plugin.json` (aquí `iswu-`). Si alguno no lo cumple, `cargarPluginExterno` **rechaza el archivo entero**
   («la paleta X debe empezar por iswu-») y no se registra NINGUNA: ni las propias ni las 25 del kit. El aviso sale
   en el navegador (selector en blanco), no en el build: `vendor:paletas` lo avisa antes de publicar.
3. **El consumidor pinea un SHA que publique el archivo**: el bloque `data-iswc-plugin` del consumidor lleva el
   `sha` del plugin. Un SHA anterior a la publicación del catálogo enmascara el fallo (sirve las 25 del kit, que sí
   pueden republicarse tal cual).
4. **Un tag arrastra su CIERRE**: el archivo que registra un tag se lleva los módulos de los que depende. Si el
   botón «Ajustar» crea `iswc-palette-adjust`, ese archivo tiene que importar `./palette-adjust`, y el editor tiene
   que importar sus controles (`../forms/angle-dial`, `../forms/color-range`). Si no, el consumidor ve el editor
   **vacío** (los `iswc-angle-dial` y `iswc-color-range` no existen: `customElements.get(...)` es `false`) y el botón
   mide 0×0, sin que haya ningún error en la consola del consumidor.

   > Trampa: el aviso sale en el build del kit («el editor no trae sus controles») y NO en la página. El síntoma
   > del consumidor es un panel que se abre a medias.

## Pasos (cada uno con su verificación)

1. **Inventariar el catálogo del plugin** → `src/palettes-uikit.json` (las propias) y `src/palettes.json` (el
   publicado: las 25 del kit + las propias).
   - Verifica: `deno task vendor:paletas` (regenera `src/palettes.json`) sin error y sin el aviso «no empiezan por
     el prefijo».
   - Cuenta: todas con `init`; una variante lleva además `variante` apuntando a su base y un color principal distinto del de ella.

2. **Publicar** → `deno task build` (que corre `vendor:paletas` y copia el archivo a `dist/cdn/palettes.json`).
   - Verifica: `curl https://cdn.jsdelivr.net/gh/<usuario>/<repo>@<sha>/dist/cdn/palettes.json` → las **25 del kit más las
     propias** de `src/palettes-uikit.json`, y todas las propias con `init`.

3. **Publicar en `main` y pinear el consumidor**: el SHA que se pinea es el de `main` con el catálogo dentro.
   - Verifica: `git ls-remote origin <repo>` → el SHA existe; el `curl` del paso 2 con ese SHA responde lo mismo.

4. **Repinear el consumidor** → el bloque `data-iswc-plugin` de la página del consumidor (`"paletas": ["*"]`).
   - Verifica: el `sha` del plugin es de 40 hex y el `curl` de ese SHA devuelve el catálogo con las propias.

5. **Comprobar en el navegador** (Playwright, servidor local del `docs/` del consumidor):
   - el selector lista **una opción por paleta publicada** (las variantes, agrupadas bajo su base);
   - al elegir una paleta nueva, `document.documentElement.dataset.palette` es esa paleta y
     `localStorage['iswc:app-cfg']` la guarda;
   - tras recargar, la paleta sigue elegida.
   - Verifica: los tres puntos, con el script de este runbook
     (`agents/scripts/verificar-paletas-consumidor.mjs`, que hace las tres comprobaciones y sale en JSON):

     ```
     deno run -A agents/scripts/verificar-paletas-consumidor.mjs --pin <sha40> --url http://127.0.0.1:<puerto>/index.html
     ```

      Sin `--url` solo comprueba el catálogo publicado (el `curl` del paso 2).

6. **Comprobar el panel «Ajustar» de punta a punta** (no basta con que el selector liste paletas):
   - el botón tiene **etiqueta visible**, **ícono** y **nombre accesible** (`aria-label`);
   - al abrirlo, el editor existe y **sus controles están definidos** (`customElements.get('iswc-angle-dial')` y
     `customElements.get('iswc-color-range')` son `true`), no etiquetas huérfanas;
   - mover un control **repinta** la variable (`--iswc-bg-page`, `--iswc-bg-elev`, `--iswc-title`) en los cuatro casos
     (claro/oscuro × panda);
   - el ajuste se guarda en `iswc:app-cfg` (clave `perfil-<paleta>`), **sobrevive a la recarga** y «Restablecer a la
     paleta» lo borra y devuelve el color de la paleta.
   - Verifica: el script `agents/scripts/verificar-paletas-consumidor.mjs` (mismo camino de carga que el CDN) o la
     e2e del propio kit (`agents/tests/e2e/palette-selector-ajustar.test.ts`, W-ADJ-01..10).

   > Si el consumidor todavía no está publicado, el `dist/cdn/` del plugin se sirve como **host alterno** en el
   > bloque `data-iswc-plugin` (`"host": "http://127.0.0.1:<puerto>/uikit/"`): es el MISMO camino de carga (manifiesto
   > → entrada → fragmentos) sin depender de la publicación. El `sha` se mantiene (es obligatorio en el esquema).

## Qué hacer si falla

| Síntoma | Causa | Arreglo |
|---|---|---|
| El selector sale vacío (y el aviso en la consola dice «debe empezar por …») | Una paleta propia no lleva el prefijo del plugin | Renombrar el `value` con el prefijo de `plugin.json` y regenerar (`vendor:paletas` avisa antes de publicar) |
| El selector sale vacío (sin aviso) | El `sha` pineado es anterior al catálogo | Repinear el consumidor al SHA que publica el archivo |
| El selector lista solo las 25 del kit | El plugin no se pidió (`"paletas": ["*"]` falta) o el loader es anterior al catálogo único | Declarar `"paletas": ["*"]` y subir el loader del kit |
| El botón «Ajustar» aparece pero el panel sale vacío (sin diales ni rangos) | El tag no arrastra su cierre: falta importar `./palette-adjust` y los controles del editor | Importar el editor en el archivo del selector y sus controles en el del editor; el aviso sale en el build, no en la página |
| La paleta elegida no sobrevive a la recarga | El kit cargado es anterior a la configuración única (`palette-registry`, `paletas-catalogo`) | Subir el pin del loader a un SHA del kit con el catálogo único |
| El `curl` del `palettes.json` devuelve 404 | El SHA no tiene `dist/cdn/` (el build no se publicó) | Publicar el `dist` (el sistema lo regenera al publicar) |

## Limpieza

Borrar los temporales de la comprobación (el servidor local y el `.tmp/`); nada de esto se versiona.

## Informe

```
RUNBOOK: paletas-del-plugin-en-el-consumidor
PLUGIN: <usuario>/<repo> @ <sha>
CATALOGO: <entradas> entradas (<n> con init)
SELECTOR: <n> opciones (<n> bases + <n> variantes agrupadas)
ELECCION: <paleta> · antes <x> · despues <y>
FICHERO: <repo-consumidor> · <ruta> · <sha>
```
