---
tag: iswc-offline-indicator
tags:
  - iswc-offline-indicator
category: offline
status: public
source: ./offline-indicator.ts
style: ./offline-indicator.scss
preview: ./offline-indicator.json
---
# `<iswc-offline-indicator>`

## Propósito

El estado de conexión de la app (en línea, caída o forzado) y el aviso del riesgo de perder
información cuando no hay conexión. La pastilla muestra el estado con su icono; debajo, el aviso
salta cuando hay cambios sin sincronizar que se pueden perder.

Este módulo registra `<iswc-offline-indicator>`.

## Cuándo usarlo

En la cabecera o el pie de una app que sincroniza datos: la persona tiene que saber si lo que
está escribiendo se ha guardado o se está perdiendo.

## Cuándo no usarlo

Para avisar de un fallo puntual de una petición: `iswc-toast`. Para el detalle de la cola de
cambios pendientes: `iswc-sync-queue` (aún no existe en esta LIB).

## Importación

```js
import './offline-indicator.js';
```

## Ejemplo mínimo

```html
<iswc-offline-indicator base="iswc-app" pendientes="3"></iswc-offline-indicator>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `estado` | `online \| offline \| forced \| ''` | El estado de conexión (vacío = el de la base de datos). |
| `pendientes` | number | Los cambios que aún no se han sincronizado. |
| `base` | string | La base de datos del navegador donde se recuerda el estado (vacío = no se recuerda). |
| `auto` | boolean | Si escucha los eventos de conexión del navegador (por defecto sí). |
| `forzable` | boolean | Si se puede poner en modo avión con el botón (por defecto sí). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `estadoConexion` | lectura/escritura | El estado que se escribe (el atributo `estado`). |
| `pendientes` | lectura/escritura | Los cambios sin sincronizar. |
| `base` | lectura/escritura | La base de datos del navegador. |
| `automatico` | lectura/escritura | Escucha los eventos del navegador. |
| `forzable` | lectura/escritura | El botón de modo avión. |
| `estadoActual` | lectura | El estado que se ve ahora. |
| `pendientesActual` | lectura | Los pendientes que se ven ahora. |
| `hayRiesgo` | lectura | Si se avisa del riesgo de perder información. |

### Slots

| Slot | Uso |
| --- | --- |
| `aviso` | El texto del aviso de riesgo (la app). |

### Eventos

| Evento | Descripción |
| --- | --- |
| `iswc-offline-change` | Cambió el estado de conexión (`{ estado, pendientes, riesgo }`). |
| `iswc-offline-load` | Se cargó el estado de conexión (`{ estado, pendientes, riesgo }`). |

<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-offline-indicator');
el.addEventListener('iswc-offline-change', (e) => {
  console.log('cambio', e.detail);
});
```

</details>

### Métodos y propiedades públicas

| Método | Qué hace |
| --- | --- |
| `forzarOffline(forzado = true)` | Pone el modo avión (o lo quita). |
| `restablecer()` | Vuelve al estado que tiene el navegador (quita el modo avión). |

### CSS parts

| Part | Uso |
| --- | --- |
| `base` | La pastilla del estado. |
| `icono` | El icono del estado. |
| `etiqueta` | El texto del estado. |
| `pendientes` | La pastilla de los pendientes. |
| `aviso` | El aviso del riesgo de perder información. |
| `forzar` | El botón de modo avión. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `online` | Hay conexión. |
| `offline` | La conexión se ha perdido. |
| `forced` | La app está en modo avión. |
| `riesgo` | Hay riesgo de perder información. |

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-bg-elev` | Fondo de la pastilla. |
| `--iswc-border` | Borde de la pastilla. |
| `--iswc-text` | Texto del aviso. |
| `--iswc-text-soft` | Color por defecto del estado. |
| `--iswc-color-success` | Color del estado «en línea». |
| `--iswc-color-warning` | Color del estado «sin conexión». |
| `--iswc-color-danger` | Color del estado «modo avión». |
| `--iswc-success-soft` | Fondo suave del estado «en línea». |
| `--iswc-warning-soft` | Fondo suave del estado «sin conexión». |
| `--iswc-danger-soft` | Fondo suave del estado «modo avión». |
| `--iswc-radius` | Radio de las esquinas. |

### Integración con formularios

No declara integración form-associated propia en este módulo.

## Comportamiento

Los tres estados son `online` (hay conexión), `offline` (la conexión se perdió) y `forced` (el
«avión» de Toteat: la app se pone en modo offline a propósito). El estado forzado manda sobre el
navegador: si está puesto, ni la caída ni la vuelta de la conexión lo quitan.

El aviso de riesgo aparece cuando no hay conexión **y** hay cambios sin sincronizar; con el modo
avión siempre aparece (la app no va a sincronizar sola). Sin conexión y sin pendientes no hay
riesgo (no se pierde nada) y el aviso no sale.

El estado se recuerda en la base de datos del navegador (el motor de DER, por CDN con el SHA
pinado): una fila con el estado y los pendientes. La base de datos manda cuando tiene fila; si no,
manda la propiedad. Lo que pone la app por la propiedad tambien se guarda (el estado y los
pendientes), salvo que la base ya tenga fila (entonces manda ella).

## Dependencias y componentes relacionados

- [`../_shared/`](_shared/) — los ayudantes compartidos del dominio.
- [Base de datos del navegador](../../base/der-navegador.ts) — el motor de DER del navegador.

Tags del módulo: `<iswc-offline-indicator>`.

## Accesibilidad

La pastilla tiene `role="status"` y `aria-live="polite"`: el cambio de estado se anuncia sin
interrumpir. El icono es `aria-hidden="true"` (el texto ya dice el estado). El botón de modo avión
es un `<button>` de verdad: se opera con el teclado (Tab y Enter o Espacio) y lleva `aria-pressed`
con el estado del modo avión. El aviso es un texto normal, no un aviso ARIA (el `role="status"` de
la pastilla ya lo anuncia).

## Ejemplo avanzado

```html
<iswc-offline-indicator base="iswc-app" pendientes="3">
  <span slot="aviso">Los cambios se guardan en el dispositivo y suben al volver.</span>
</iswc-offline-indicator>
```

## Errores comunes

- Usar el tag sin importar el módulo primero.
- Poner `estado="offline"` esperando que la pieza lo cambie sola: el atributo es la semilla; la
  base de datos manda cuando tiene fila.
- Contar a mano los pendientes en vez de pasarlos en `pendientes`.
- Crear una entidad DER nueva para el estado: la entidad vive UNA sola vez en
  `utils/offline-der.ts`.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"` salvo contrato explícito.
- Leer callers/shared antes de cambiar; corregir raíz común.
- No modificar API basándose solo en preview.
- Los datos se leen y se guardan por el motor de DER del navegador (por CDN con el SHA pinado).

## Fuentes

- [JavaScript](./offline-indicator.ts)
- [CSS](./offline-indicator.scss)
- [Preview](./offline-indicator.json)
