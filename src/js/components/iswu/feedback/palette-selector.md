---
tag: iswc-palette-selector
tags:
  - iswc-palette-selector
category: feedback
status: public
source: ./palette-selector.ts
style: ./palette-selector.scss
preview: ./palette-selector.json
---
# `<iswc-palette-selector>`

## Propósito

Selector de paletas más el modificador **Panda**. **No trae paletas propias**:
lista solo las que registran los plugins declarados en la página
(`iswcLoader.cargarPlugin` / `cargarDeclarativos`, cada uno con el
`palettes.json` que publica junto a su `plugin.json`). Las 25 del kit las publica este
mismo plugin (`iswc-ui-kit`) y la página elige cuáles registra. Cada opción muestra la identidad de su paleta en el
tema activo —fondo, papel, main, contraste y texto—, su nombre y su
origen/ánimo; las opciones van agrupadas por familia de tono (rojos, naranjas
y amarillos, verdes, azules y cianes, violetas y rosas, neutros) y se filtran
con un buscador. El interruptor Panda invierte solo el fondo de la página
(`--iswc-bg-page`): papeles, componentes y textos siguen el tema.

`scope="root"` escribe `data-palette` / `data-panda` en `<html>`;
`scope="closest"` en el primer ancestro que ya tenga `data-palette`. Con el
target en `<html>` la elección persiste en la config de la app
(`localStorage["iswc:app-cfg"]` → `palette` y `panda`). Admite un catálogo
propio en `palettes`; si una paleta trae `css`, inyecta esa hoja bajo demanda.
Dos selectores con el mismo target quedan sincronizados.

Este módulo registra `<iswc-palette-selector>`.

## Cuándo usarlo

Dejar que el usuario elija la paleta (y Panda) de la app o de un contenedor.

## Cuándo no usarlo

No usar como decoración ni para elegir colores sueltos (usa `iswc-color-picker`).

## Importación

```js
import './palette-selector.js';
```

## Ejemplo mínimo

La página declara el plugin con sus paletas (forma declarativa del loader,
`src/cdn/loader.md` § «Paletas en la entrada» del kit) y el selector lista esas:

```html
<html data-theme="dark" data-palette="turquesa">
  …
  <iswc-palette-selector></iswc-palette-selector>
  <script type="application/json" data-iswc-plugin>
    [
      {
        "usuario": "Jeff-Aporta",
        "repo": "iswc-ui-kit",
        "sha": "<commit de 40 hex>",
        "tags": ["iswc-palette-selector"],
        "paletas": ["turquesa", "delfin", "cardenal"]
      }
    ]
  </script>
  <script type="module" src="https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha>/dist/cdn/core/loader.min.mjs"></script>
</html>
```

Sin plugins con paletas el menú queda vacío y el trigger inactivo hasta que
llegue la primera.

## Paletas del kit (las publica este plugin)

`iswc-ui-kit` publica las 25 paletas del kit en `dist/cdn/palettes.json` (con su hash en `plugin.json → hashes`; el
`plugin.json` ya no lista paletas). Su fuente es `src/palettes.json`, un array con copia exacta de `src/styles/palettes.json`
del kit, en el orden del kit; lo genera `deno task vendor:paletas` y no se edita a mano. El registro acepta republicarlas
porque traen las mismas semillas.

Las paletas se piden en la entrada declarativa del plugin con `paletas`:

| `paletas` | Efecto |
| --- | --- |
| omitido o `[]` | ninguna; ni se baja `palettes.json` |
| `["*"]` | todas las del plugin (modo dev, para revisarlas) |
| `["a", "b"]` | solo esas; un nombre inexistente falla con `no publica la paleta X` |

`null` no es un valor válido. Contra colisiones, el `value` de una paleta de un plugin empieza por su prefijo
(`crm-peligro`); la excepción son las 25 del kit, que se republican sin prefijo (`delfin`…) con sus mismas semillas.

