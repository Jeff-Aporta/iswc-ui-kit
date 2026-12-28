---
tag: iswc-avatar
tags:
  - iswc-avatar
category: media
status: public
source: ./avatar.ts
style: ./avatar.scss
preview: ./avatar.json
---
# `<iswc-avatar>`

## Propósito

Avatar con imagen, iniciales o icono fallback. Caja = 1em × 1em; escala con font-size.

Este módulo registra `<iswc-avatar>`.

## Cuándo usarlo

Iconos, identidad visual y reproducción de video.

## Cuándo no usarlo

No crear loader/reproductor paralelo antes de revisar existentes.

## Importación

```js
import './avatar.js';
```

## Ejemplo mínimo

```html
<span style="font-size:3rem">
<iswc-avatar initials="AB" shape="rounded"></iswc-avatar>
</span>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `image` | string (URL) | Imagen del avatar. |
| `initials` | string | Iniciales si no hay imagen (máximo 2). |
| `name` | string | Nombre de la persona: si no hay `initials`, las iniciales salen de aquí. |
| `label` | string | Nombre accesible del avatar (por defecto, el `name`). |
| `loading` | `eager` \| `lazy` | Carga de la imagen. Por defecto `eager`. |
| `shape` | `circle` \| `square` \| `rounded` | Forma. Por defecto `circle`. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `image` | lectura/escritura | Declarada por clase. |
| `initials` | lectura/escritura | Declarada por clase. |
| `name` | lectura/escritura | Declarada por clase. |
| `label` | lectura/escritura | Declarada por clase. |
| `loading` | lectura/escritura | Declarada por clase. |
| `shape` | lectura/escritura | Declarada por clase. |

### Slots

| Slot | Uso |
| --- | --- |
| `icon` | Contenido proyectado. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-error` | `undefined` | no |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-error` | Emitido cuando se produce un error. |


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-avatar');
el.addEventListener('iswc-error', (e) => {
  console.log('iswc-error', e.detail);
});
```

</details>

### Métodos y propiedades públicas

No expone.

Propiedades públicas aparecen en tabla anterior; APIs heredadas se verifican en dependencia base.

### CSS parts

| Part | Uso |
| --- | --- |
| `avatar` | Personalizable con `::part(avatar)`. |
| `image` | Personalizable con `::part(image)`. |
| `initials` | Personalizable con `::part(initials)`. |
| `icon` | Personalizable con `::part(icon)`. |

### Custom states

No expone.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-font-family` | Token leído o definido por componente. |
| `--iswc-text` | Token leído o definido por componente. |
| `--iswc-control-bg` | Token leído o definido por componente. |
| `--iswc-control-border` | Token leído o definido por componente. |
| `--iswc-muted` | Token leído o definido por componente. |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

Documentación de cabecera preservada desde fuente:

> <iswc-avatar> — Web Component (vanilla).
> Atributos
>   image     string — URL de imagen
>   initials  string — iniciales si no hay imagen (máx. 2)
>   label     string — aria-label del avatar
>   loading   eager | lazy (default eager)
>   shape     circle | square | rounded (default circle)
> Slots
>   icon      fallback cuando no hay image ni initials (default mdi:account)
> Eventos
>   iswc-error  — cuando la imagen falla al cargar (bubbles, composed)
> CSS Parts: ::part(image) ::part(initials) ::part(icon)
> Escala con font-size del contexto (caja = 1em × 1em).

- Es la pieza canónica de la identidad (grupo 28 del plan del ecosistema): aquí vive LA regla de las iniciales
  (dos palabras → la inicial de cada una; una palabra → sus dos primeras letras) y nadie la reimplementa.
- `iswc-person` se construye encima de esta pieza: le da el `name` y le añade el texto.

## Dependencias y componentes relacionados

- [`./icon.js`](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/demos/media/Icon/icon.js)

Tags del módulo: `<iswc-avatar>`.

## Accesibilidad

Preservar semántica, foco, teclado, labels y ARIA. ARIA detectado: `aria-label`, `aria-hidden`.

## Ejemplo avanzado

```html
<span style="font-size:3rem">
<iswc-avatar initials="AB" shape="rounded"></iswc-avatar>
</span>
```

## Errores comunes

- Usar tag sin importar módulo primero.
- Inventar API por similitud con otro componente.
- Pasar objeto complejo por atributo cuando API exige propiedad/payload.
- Copiar preview contra fuente actual; JS/CSS prevalecen.
- Crear size color; usar font-size contextual y em.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"` salvo contrato explícito.
- Leer callers/shared antes de cambiar; corregir raíz común.
- No modificar API basándose solo en preview.

## Fuentes

- [JavaScript](./avatar.ts)
- [CSS](./avatar.scss)
- [Índice de categoría](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/specs/componentes.md)
- [Preview](./avatar.json)
