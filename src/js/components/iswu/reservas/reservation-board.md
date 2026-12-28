---
tag: iswc-reservation-board
tags:
  - iswc-reservation-board
category: reservas
status: public
source: ./reservation-board.ts
style: ./reservation-board.scss
preview: ./reservation-board.json
---
# `<iswc-reservation-board>`

## Propósito

La agenda de reservas por día: la lista del día, el estado de cada reserva, el filtro por estado y por turno y la ficha de la reserva elegida.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- La pantalla de reservas: la agenda de UN día con su filtro y la ficha de la reserva elegida.
- Cuando las reservas están en la MISMA base de datos del resto de la app (motor de DER del navegador).
- Cuando hay que cambiar el estado de una reserva desde la propia agenda.

## Cuándo no usarlo

- Para el calendario completo (mes o semana): usa `<iswc-full-calendar>` (esta agenda es la lista de UN día).
- Para dar de alta o editar una reserva: usa `<iswc-reservation-form>`.
- Para la mesa con la «R» de reservada: usa `<iswc-table-chip>`.

## Importación

```js
import './reservation-board.js';
```

## Ejemplo mínimo

```html
<iswc-reservation-board base="iswc-demo-reservas" fecha="2026-12-12"></iswc-reservation-board>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | La base de datos del navegador de la que se leen las reservas. Vacío = solo la propiedad. Por defecto `iswc-reservation-board`. |
| `fecha` | string | El día que se ve (ISO `YYYY-MM-DD`). Vacío = hoy. |
| `filtro-estado` | string | El filtro por estado (vacío = todos). |
| `filtro-turno` | string | El filtro por turno (vacío = todos). |
| `reservas` | json | Las reservas (la semilla cuando la base de datos está vacía): `[{"id":"r-1","fecha":"2026-12-12","hora":"19:30","mesa":"Mesa 7","cliente":"Ana Ruiz","estado":"confirmada","turno":"cena","personas":4,"notas":"…"}]`. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `reservas` | lectura/escritura | Las reservas (la semilla). |
| `base` | lectura/escritura | La base de datos del navegador. |
| `fecha` | lectura/escritura | El día que se ve. |
| `filtroEstado` | lectura/escritura | El filtro por estado. |
| `filtroTurno` | lectura/escritura | El filtro por turno. |
| `reservasDelDia` | solo lectura | Las reservas del día (antes del filtro, ordenadas por hora). |
| `reservasVisibles` | solo lectura | Las reservas del día que pasan el filtro. |
| `ficha` | solo lectura | La reserva abierta (la ficha), o `null`. |
| `total` | solo lectura | Cuántas reservas hay en el día. |
| `dia` | solo lectura | El día que se ve (el de `fecha` o hoy). |

### Slots

| Slot | Contenido |
| --- | --- |
| — | El componente no tiene slots (los datos los pone la base de datos o la propiedad `reservas`). |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-reservation-load` | `{ fecha, total }` | Las reservas del día se cargaron. |
| `iswc-reservation-open` | `{ id, reserva }` | Se eligió una reserva (se abre su ficha). |
| `iswc-reservation-close` | `{ id }` | Se cerró la ficha. |
| `iswc-reservation-change` | `{ id, estado }` | Cambió el estado de una reserva. |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `abrirReserva(id)` | Abre la ficha de una reserva (la eligen las filas). |
| `cerrarFicha()` | Cierra la ficha de la reserva abierta. |
| `cambiarEstado(id, estado)` | Cambia el estado de una reserva (y lo guarda en la base de datos). |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La caja de la agenda. |
| `cabecera` | La cabecera (el título y el conteo). |
| `titulo` | El título de la agenda. |
| `conteo` | El conteo de las reservas visibles. |
| `filtros` | La fila de los filtros. |
| `filtro` | Un filtro (la etiqueta y el control). |
| `filtro-etiqueta` | La etiqueta del filtro. |
| `filtro-control` | El control del filtro (el `select`). |
| `fecha` | El día que se ve. |
| `lista` | La lista de las reservas del día. |
| `fila` | Una reserva de la lista. |
| `fila-boton` | El botón de la fila. |
| `fila-hora` | La hora de la reserva. |
| `fila-cliente` | El cliente de la reserva. |
| `fila-mesa` | La mesa de la reserva. |
| `fila-personas` | Los comensales de la reserva. |
| `fila-estado` | El estado de la reserva. |
| `vacio` | El aviso de que no hay reservas. |
| `ficha` | La ficha de la reserva abierta. |
| `ficha-cabecera` | La cabecera de la ficha. |
| `ficha-titulo` | El título de la ficha (el cliente). |
| `ficha-cerrar` | El botón de cerrar la ficha. |
| `ficha-datos` | Los datos de la ficha. |
| `ficha-dato` | Un dato de la ficha. |
| `ficha-etiqueta` | La etiqueta del dato. |
| `ficha-valor` | El valor del dato. |
| `ficha-notas` | Las notas de la reserva. |
| `ficha-acciones` | Las acciones de la ficha. |
| `ficha-accion` | Una acción de la ficha (confirmar o cancelar). |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Está leyendo la base de datos del navegador. |
| `empty` | No hay reservas que mostrar con el filtro puesto. |
| `selected` | Hay una ficha abierta. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-reservation-bg` | `--iswc-bg` | El fondo de la agenda. |
| `--iswc-reservation-surface` | `--iswc-bg-elev` | El fondo de las filas y de la ficha. |
| `--iswc-reservation-text` | `--iswc-text` | El texto. |
| `--iswc-reservation-muted` | `--iswc-text-soft` | El texto de las etiquetas y de los avisos. |
| `--iswc-reservation-border` | `--iswc-border` | El borde de la agenda, de las filas y de la ficha. |
| `--iswc-reservation-radius` | `--iswc-radius-sm` | El radio de la agenda, de las filas y de la ficha. |
| `--iswc-reservation-accent` | `--iswc-color-brand` | El color de acento (el foco y el borde al pasar por encima). |
| `--iswc-reservation-ok` | `--iswc-color-success` | El estado «confirmada». |
| `--iswc-reservation-warn` | `--iswc-color-warning` | El estado «pendiente». |
| `--iswc-reservation-ko` | `--iswc-color-danger` | Los estados «cancelada» y «anulada». |

### Integración con formularios

El componente NO es un control de formulario: las reservas se leen de la base de datos del navegador (motor de DER), no del `FormData` de la página.

## Comportamiento

1. **La agenda** muestra las reservas del día (`fecha`; hoy si está vacía), ordenadas por hora y, a la misma hora, por cliente.
2. **El estado** de cada reserva se ve en su fila (con texto, no solo con color).
3. **El filtro** es por estado y por turno: los dos controles se llenan con los valores que HAY en el día (el filtro vacío = todas).
4. **Al elegir una reserva** se abre su ficha (el cliente, la fecha, la hora, la mesa, el turno, las personas, el estado y las notas) y se suelta `iswc-reservation-open`.
5. **La ficha** se cierra con su botón o con la tecla `Escape`, y suelta `iswc-reservation-close`.
6. **Desde la ficha** se confirma o se cancela la reserva: el estado cambia en la agenda, se suelta `iswc-reservation-change` y se guarda en la base de datos del navegador.
7. **La base de datos manda**: si la base tiene reservas, la agenda se pinta con ellas (y la propiedad ya no las cambia). Sin base de datos (o con `base` vacío), se pinta lo que llega en la propiedad `reservas`.
8. **La carga** se avisa con `iswc-reservation-load` (con el día y cuántas reservas hay).

## Dependencias y componentes relacionados

- `<iswc-full-calendar>` — el calendario completo (esta agenda es la lista de un día).
- `<iswc-reservation-form>` — el alta y la edición de una reserva.
- `<iswc-table-chip>` — la mesa con la «R» de reservada.
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- El shadow delega el foco (`delegatesFocus`): el foco entra en la primera fila.
- La agenda es semántica: `<header>` con el título, `<ul>` con las filas y cada fila es un `<button>` (Enter y Espacio la eligen).
- Cada fila tiene su `aria-label` («Abrir la ficha de Ana Ruiz (19:30)»), así que el lector de pantalla oye a quién es la reserva.
- La ficha es una `<section>` con su `<h4>` (el cliente) y sus datos en un `<dl>`.
- Al abrir la ficha el foco pasa a su título (que es enfocable con `tabindex="-1"`).
- La tecla `Escape` cierra la ficha.
- El estado de la reserva se dice con TEXTO («Confirmada»), no solo con color.
- El «no hay reservas» se dice con texto, no con una caja vacía.

## Ejemplo avanzado

```html
<iswc-reservation-board id="agenda" base="iswc-demo-reservas" fecha="2026-12-12"></iswc-reservation-board>
<script>
  document.getElementById('agenda').addEventListener('iswc-reservation-open', (e) => {
    console.log('Reserva elegida', e.detail.id, e.detail.reserva.cliente);
  });
  document.getElementById('agenda').addEventListener('iswc-reservation-change', (e) => {
    console.log('La reserva queda', e.detail.estado);
  });
