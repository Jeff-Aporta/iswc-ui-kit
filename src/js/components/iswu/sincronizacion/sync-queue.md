---
tag: iswc-sync-queue
tags:
  - iswc-sync-queue
category: sincronizacion
status: public
source: ./sync-queue.ts
style: ./sync-queue.scss
preview: ./sync-queue.json
---
# `<iswc-sync-queue>`

## Propósito

La cola de lo pendiente de sincronizar: lo que falta por salir, en ORDEN DE SALIDA (el primero en la cola es el primero que sale) y con REINTENTO (un fallo vuelve a la cola, al final, y suma un intento).

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados. El estado de cada pendiente se pinta con `<iswc-tag>`, el reintento con `<iswc-button>` y la cola vacía avisa con `<iswc-empty-state>`.

## Cuándo usarlo

- La pantalla de continuidad operativa: lo que falta por enviar al servidor.
- Cuando lo pendiente se guarda en la base de datos del navegador (motor de DER, la tabla `sincronizacion`).
- Cuando hay que reintentar un envío fallido sin bloquear el resto de la cola.
- Cuando quien usa el componente tiene que enterarse del reintento (para reenviarlo).

## Cuándo no usarlo

- Para ver lo que ya se envió: usa la bitácora (`<iswc-trace-log>`, la del kit de datos).
- Para el estado de la conexión: usa el indicador de conexión (`<iswc-offline-indicator>`).
- Para una tabla de datos con filtros: usa `<iswc-data-grid>` (la del kit de datos).

## Importación

```js
import './sync-queue.js';
```

## Ejemplo mínimo

