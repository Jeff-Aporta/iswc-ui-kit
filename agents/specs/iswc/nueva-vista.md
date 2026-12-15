---
name: nueva-vista
description: Crear una vista view/<v>/ en una app ISWC (página aislada en view/, componentes en src/js/components/, playground en view/demo/). Úsala cuando nace un dominio nuevo de la app.
---

# Nueva vista `view/<v>/`

Referencia viva: `view/hola/`. Cada vista es un mini-proyecto autocontenido.

```
view/<v>/
├── index.html        ← la vista sola (QA aislado): mismo pin, carga KIT_TAGS + VIEW_TAGS.<v>
└── README.md         ← alcance (dentro/fuera), shell, contrato, qué no hacer

src/js/components/<prefijo>/<dominio>/
├── <tag>.ts/.scss/.md/.json   ← los componentes de la vista (shell + piezas)
├── all.ts                     ← barril (hijos antes que el shell)
└── <utils>.ts                 ← dominio sin DOM: stores, modelos, cálculos

view/demo/<v>/index.html    ← la vista en el playground (la página aislada con datos de muestra)
```

> En `view/` SOLO hay vistas: ningún componente (ni `.ts`/`.scss`), ni `components/`, ni `utils/` de lógica.

## Pasos

1. Spec: `agents/specs/foundation/NN-<v>.md` con su WHAT (7 secciones, `especificar-what.md`).
2. Copia `view/hola/` como esqueleto y renombra.
3. **Un shell** `<iswu-<v>>`: arma la vista con sus sub-piezas, escucha sus eventos (una vez) y
   les reasigna `props`. Los hijos nunca hablan con el store.
4. Registro: `VIEW_TAGS.<v> = [hijos…, shell]` en `src/js/kit-tags.ts`, y el shell en `SHELLS` de
   `<iswu-app>`.
5. Galería: cada componente de la vista en `view/demo/manifest.json`; la vista se presenta en el playground (`view/demo/<v>/index.html`).
6. Lo que usen dos vistas sube a `src/js/` (componentes a `src/js/components/<prefijo>/<dominio>/`, lógica a
   `src/js/core` o `src/js/dominio`).
7. Pruebas: `agents/tests/vistas/` (utils) y `tests/e2e/` (UI); `deno task test:all` en verde.

Siguiente: [`nuevo-componente.md`](nuevo-componente.md).
