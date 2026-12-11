# 80 — Vista `estudio`

> Alcance: la vista propia de la LIB `iswc-medios`: qué se ve en ella, qué datos usa y qué no hace.
> Fuera: el comportamiento de cada componente de medios (tienen su propia ficha) y el catálogo de
> la galería (spec `20`).

## 1. Propósito (WHAT)

La LIB `iswc-medios` publica componentes de medios sueltos (figura, persona, QR, vídeo, grabador,
editor de imagen, visores de ficheros…). La vista `estudio` es la página donde se ven **juntos**:
una figura con su pie, una persona y un código QR, con la maquetación de la vista.

Es la vista de QA del plugin: si las tres piezas se ven bien a la vez, la LIB está bien. En la
galería se ven una por una (con su playground); aquí se ven en la misma pantalla.

## 2. Requisitos WHAT

- [W-VIEW-02] La vista se abre sola (`view/estudio/index.html`) y muestra su shell con los datos de
  ejemplo, sin pedir nada a nadie. En el playground se presenta en `demo/estudio/index.html` (lo mismo).
- [W-VIEW-03] El shell de la vista está registrado una sola vez (`VIEW_TAGS.estudio` en
  `src/js/kit-tags.ts`) y tiene su línea en el catálogo de la galería (`demo/manifest.json`).
- [W-VIEW-04] La página de la vista y su demo llevan las marcas de precarga: el build escribe ahí el
  import map, los modulepreload y el registrador del plugin.
- [W-ESTUDIO-01] El shell muestra tres piezas, en este orden: la figura (con su pie), la persona y
  el código QR.
- [W-ESTUDIO-02] El encabezado sale del atributo `titulo`; si no viene, es «Estudio de medios».
- [W-ESTUDIO-03] Los datos de muestra viven en el dominio sin DOM de la vista
  (`src/js/components/iswm/estudio/muestras.ts`): el shell solo pinta.
- [W-ESTUDIO-04] La vista no interactúa: no tiene botones ni campos propios. Es de lectura.
- [W-ESTUDIO-05] En claro y en oscuro se ve igual (los colores salen de los tokens `--iswc-*`) y con
  «reducir movimiento» nada anima.

## 3. Guía HOW WEAK

- [HW-ESTUDIO-01] El shell es un componente más de la vista (`src/js/components/iswm/estudio/`), con sus
  cuatro archivos y su demo en la galería.
- [HW-ESTUDIO-02] Los hijos que la vista pinta son piezas del kit (`iswc-card`, `iswc-tag`,
  `iswc-icon`) y de la LIB (`iswc-figure`, `iswc-person`, `iswc-qrcode`); el shell los pide al
  loader al conectar (`static deps`).

## 4. Contratos HOW STRONG

- [HS-ESTUDIO-01] La vista tiene esta forma: `view/estudio/` con `index.html` y `README.md` (nada más);
  sus componentes (el shell y su barril `all.ts`) y sus datos (los `utils/`) en
  `src/js/components/iswm/estudio/`; y su página en el playground, `demo/estudio/index.html`.
- [HS-ESTUDIO-02] Las dos páginas de la vista están en el build (`src/utils/build.ts`), con el
  shell y los tags que la vista pinta.
- [HS-ESTUDIO-03] El shell tiene los cuatro archivos (`iswm-estudio-medios.ts`, `.scss`, `.md`,
  `.json`) y su prop `titulo` con su schema Zod en `src/js/consts/schemas/componentes.schemas.ts`
  y su registro en `src/js/base/props-registro.ts`.

## 5. Casos borde y errores

- [W-ESTUDIO-06] Sin JavaScript, o con el loader sin red, la vista se ve vacía pero no rota: el
  shell no lanza errores ni deja la página a medias.
- [W-ESTUDIO-07] Un `titulo` vacío se repinta con el texto por defecto (la vista nunca queda sin
  encabezado).

## 6. Pruebas (WHAT / HOW WEAK)

- [W-VIEW-02] La vista tiene su `index.html` y su `README.md`, y sus componentes viven fuera de
  `view/` (`agents/tests/vistas/vistas-y-demo.test.ts`).
- [W-VIEW-03] El shell está en `VIEW_TAGS` y en el catálogo de la galería
  (`agents/tests/vistas/vistas-y-demo.test.ts`).
- [W-VIEW-04] Las dos páginas (`view/estudio/index.html` y `demo/estudio/index.html`) llevan las marcas
  de precarga (`agents/tests/vistas/vistas-y-demo.test.ts`).
- [W-COMP-08] El shell tiene sus cuatro archivos, su ficha con las seis secciones y su demo con
  playground en la galería (`agents/tests/vistas/vistas-y-demo.test.ts`).

## 7. Notas

- La vista se comprueba con pruebas de estructura (`agents/tests/vistas/vistas-y-demo.test.ts`) y con los
  guardianes del kit; esta LIB no tiene todavía e2e de navegador (`agents/scripts/gate/e2e/run.ts` corre
  sin casos: `agents/tests/e2e/` está vacío).
