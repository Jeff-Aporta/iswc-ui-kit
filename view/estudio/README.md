# view/estudio — la vista de medios

Vista autocontenida de la LIB: la página que junta los componentes de medios del plugin para
verlos **trabajando juntos** (en la galería se ven uno por uno; aquí se ven en la misma pantalla).

```
view/estudio/
├── index.html          ← la vista sola (QA aislado), mismo kit y pin que la demo
└── README.md           ← alcance y contrato (este archivo)

src/js/components/iswm/estudio/   ← los componentes de la vista (ya no en `view/`)
├── iswm-estudio-medios.ts + .scss + .md + .json   ← el shell de la vista
├── all.ts                        ← barril de la vista
└── muestras.ts                   ← dominio sin DOM (los datos de muestra)

view/demo/estudio/index.html           ← la vista en el playground (la página aislada del autor)
```

| Dentro | Fuera |
| --- | --- |
| La página del estudio: cabecera con las etiquetas y la rejilla de tarjetas (figura, persona, QR) | El playground de la LIB (`view/demo/`): ese es el que muestra cada componente con su playground |

- **Shell**: `<iswm-estudio-medios>`; es el único tag de la vista.
- **Registro**: `VIEW_TAGS.estudio` en `src/js/kit-tags.ts` (el registro único de tags) y su ruta
  publicada en `RUTAS` (`js/components/iswm/estudio/iswm-estudio-medios`).
- **Catálogo**: su línea en `view/demo/manifest.json` (el guardián de demos falla si falta).
- **Pruebas**: en `agents/tests/vistas/` (la regla de vistas y demo, sin navegador).
- Una vista no importa componentes de otra; lo compartido sube a `src/js/components/iswm/`.

## Contrato

- La vista se abre sola en `view/estudio/index.html` y se presenta en el playground en
  `view/demo/estudio/index.html`.
- El shell no tiene `props` ni atributos: pinta siempre lo mismo, con los datos de muestra.
- Todo lo que la vista pinta son componentes (del kit `iswc-*` o del plugin `iswm-*`): nada de
  HTML suelto con estructura.

## Qué NO hacer

- **No** definas componentes dentro de `view/`: en `view/` solo hay vistas (páginas).
- **No** metas aquí lógica que use más de una vista: eso sube a `src/js/components/iswm/`.
- **No** cambies el pin a mano: lo fija `deno task pin`.
- **No** copies el kit a una carpeta `vendor/`: se consume por CDN con pin (alias `@iswc/*` de `deno.json`).