| `value` | Nombre | Familia | Origen | Ánimo |
| --- | --- | --- | --- | --- |
| `delfin` | Delfín | Azules y cianes | dodgerblue | Azul franco y confiable; la paleta por defecto del kit. |
| `cardenal` | Cardenal | Rojos | rojo de marca #e03131 | Rojo de marca sobre superficies neutras, sobrio y directo. |
| `iguana` | Iguana | Verdes | yellowgreen | Verde lima de campo, superficies muy tintadas. |
| `rubi` | Rubí | Rojos | red rgb(200,0,0) | Rojo intenso y apasionado. |
| `esmeralda` | Esmeralda | Verdes | green rgb(0,200,0) | Verde vivo, fresco y natural. |
| `zafiro` | Zafiro | Azules y cianes | blue rgb(0,0,200) | Azul profundo y elegante. |
| `citrino` | Citrino | Naranjas y amarillos | yellow rgb(200,200,0) | Amarillo solar y optimista. |
| `orquidea` | Orquídea | Violetas y rosas | magenta rgb(200,0,200) | Magenta floral, creativo y audaz. |
| `turquesa` | Turquesa | Azules y cianes | cyan rgb(0,200,200) | Cian tropical y limpio; la de Avatar. |
| `marte` | Marte | Naranjas y amarillos | tomato rgb(219,48,0) | Rojo anaranjado, enérgico como el planeta rojo. |
| `granate` | Granate | Rojos | crimson rgb(200,40,80) | Carmesí profundo, serio y cálido. |
| `neptuno` | Neptuno | Azules y cianes | skyGreen rgb(15,146,216) | Azul cielo marino, sereno. |
| `peridoto` | Peridoto | Verdes | lemonGreen rgb(132,233,16) | Verde limón eléctrico y juvenil. |
| `jade` | Jade | Verdes | militaryGreen rgb(26,128,0) | Verde bosque, firme y tranquilo. |
| `aguamarina` | Aguamarina | Azules y cianes | aquaBlue rgb(30,168,202) | Azul agua cristalina. |
| `amatista` | Amatista | Violetas y rosas | purple rgb(128,0,128) | Púrpura profundo y místico. |
| `menta` | Menta | Verdes | springGreen rgb(19,200,132) | Verde menta, fresco y amable. |
| `luna` | Luna | Neutros | gray rgb(128,128,128) | Gris lunar, neutro y silencioso. |
| `jupiter` | Júpiter | Naranjas y amarillos | orange rgb(200,128,0) | Naranja terroso como las bandas de Júpiter. |
| `flamenco` | Flamenco | Violetas y rosas | pink rgb(255,128,200) | Rosa vibrante y festivo. |
| `lapislazuli` | Lapislázuli | Azules y cianes | navy rgb(0,52,163) | Azul marino noble. |
| `cobre` | Cobre | Naranjas y amarillos | brown rgb(143,52,0) | Marrón cobrizo, artesanal. |
| `tanzanita` | Tanzanita | Violetas y rosas | violet rgb(128,43,200) | Violeta azulado, sofisticado. |
| `olivino` | Olivino | Verdes | olive rgb(128,150,0) | Verde oliva, mediterráneo y sereno. |
| `ambar` | Ámbar | Naranjas y amarillos | amber rgb(255,191,0) | Ámbar dorado y cálido. |

Default del CSS: `delfin` (en `:root` de `palettes.min.css`). Cada paleta declara solo semillas (`h/s/b`
del main, tono del contraste, `tint`, `fontTint`); el CSS deriva todo lo demás.

## Extensión por plugins

Las paletas de otras apps llegan por el sistema de plugins y el selector las
lista solo, sin configurar nada:

- **Alta.** `iswcLoader.cargarPlugin({ usuario, repo, sha, paletas: ["*"] })`
  baja el `palettes.json` del plugin (un solo archivo junto a `plugin.json`) y las
  pasa a `registrarPaletas(origen, lista)` (`styles/palette-registry`). También
  se puede llamar a `registrarPaletas` directo. El selector escucha las altas
  (`escucharPaletas`) y se redibuja; si `<html>` ya apuntaba a una de ellas, la
  sigue. Con `palettes` propio hace falta `con-plugins` para sumarlas.
- **Variantes y perfil.** Una paleta con `variante: "<base>"` se muestra justo debajo de su base (con `↳`). Al elegir una paleta
  se aplica su `init` (Panda y perfil de entidades). El botón **Ajustar** (con etiqueta visible e ícono, y nombre accesible
  «Ajustar el perfil de la paleta») abre `<iswc-palette-adjust>`: pestañas Fondo / Tarjetas /
  Títulos con dial de tono, dial de ángulo, brillo (y saturación) y el trío del color final; vista previa en vivo, guardado por
  paleta (`iswc:app-cfg`) y «Restablecer a la paleta». El editor viaja con el selector (lo importa) y trae sus controles
  (`<iswc-angle-dial>`, `<iswc-color-range>`): quien carga el selector por CDN con un solo tag los recibe sin pedirlos aparte.
  Ver [palette-adjust.md](palette-adjust.md).
- **Paletas de este plugin.** `src/palettes-uikit.json` aporta las paletas propias (`iswu-*`, cada una con su `init`), sobrias y separadas de
  todo el catálogo (ΔE2000 de 12 o más en el color principal; una variante también); `vendor:paletas` las publica junto a las 25 del kit en `dist/cdn/palettes.json`. Una página las pide con
  `"paletas": ["*"]` o por nombre. El `value` de cada una empieza por el **prefijo del plugin** (`iswu-`, el que declara
  `plugin.json`): el loader rechaza el archivo entero si alguna no lo cumple. `agents/tests/estructura/paletas-uikit.test.ts`
  vigila su unicidad, el contraste AA, las variantes y ese prefijo.
