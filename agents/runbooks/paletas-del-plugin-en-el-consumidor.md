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

Que las paletas propias de un plugin lleguen al selector de una página que consume el kit por CDN y declara `"paletas": ["*"]`, y que
la elección sobreviva a la recarga.

## Rutas

`<BAUL>` es la carpeta de trabajo del PC (la carpeta `VPS` del disco `D:`).

| PC | VPS |
| --- | --- |
| `<BAUL>/transversales/iswc-full/base/iswc-ui-kit` | `/root/work/transversales/iswc-full/base/iswc-ui-kit` |
| `<BAUL>/transversales/iswc-full/base/is-webcomponents` | `/root/work/transversales/iswc-full/base/is-webcomponents` |
| `<BAUL>/transversales/<repo del consumidor>` | `/root/work/transversales/<repo del consumidor>` |

Los pasos 1 a 3 y 5 a 6 se corren en la primera; el 4, en el consumidor. La segunda define el catálogo y el loader.

## Pasos

1. Ejecuta: `deno task vendor:paletas`: junta en `src/palettes.json` las 25 del kit y las propias de `src/palettes-uikit.json`
   - Verifica: código 0 y sin el aviso «no empiezan por el prefijo».
   - Si falla: renombra el `value` con el prefijo de `plugin.json` (`iswu-`) y repite.
2. Ejecuta: `deno task build`
   - Verifica: existe `dist/cdn/palettes.json` y todas las propias llevan `init`.
   - Si falla: a la que falte, dale su `init` en `src/palettes-uikit.json`.
3. Ejecuta: publica en main con el gate en verde y corre `deno run -A agents/scripts/verificar-paletas-consumidor.mjs --pin <sha40>`
   - Verifica: dice que el catálogo publicado trae las 25 del kit y las propias.
   - Si falla: un 404 es que ese SHA no tiene `dist/`: espera a que el sistema lo regenere y usa el SHA nuevo.
4. Ejecuta: en el consumidor, pon ese SHA en el bloque `data-iswc-plugin`, con `"paletas": ["*"]`
   - Verifica: el SHA tiene 40 caracteres y es el del paso 3.
   - Si falla: PARA si el consumidor tiene cambios de otro.
5. Ejecuta: sirve el consumidor en local y corre `deno run -A agents/scripts/verificar-paletas-consumidor.mjs --pin <sha40> --url http://127.0.0.1:<puerto>/index.html`
   - Verifica: el selector lista una opción por paleta, la elegida se aplica y sigue tras recargar.
   - Si falla: mira «Síntomas conocidos».
6. Ejecuta: `E2E_FILES=e2e/palette-selector-ajustar deno task test:e2e`
   - Verifica: verde: «Ajustar» abre con sus controles, repinta, guarda y se restablece.
   - Si falla: si el panel sale vacío, el archivo del tag no importa sus controles (regla 4).

## Las reglas (lo que no se rompe)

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

## Síntomas conocidos

| Síntoma | Causa | Arreglo |
|---|---|---|
| El selector sale vacío (y el aviso en la consola dice «debe empezar por …») | Una paleta propia no lleva el prefijo del plugin | Renombrar el `value` con el prefijo de `plugin.json` y regenerar (`vendor:paletas` avisa antes de publicar) |
| El selector sale vacío (sin aviso) | El `sha` pineado es anterior al catálogo | Repinear el consumidor al SHA que publica el archivo |
| El selector lista solo las 25 del kit | El plugin no se pidió (`"paletas": ["*"]` falta) o el loader es anterior al catálogo único | Declarar `"paletas": ["*"]` y subir el loader del kit |
| El botón «Ajustar» aparece pero el panel sale vacío (sin diales ni rangos) | El tag no arrastra su cierre: falta importar `./palette-adjust` y los controles del editor | Importar el editor en el archivo del selector y sus controles en el del editor; el aviso sale en el build, no en la página |
| La paleta elegida no sobrevive a la recarga | El kit cargado es anterior a la configuración única (`palette-registry`, `paletas-catalogo`) | Subir el pin del loader a un SHA del kit con el catálogo único |
| El `curl` del `palettes.json` devuelve 404 | El SHA no tiene `dist/cdn/` (el build no se publicó) | Publicar el `dist` (el sistema lo regenera al publicar) |

## Informe

```
RUNBOOK: paletas-del-plugin-en-el-consumidor
NODO: <PC|VPS>
PASOS: <n ok>/6
RESULTADO: <OK|FALLO>
DETALLE: <plugin y SHA> · <paletas> con <n> init · <opciones del selector> · <elección antes y después>
```
