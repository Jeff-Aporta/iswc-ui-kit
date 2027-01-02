---
tag: iswc-tree
tags:
  - iswc-tree
  - iswc-tree-item
category: navigation
status: public
source: ./tree.ts
style: ./tree.scss
preview: ./tree.json
---
# `<iswc-tree>` / `<iswc-tree-item>`

## Propósito

Árbol jerárquico accesible: expansión, selección, navegación por teclado
(↑/↓/←/→/Home/End/Enter/Space), iconos por slot y selección
single | leaf | multiple | none.

La guía de la jerarquía (la línea de los niveles) y el texto llevan la marca de la paleta:
el árbol cambia con ella, como cualquier otra superficie de la página.

Este módulo registra `<iswc-tree>`, `<iswc-tree-item>`.

## Cuándo usarlo

Orientación, movimiento entre vistas y navegación jerárquica o secuencial.

## Cuándo no usarlo

No separar children multi-tag ni romper teclado/ARIA.

## Importación

```js
import './tree.js';
```

## Ejemplo mínimo

```html
<iswc-tree selection="single" expanded>
<iswc-tree-item>
<iswc-icon slot="icon" icon="mdi:folder"></iswc-icon>
Documentos
<iswc-tree-item>facturas-2024.pdf</iswc-tree-item>
</iswc-tree-item>
</iswc-tree>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `selection` | string/según contrato | Fuente define default/restricción. |
| `expanded` | boolean | Fuente define default/restricción. |
| `reorderable` | boolean | El orden se rearrange (arrastre y teclado). |
| `store-key` | string | Clave del guardado del orden en la base de datos del navegador. Vacío = no guarda. |
| `allow-nesting` | boolean | El arrastre puede anidar un item dentro de otro. |
| `selected` | boolean | Fuente define default/restricción. |
| `disabled` | boolean | Fuente define default/restricción. |
| `has-children` | boolean | Fuente define default/restricción. |
| `lazy` | boolean | Fuente define default/restricción. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `selection` | lectura/escritura | Declarada por clase. |
| `reorderable` | lectura/escritura | Refleja el atributo `reorderable`. |
| `storeKey` | lectura/escritura | Refleja el atributo `store-key`. |
| `allowNesting` | lectura/escritura | Refleja el atributo `allow-nesting`. |
| `order` | solo lectura | Las rutas de los items con `id`, en el orden en que se ven. |
| `restauracion` | solo lectura | Promesa: resuelve cuando el orden guardado ya está aplicado (o cuando no había nada guardado). |

### Slots

| Slot | Uso |
| --- | --- |
| `default` | Contenido proyectado. |
| `expand-icon` | Contenido proyectado. |
| `checkbox` | Contenido proyectado. |
| `icon` | Contenido proyectado. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-tree-toggle` | `{ item: HTMLElement; expanded: boolean }` | no |
| `iswc-tree-select` | `{ item: HTMLElement; selected: boolean; selectedItems: HTMLElement[] }` | no |
| `iswc-tree-reorder` | `{ item: HTMLElement; parent: HTMLElement \| null; order: string[] }` | no |
| `iswc-tree-saved` | `{ key: string; order: string[] }` | no |
| `iswc-tree-restored` | `{ key: string; order: string[] }` | no |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-tree-toggle` | Evento personalizado del componente (tree toggle). |
| `iswc-tree-select` | Evento personalizado del componente (tree select). |
| `iswc-tree-expand` | Evento personalizado del componente (tree expand). |
| `iswc-tree-reorder` | El orden del árbol cambió (arrastre o teclado). |
| `iswc-tree-saved` | El orden quedó guardado en la base de datos del navegador. |
| `iswc-tree-restored` | El orden guardado se aplicó al árbol. |


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-tree');
el.addEventListener('iswc-tree-toggle', (e) => {
  console.log('iswc-tree-toggle', e.detail);
});
```

</details>

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `focus()` | Método público declarado. |
| `ordenGuardado()` | El orden guardado en la base de datos del navegador (`null` si no hay). |
| `borrarOrdenGuardado()` | Borra el orden guardado de este árbol. |

Propiedades públicas aparecen en tabla anterior; APIs heredadas se verifican en dependencia base.

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | Personalizable con `::part(base)`. |
| `items` | Personalizable con `::part(items)`. |
| `live` | Región de anuncios para el lector de pantalla (`::part(live)`). |
| `item` | Personalizable con `::part(item)`. |
| `expand-toggle` | Personalizable con `::part(expand-toggle)`. |
| `checkbox` | Personalizable con `::part(checkbox)`. |
| `icon` | Personalizable con `::part(icon)`. |
| `item-content` | Personalizable con `::part(item-content)`. |
| `item-children` | Personalizable con `::part(item-children)`. |

### Custom states