</script>
```

## Errores comunes

- Poner en `reservas` un JSON que no es un array: la agenda se queda sin reservas (y lo dice).
- Filtrar por un estado que no está en el día: la lista sale vacía (y lo dice); el filtro se arma con los estados que HAY.
- Esperar las reservas de otro día: la agenda solo muestra el día de `fecha`.
- Dejar `base` con el nombre de otra base que use otras tablas: el motor de DER del navegador no admite dos conexiones con tablas distintas en la misma base.

## Reglas para LLM

- Los datos vienen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) o de la propiedad `reservas`; la base manda.
- La reserva es la MISMA que la del calendario (`Reserva`): no hay un tipo paralelo.
- Los eventos son `iswc-reservation-load`, `iswc-reservation-open`, `iswc-reservation-close` y `iswc-reservation-change`.
- Los estados de la reserva son texto libre (`confirmada`, `pendiente`, `cancelada`, `anulada`…): el filtro se arma con los que hay, no con una lista fija.
- La pieza ESCRIBE: al confirmar o cancelar guarda el estado en la base de datos del navegador.

## Fuentes

- [JavaScript](./reservation-board.ts)
- [Reglas de la agenda](./utils/reservation-board.ts)
- [CSS](./reservation-board.scss)
- [Preview](./reservation-board.json)