- **Configuración única.** El catálogo (kit + plugins), la paleta por defecto y la elección
  guardada viven en un solo singleton (`styles/palette-registry`, estado en `globalThis`),
  compartido por todos los bundles. La elección de una paleta de plugin que aún no se registró
  no se borra: se restaura al registrarse. Ficha: `paletas-cfg.md` del núcleo.
- **Grupo** (`family`). Cada paleta va en el grupo de su `family`. Si es una
  familia del kit (`rojos`, `verdes`, `azules`…) se mezcla con esas y toma su
  etiqueta; cualquier otro texto abre un grupo propio con ese texto de título
  (p. ej. `"Fratelli Motos"`). Sin `family` en el JSON, el loader pone el
  `titulo` del `plugin.json` (o su `app`), así que las paletas de un plugin
  salen juntas. Orden: primero las familias del kit; después los grupos nuevos
  en orden de alta.
- **Etiquetas.** `label` es el nombre de la opción (sin él, `value`); `origin`
  y `mood` forman la línea de abajo y entran en el buscador junto con el grupo.
- **Vista previa.** Se deriva de las semillas (`h`, `s`, `b`, `contrastH/S/L`,
  `tint`, `fontTint`) con las mismas recetas que `palettes.min.css`: fondo de
  página, papel, main, contraste y texto. Con Panda la franja de página sale
  invertida y las de papel y texto siguen el tema, como en la página real. Una
  paleta sin semillas puede traer `accent` (un color) para el chip.
- **Estilo.** Cada grupo lleva `data-family` y los parts `group`,
  `group-title`, `option` y `swatches`, para marcar los grupos de un plugin
  desde fuera (`iswc-palette-selector::part(group-title)`).

```json
// palettes/fratelli-noche.json (dentro del plugin)
{ "value": "fratelli-noche", "label": "Fratelli noche", "family": "Fratelli Motos",
  "origin": "verde de marca #2e9e3e", "mood": "Superficies verde petróleo.",
  "h": 127, "s": "55%", "b": "40%", "tint": 0.35 }
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `palettes` | string JSON | Catálogo propio: `[{ value, label, h, s, b, family?, origin?, mood?, contrastH?, contrastS?, contrastL?, tint?, fontTint?, accent?, css? }]`. Sin él: solo las que registraron los plugins (no hay lista quemada). `accent` (hex) solo si no hay `h/s/b`. |
| `value` | string | Paleta activa; se refleja en `data-palette` del target. |
| `panda` | booleano | Modificador Panda; se refleja en `data-panda` del target. |
| `hide-panda` | booleano | Oculta el interruptor Panda. |
| `con-plugins` | booleano | Suma a `palettes` propias las paletas que registraron plugins (`iswcLoader.cargarPlugin`). Sin `palettes` siempre se suman; la lista se redibuja sola al llegar nuevas. |
| `scope` | `root` \| `closest` | Dónde escribe (default `root`). |
| `aria-label` | string | Etiqueta del trigger (default «Paleta X — elegir paleta»). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `palettes` | lectura/escritura | Getter devuelve copia; setter escribe el atributo JSON. |
| `value` | lectura/escritura | Activa la paleta y notifica. |
| `panda` | lectura/escritura | Activa/desactiva Panda. |

### Slots

| Slot | Uso |
| --- | --- |
| `trigger` | Sustituye el botón interno; el componente sigue abriendo el panel y emitiendo eventos. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-palette-change` | `{ value: string; palette: Palette; container: HTMLElement }` | no |
| `iswc-panda-change` | `{ panda: boolean; container: HTMLElement }` | no |

<!-- /eventos -->

### Métodos

| Método | Uso |
| --- | --- |
| `open()` | Abre el panel (enfoca el buscador). |
| `close()` | Cierra el panel. |
| `toggle()` | Alterna el panel. |

### CSS parts

| Part | Uso |
| --- | --- |
| `trigger` | Botón interno (muestra main + contraste y el nombre). |
| `label` | Nombre de la paleta activa en el trigger. |
| `panel` | Superficie flotante. |
| `search` | Buscador. |
| `panda` | Interruptor Panda (`role="switch"`). |
| `menu` | Lista (`role="listbox"`). |
| `group` | Grupo por familia (lleva `data-family`). |
| `group-title` | Título del grupo. |
| `option` | Opción de paleta. |
| `swatches` | Las cinco muestras de la opción. |

### Custom states

No expone.

### CSS custom properties