| Estado | Uso |
| --- | --- |
| `reorderable` | El árbol se puede reordenar (`:state(reorderable)`). |

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--indent` | Token leído o definido por componente. |
| `--row-pad-y` | Token leído o definido por componente. |
| `--row-pad-x` | Token leído o definido por componente. |
| `--row-hover` | Token leído o definido por componente. |
| `--iswc-brand` | Token leído o definido por componente. |
| `--row-selected-bg` | Token leído o definido por componente. |
| `--row-selected-fg` | Token leído o definido por componente. |
| `--iswc-text` | Token leído o definido por componente. |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

### El orden (arrastre, teclado y guardado)

Con `reorderable` el orden de los items se rearrange:

- **Arrastre**: se arrastra el item y se suelta antes, después o dentro de otro (dentro solo con `allow-nesting`).
- **Teclado**: `Alt` + `↑`/`↓` mueve el item entre sus hermanos, `Alt` + `→` lo anida en el hermano anterior y `Alt` + `←` lo saca del grupo.
- **Guardado**: con `store-key` el orden se guarda en la base de datos del navegador (motor de DER: IndexedDB, con `localStorage` como respaldo) y se restaura al conectar. Los items se identifican por su `id` (o `data-key`): sin identificador estable no se guardan.

El árbol avisa de cada movimiento (`iswc-tree-reorder`), de cada guardado (`iswc-tree-saved`) y de cada restauración (`iswc-tree-restored`). La promesa `restauracion` resuelve cuando el orden guardado ya está aplicado.

Documentación de cabecera preservada desde fuente:

> <iswc-tree> + <iswc-tree-item> — Web Components (vanilla, zero dependencies).
> Árbol jerárquico con expansión, selección, checkboxes, navegación por teclado
> (Arrow, Home, End, Enter, Space) e iconos por slot.
>   <iswc-tree selection="leaf">
>     <iswc-tree-item expanded>
>       <iswc-icon slot="icon" icon="mdi:folder"></iswc-icon>
>       Documentos
>       <iswc-tree-item> … </iswc-tree-item>
>       <iswc-tree-item> … </iswc-tree-item>
>     </iswc-tree-item>
>   </iswc-tree>
> Atributos <iswc-tree>
>   selection  none | single | leaf | multiple (default 'single')
>   expanded   boolean — todos los nodos empiezan expandidos.
>   reorderable boolean — el orden se rearrange con arrastre (y con teclado).
>   store-key  string  — clave del guardado del orden (base de datos del navegador: DER).
>   allow-nesting boolean — el arrastre puede meter un item dentro de otro.
> Atributos <iswc-tree-item>
>   expanded         boolean
>   selected         boolean
>   disabled         boolean
>   has-children     boolean (si lo declaras, se ignoran los hijos declarados)
>   lazy             boolean — carga hijos bajo demanda.
>   id               string  — identificador estable: sin `id` el item no se guarda.
> Slots
>   <iswc-tree-item>
>     (default)   label.
>     icon        icono a la izquierda.
>     expand-icon override del caret.
>     checkbox    override del checkbox.
> Eventos
>   iswc-tree-select    detail: { item, selected, selectedItems }
>   iswc-tree-expand    detail: { item, expanded }
>   iswc-tree-toggle    detail: { item, expanded }
>   iswc-tree-reorder   detail: { item, parent, order }
>   iswc-tree-saved     detail: { key, order }
>   iswc-tree-restored  detail: { key, order }
> CSS Parts
>   iswc-tree: ::part(base) ::part(items) ::part(live)
>   iswc-tree-item: ::part(item) ::part(item-content) ::part(item-children) ::part(checkbox) ::part(expand-toggle)

## Dependencias y componentes relacionados


Tags del módulo: `<iswc-tree>`, `<iswc-tree-item>`.

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-hidden`, `aria-expanded`.

- El árbol es un `role="tree"` con items `role="treeitem"` (`aria-level`, `aria-posinset`, `aria-setsize`).
- El reordenado tiene su atajo de teclado (`Alt` + flechas) y el item movido queda enfocado.
- Cada movimiento se anuncia en una región `role="status"` (`::part(live)`), para el lector de pantalla.
- El estado `reorderable` (`:state(reorderable)`) marca el árbol reordenable.

- La casilla decorativa (`aria-hidden`) queda con `tabindex="-1"`: el `iswc-checkbox` se sincroniza solo y vuelve a dejar `tabindex="0"`.

Con `selection="multiple"`, Ctrl/⌘+clic, Mayús+clic (el tramo a la vista, sin lo plegado), mantener pulsado, el clic derecho y
Ctrl+A son los de toda lista del kit (`core/seleccion`). Un clic normal marca o desmarca el ítem, y un clic fuera no suelta nada.

## Ejemplo avanzado

```html
<iswc-tree selection="single" expanded>
<iswc-tree-item>
<iswc-icon slot="icon" icon="mdi:folder"></iswc-icon>
Documentos
<iswc-tree-item>facturas-2024.pdf</iswc-tree-item>
</iswc-tree-item>
</iswc-tree>
```

### El orden de la carta (arrastre y guardado)

```html
<iswc-tree selection="single" reorderable store-key="carta-demo">
  <iswc-tree-item id="bebidas">Bebidas</iswc-tree-item>
  <iswc-tree-item id="entrantes">Entrantes</iswc-tree-item>
  <iswc-tree-item id="principales">Principales</iswc-tree-item>
</iswc-tree>
```

La página de prueba del componente está en [`view/tree/index.html`](../../../../../view/tree/index.html): siembra las categorías con el motor de DER y muestra el guardado en marcha.

## Errores comunes

- Usar tag sin importar módulo primero.
- Inventar API por similitud con otro componente.
- Pasar objeto complejo por atributo cuando API exige propiedad/payload.
- Copiar preview contra fuente actual; JS/CSS prevalecen.
- Agregar un atributo `size`: el tamaño sale del `font-size` del contexto y de `em`.
- Poner `store-key` sin `id` (o `data-key`) en los items: sin identificador estable el orden no se puede guardar.
- Guardar el orden a mano en `localStorage`: el guardado del árbol es del motor de DER (la base de datos del navegador).

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"` salvo contrato explícito.
- Leer callers/shared antes de cambiar; corregir raíz común.
- No modificar API basándose solo en preview.
- El guardado del orden es del motor de DER (por CDN, con el SHA pinado): la página que lo usa declara el alias `@der/navegador` en su import map.

## Fuentes

- [JavaScript](./tree.ts)
- [CSS](./tree.scss)
- [Índice de categoría](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/componentes.md)
- [Preview](./tree.json)
