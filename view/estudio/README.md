# view/estudio — la vista de medios

Vista autocontenida de la LIB: la página que junta los componentes de medios del plugin para
verlos **trabajando juntos** (en la galería se ven uno por uno; aquí se ven en la misma pantalla).

```
view/estudio/
├── index.html          ← la vista sola (QA aislado), mismo kit y pin que la demo de la raíz
├── README.md           ← alcance y contrato (este archivo)
├── demo/index.html     ← cada pieza del shell, aislada, con los datos de muestra
├── components/         ← <tag>.ts + .scss + .md + .json, y all.ts (barril de la vista)
└── utils/              ← dominio sin DOM (muestras.ts): importable y probable sin navegador
```

| Dentro | Fuera |
| --- | --- |
| La página del estudio: cabecera con las etiquetas y la rejilla de tarjetas (figura, persona, QR) | La galería de la LIB (`view/demo/`): esa es la que muestra cada componente con su playground |
| Los datos de muestra (`utils/muestras.ts`) | La navegación entre vistas: la LIB no tiene shell de aplicación |

- **Shell**: `<iswm-estudio-medios>`; es el único tag de la vista.
- **Registro**: `VIEW_TAGS.estudio` en `src/js/kit-tags.ts` (el registro único de tags).
- **Galería**: su línea en `view/demo/manifest.json` (el guardián de demos falla si falta).
- **Pruebas**: en `agents/tests/vistas/` (el shell y sus datos, sin navegador).
- Una vista no importa componentes de otra; lo compartido sube a `src/js/components/iswm/`.

## Contrato

- La vista se abre sola en `view/estudio/index.html` (y su demo en `view/estudio/demo/index.html`).
- El shell no tiene `props` ni atributos: pinta siempre lo mismo, con los datos de muestra.
- Todo lo que la vista pinta son componentes (del kit `iswc-*` o del plugin `iswm-*`): nada de
  HTML suelto con estructura.

## Qué NO hacer

- **No** metas aquí lógica que use más de una vista: eso sube a `src/js/components/iswm/`.
- **No** cambies el pin a mano: lo fija `deno task pin`.
- **No** edites `src/vendor/`: es el kit, vendorizado al pin.