Lee los tokens del tema: `--iswc-bg-elev`, `--iswc-border`, `--iswc-border-soft`,
`--iswc-text`, `--iswc-text-soft`, `--iswc-text-dim`, `--iswc-control-*`,
`--iswc-brand-soft`, `--iswc-color-brand`, `--iswc-on-brand`, `--iswc-focus`,
`--iswc-shadow`, `--iswc-radius`. Las muestras se derivan de las semillas de
cada paleta (`--sw-*`, internas) con las mismas recetas que `palette-build.ts`.

## Estilo y escala

Todas las medidas del componente van en `em` (radios, paddings, gaps,
muestras, íconos, interruptor); solo los hairlines usan `1px`. Un
`font-size` en el host o en un ancestro escala el selector completo:

```html
<iswc-palette-selector style="font-size: 0.875em"></iswc-palette-selector>
```

## Comportamiento

- Paleta inicial: la guardada en `iswc:app-cfg` (solo target `<html>`), si no
  el `data-palette` del target, si no `value`, si no la primera del catálogo.
- Panda inicial: el guardado, si no el atributo `panda` o el `data-panda` del target.
- Las muestras usan los juegos que realmente pinta el target: papel y texto
  los del tema; el fondo de página, el del tema + Panda (con Panda, el contrario).
- Foco del buscador (regla única del kit, `src/js/base/foco-buscador.ts`): al abrir, el buscador toma el foco SOLO con
  puntero fino (`matchMedia('(pointer: fine)')`) o si el panel se abrió con el teclado (Enter, Espacio o flecha sobre el
  trigger). En táctil el foco queda en la opción activa de la lista (las flechas siguen navegando) y el teclado del celular
  solo sale si la persona toca el buscador. La misma regla (`debeEnfocarBuscador`) la usan todos los paneles del kit con
  buscador y foco al abrir (`<iswc-command-palette>`).
- Teclado con el panel abierto: ↓ pasa a la lista, ↑/↓ navegan, Enter/Espacio eligen, Escape cierra. Enter en el buscador
  elige la primera coincidencia.
- Teclado con el panel CERRADO (como un `<select>` nativo): con el trigger enfocado, ↓/↑ eligen la paleta siguiente/anterior
  del orden visible de la lista, la aplican y emiten `iswc-palette-change` sin abrir el panel; en los extremos no dan la
  vuelta; Home/End van a la primera/última. La elección se anuncia en una región `aria-live="polite"` (`part="live"`).
- Una paleta ajena al catálogo en el target no se pisa.

## Dependencias y componentes relacionados

- [`../../core/iswc-element.ts`](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/src/core/iswc-element.ts)
- [`../../core/position.ts`](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/src/core/position.ts)
- [`../../core/app-init.ts`](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/src/core/app-init.ts)
- [`../../styles/palette-build.ts`](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/src/styles/palette-build.ts)
- [`../media/icon.ts`](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/src/components/media/icon.ts)
- `<iswc-theme-toggle>` (tema claro/oscuro).

Tags del módulo: `<iswc-palette-selector>`.

## Accesibilidad

Trigger con `aria-haspopup="listbox"` y `aria-expanded`; lista
`role="listbox"` con grupos `role="group"` etiquetados por su familia y
opciones `role="option"` con `aria-selected`. El interruptor Panda es
`role="switch"` con `aria-checked`. Las muestras son `aria-hidden`; el nombre,
origen y ánimo van en texto. Todas las paletas cumplen AA de texto en
claro/oscuro/Panda (contrato `palettes-contrast`).

## Ejemplo avanzado

```html
<div data-theme="light" data-palette="acme">
  <iswc-palette-selector scope="closest" hide-panda
    palettes='[{"value":"acme","label":"Acme","h":262,"s":"70%","b":"52%","origin":"marca propia","css":"/css/acme.css"}]'>
  </iswc-palette-selector>
</div>
```

## Errores comunes

- Usar tag sin importar módulo primero.
- Esperar paletas sin declararlas: el selector no trae ninguna; cada plugin las
  lista en su entrada (`"paletas": [...]`).
- Poner `data-panda` en un nodo sin `data-theme`: Panda va junto al tema.
- Escribir colores fijos por paleta: una paleta = semillas en `palettes.json`.
- Usar px/rem en estilos del selector: todo en `em`.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"`.
- Paletas nuevas del kit: editar `src/styles/palettes.json` y correr `scripts/gen-palettes.mjs`.
- Paletas de una app: publicarlas como plugin (`plugin.json → paletas`) con su `family`; no tocar el selector.

## Fuentes

- [JavaScript](./palette-selector.ts)
- [CSS](./palette-selector.scss)
- [Paletas](../../../../palettes.json)
- [Índice de categoría](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/componentes.md)
- [Preview](./palette-selector.json)