```html
<iswc-sync-queue base="iswc-demo-sync"></iswc-sync-queue>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | La base de datos del navegador de los pendientes. Vacío = solo la propiedad. Por defecto `iswc-sync-queue`. |
| `pendientes` | JSON | Los pendientes (la semilla cuando la base de datos está vacía): `id`, `tipo`, `destino`, `estado`, `intentos`, `error` y `creado`. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `base` | lectura/escritura | La base de datos del navegador. |
| `pendientes` | lectura/escritura | Los pendientes (la semilla). |
| `pendientesVisibles` | solo lectura | La cola, en orden de salida. |
| `total` | solo lectura | Cuántos pendientes hay. |
| `reintentables` | solo lectura | Cuántos pendientes fallaron. |
| `siguiente` | solo lectura | El pendiente que sale ahora (`null` si no hay cola). |

### Slots

| Slot | Contenido |
| --- | --- |
| `cabecera` | Lo que se pinta en la cabecera (la app). |
| `vacio` | Lo que se pinta cuando no hay nada pendiente. |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-sync-load` | `{ total, reintentables }` | Se cargaron los pendientes. |
| `iswc-sync-retry` | `{ pendiente, total }` | Se reintentó un pendiente (vuelve al final de la cola). |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `reintentar(id)` | Reintenta un pendiente: vuelve a la cola como `pendiente`, suma un intento, limpia el error, se guarda y avisa `iswc-sync-retry`. |
| `reload()` | Vuelve a leer los pendientes de la base de datos. |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La pieza (todo). |
| `cabecera` | La cabecera (el título y el conteo). |
| `titulo` | El título de la cola. |
| `conteo` | El conteo (`aria-live`: cuántos pendientes hay y cuántos con error). |
| `cola` | La lista de pendientes (un `<ol>`: el orden es el de salida). |
| `item` | Un pendiente de la cola. |
| `posicion` | La posición de salida (el número: el primero es el que sale primero). |
| `datos` | Los datos del pendiente (el tipo, el destino y los intentos). |
| `tipo` | Qué se sincroniza. |
| `destino` | Adonde va. |
| `intentos` | Los intentos que lleva. |
| `estado` | La pastilla del estado (`<iswc-tag>`). |
| `error` | El mensaje del último fallo. |
| `reintentar` | El botón de reintentar (`<iswc-button>`). |
| `vacio` | El aviso cuando no hay nada pendiente (`<iswc-empty-state>`). |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Se está leyendo la base de datos del navegador. |
| `empty` | No hay nada pendiente de sincronizar. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-sync-queue-bg` | `--iswc-bg` | El fondo de la pieza. |
| `--iswc-sync-queue-surface` | `--iswc-bg-elev` | El fondo de cada pendiente. |
| `--iswc-sync-queue-text` | `--iswc-text` | El texto. |
| `--iswc-sync-queue-muted` | `--iswc-text-soft` | El texto secundario (el destino, los intentos). |
| `--iswc-sync-queue-border` | `--iswc-control-border` | Los bordes. |
| `--iswc-sync-queue-radius` | `--iswc-radius-sm` | El radio de las cajas. |
| `--iswc-sync-queue-accent` | `--iswc-focus` | El anillo de foco. |

## Comportamiento

1. **El orden de salida es el de la cola**: sale primero el pendiente más viejo; a igual de antigüedad, el identificador decide. La lista es un `<ol>`: la posición se ve y la pantalla de lectura la anuncia.
2. **La base de datos manda**: los pendientes se leen de la tabla `sincronizacion` cuando hay `base` y la tabla tiene filas; si no, se usan los de la propiedad `pendientes`.
3. **El reintento no bloquea**: un pendiente que falló vuelve a la cola como `pendiente`, suma un intento, limpia el error y se actualiza su marca de tiempo (así sale AL FINAL: los demás pasan antes).
4. **El reintento se guarda**: el cambio se escribe en la base de datos del navegador (el motor de DER), no solo en memoria.
5. **El reintento avisa**: `iswc-sync-retry` lleva el pendiente reintentado y el total que queda en la cola.
6. **Sin nada pendiente**: la cola avisa que todo está sincronizado (el hueco de la lista queda oculto).
7. **Los fallos se distinguen**: el estado `error` pinta la pastilla en color de error y muestra el mensaje del fallo; el botón de reintentar solo sale en los que fallaron.

## Dependencias y componentes relacionados

- `<iswc-tag>` — la pastilla del estado de cada pendiente.
- `<iswc-button>` — el botón de reintentar.
- `<iswc-empty-state>` — el aviso de que no hay nada pendiente.
- `<iswc-trace-log>` (kit de datos) — la bitácora de lo que ya se envió: la cola es su contraparte (lo que falta).
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- La cola es una lista ordenada (`<ol>`): la pantalla de lectura anuncia cuántos elementos hay y en qué posición sale cada uno (`aria-label` de la posición).
- El conteo va con `aria-live="polite"`: al reintentar se anuncia cuántos pendientes quedan.
- El reintento es un `<iswc-button>` (un botón real): se recorre con el teclado y con el `Enter` o el `Space`.
- El botón de reintentar lleva su nombre accesible con el tipo del pendiente («Reintentar Pedido #12»), no solo el icono.
- El estado no depende solo del color: la pastilla dice «Pendiente» o «Con error» y el fallo escribe su mensaje.

## Ejemplo avanzado

```html
<iswc-sync-queue id="cola" base="iswc-demo-sync"></iswc-sync-queue>
<script>
  const cola = document.getElementById('cola');
  cola.addEventListener('iswc-sync-retry', (e) => {
    console.log('Reintentado', e.detail.pendiente.id, 'quedan', e.detail.total);
  });
</script>
```

## Errores comunes

- Esperar que el componente envíe lo pendiente: el componente NO envía; avisa del reintento y quien lo usa hace el envío.
- Esperar que el reintento ponga el pendiente el primero: va al FINAL (para no bloquear a los demás).
- Poner un pendiente sin `id`: no entra en la cola (la clave primaria es el identificador).
- Guardar el estado del fallo en `estado` con otro nombre: los estados son `pendiente` y `error`.

## Reglas para LLM

- La entidad de la cola (la tabla `sincronizacion`) y sus reglas (el orden de salida y el reintento) viven en `utils/sync-queue.ts`: una sola definición, sin copia.
- La base de datos del navegador es el motor de DER (`@der/navegador`, con el SHA pinado): nunca una copia de los datos.
- La pieza es de LECTURA y de reintento: no envía, no borra y no inventa estados.
- El reintento se guarda en la base de datos: si se reintenta, se escribe.
- El catálogo se reusa: la pastilla es `<iswc-tag>`, el botón es `<iswc-button>` y el aviso es `<iswc-empty-state>`.

## Fuentes

- [JavaScript](./sync-queue.ts)
- [Reglas de la cola](./utils/sync-queue.ts)
- [CSS](./sync-queue.scss)
- [Preview](./sync-queue.json)
