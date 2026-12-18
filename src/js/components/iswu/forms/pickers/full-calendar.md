---
tag: iswc-full-calendar
tags:
  - iswc-full-calendar
category: forms
status: public
source: ./full-calendar.ts
style: ./full-calendar.scss
preview: ./full-calendar.json
---
# `<iswc-full-calendar>`

## Propósito

Calendario con vistas de mes, semana y día, con eventos posicionados por fecha
y hora, barra de navegación propia y formateo por `Intl`.

Las **reservas** son eventos con `tipo: 'reserva'`: se pintan con la «R» de mesa
reservada y su mesa, y al pincharlas se abre **su ficha** (cliente, fecha, hora,
mesa, turno, estado y notas). Desde la ficha se confirma o se cancela la reserva:
una reserva cancelada deja de marcar la mesa. Las reservas pueden llegar como
eventos o leerse de la base de datos del navegador (el motor de DER, atributo
`base`).

Este módulo registra `<iswc-full-calendar>`.

## Cuándo usarlo

Mostrar y navegar una agenda: reservas, vencimientos, programación de tareas.

## Cuándo no usarlo

Para elegir una fecha en un formulario usar `<iswc-date-input>` o
`<iswc-date-picker>`; para un rango, `<iswc-date-range-input>`; para una sola
rejilla mensual sin eventos, `<iswc-month-calendar>`.

## Importación

```js
import './full-calendar.js';
```

## Ejemplo mínimo

```html
<iswc-full-calendar>
  <script type="application/json">
    { "events": [{ "id": 1, "title": "Cierre", "date": "2026-08-31", "start": "09:00" }] }
  </script>
</iswc-full-calendar>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `view` | `month` \| `week` \| `day` | Default `month`. |
| `date` | ISO `YYYY-MM-DD` | Fecha inicial; default hoy. |
| `first-day` | `0` \| `1` | Primer día de la semana; `0` domingo, `1` lunes (default). |
| `locale` | string | Tag `Intl` para nombres de mes y día, default `es`. |
| `hours-start` | number | Primera hora visible en `week`/`day`, default `7`. |
| `hours-end` | number | Última hora visible en `week`/`day`, default `20`. |
| `base` | string | Base de datos del navegador con las reservas (motor de DER). Vacío = no hay reservas. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `events` | lectura/escritura | Arreglo de eventos. Al escribirlo se repinta y sustituye lo leído del `<script>`. |
| `reservas` | lectura | Las reservas leídas de la base de datos del navegador. |
| `reservaAbierta` | lectura | La reserva que tiene abierta la ficha (`null` si no hay ninguna). |

Forma de un evento: `{ id, title, date: 'YYYY-MM-DD', start: 'HH:MM', end?: 'HH:MM', color? }`.

Forma de una reserva (un evento con `tipo: 'reserva'`): `{ id, tipo: 'reserva', title, date: 'YYYY-MM-DD', start?: 'HH:MM', mesa?, cliente?, estado?, turno?, personas?, notas? }`.

Una reserva está **anulada** cuando su `estado` es `cancelada`, `cancelado`,
`anulada` o `anulado`: entonces no marca la mesa.

### Slots

| Slot | Uso |
| --- | --- |
| (default) | Un `<script type="application/json">` con `{ events: [...] }`. Se lee al conectar. |

### Eventos

<!-- eventos: generado por scripts/sondas/eventos.ts desde declare static events -->

| Evento | detail | cancelable |
| --- | --- | --- |
| `iswc-view-change` | `{ view: View; date: string }` | no |
| `iswc-day-click` | `{ date: string }` | no |
| `iswc-event-click` | `{ event: CalEvent \| undefined; date: string }` | no |
| `iswc-reserva-click` | `{ reserva: Reserva; fecha: string }` | no |
| `iswc-reserva-cambio` | `{ reserva: Reserva; estado: string }` | no |
| `iswc-mesas-reservadas` | `{ fecha: string; mesas: string[] }` | no |

<!-- /eventos -->


| Evento | Descripción |
| --- | --- |
| `iswc-day-click` | Evento personalizado del componente (day click). |
| `iswc-event-click` | Evento personalizado del componente (event click). |
| `iswc-view-change` | Evento personalizado del componente (view change). |
| `iswc-reserva-click` | Se abre la ficha de una reserva. |
| `iswc-reserva-cambio` | La reserva cambia de estado (confirmada o cancelada). |
| `iswc-mesas-reservadas` | Las mesas reservadas de la fecha visible (para marcar la «R» en el plano). |

`iswc-view-change` se emite al usar los botones de vista de la toolbar, no al
cambiar el atributo `view` por código.


<details>
<summary>Ejemplo en vivo</summary>

```js
const el = document.querySelector('iswc-full-calendar');
el.addEventListener('iswc-day-click', (e) => {
  console.log('iswc-day-click', e.detail);
});
```

</details>

### Métodos y propiedades públicas

| Método | Uso |
| --- | --- |
| `setDate(iso)` | Fija el atributo `date`. |
| `setView(view)` | Fija el atributo `view`. |
| `prev()` | Retrocede una unidad de la vista actual. |
| `next()` | Avanza una unidad de la vista actual. |
| `today()` | Vuelve al día de hoy. |
| `mesasReservadas(fecha?)` | Las mesas reservadas de una fecha (la del cursor por defecto). |
| `abrirReserva(id)` | Abre la ficha de una reserva por su código. |
| `cerrarFicha()` | Cierra la ficha de la reserva. |

### CSS parts

| Part | Uso |
| --- | --- |
| `root` | Contenedor. |
| `toolbar` | Barra de navegación y selector de vista. |
| `grid` | Rejilla de la vista activa. |
| `ficha` | La ficha de la reserva abierta. |

### Custom states

No expone custom states.

### CSS custom properties

| Token | Uso |
| --- | --- |
| `--iswc-bg-elev` | Fondo del calendario. |
| `--iswc-border` | Bordes de la rejilla. |
| `--iswc-border-soft` | Líneas internas. |
| `--iswc-radius` | Radio de bordes. |
| `--iswc-text` | Color del texto. |
| `--iswc-text-soft` | Días fuera del mes. |
| `--iswc-text-dim` | Etiquetas de hora. |
| `--iswc-accent` | Día de hoy y vista activa. |
| `--iswc-on-accent` | Contenido sobre el acento. |

El `color` de cada evento se aplica por variables locales del propio evento.

### Integración con formularios

No es form-associated: es una vista de agenda, no un campo.

## Comportamiento

- El cursor interno arranca en `date` (o hoy) y lo mueven `prev()`, `next()`
  y `today()`; la unidad de desplazamiento depende de la vista.
- La vista `month` dibuja la rejilla completa del mes respetando `first-day`.
- Las vistas `week` y `day` dibujan solo el rango `hours-start`..`hours-end`;
  un evento fuera de ese rango no se ve.
- Los clics se resuelven por delegación en la rejilla: sobre un evento se emite
  `iswc-event-click`, sobre el día `iswc-day-click`.
- Cambiar cualquier atributo observado repinta.
- Las reservas se pintan con la «R» (la marca de mesa reservada) y su mesa; una
  reserva anulada se ve apagada y **no** marca la mesa.
- Al pinchar una reserva (o al activarla con el teclado) se abre su ficha: los
  datos de la reserva y sus acciones (confirmar o cancelar).
- Las acciones de la ficha cambian el estado de la reserva: en la base de datos
  del navegador (si la reserva viene de ahí) y en la agenda; después se emite
  `iswc-reserva-cambio`.
- Con `base` (una base de datos del navegador) el calendario lee sus reservas al
  conectar y las pinta como las que llegan por evento.
- `mesasReservadas(fecha?)` devuelve las mesas reservadas de una fecha y
  `iswc-mesas-reservadas` avisa de ellas en cada pintado (el plano de mesas marca
  la «R» con esa lista).

## Dependencias y componentes relacionados

- [`../_shared/adopt-css.js`](../_shared/adopt-css.js)
- [`../_shared/define.js`](../_shared/define.js)
- [`../_shared/emit.js`](../_shared/emit.js)
- [`../_shared/dom-utils.js`](../../core/dom.js)

Tags del módulo: `<iswc-full-calendar>`.

## Accesibilidad

Los controles de la toolbar son botones; los de navegación llevan
`aria-label` (`Anterior`, `Siguiente`). Cada día de la rejilla es un elemento
`role="button"` con `tabindex` y `aria-label`, y cada evento es un botón (se
activa con Enter o Espacio). La ficha de la reserva es un `dialog` con
`aria-modal`, `aria-labelledby` y foco en el botón de cerrar; Escape la cierra y
devuelve el foco a la pastilla que la abrió.

## Ejemplo avanzado

```html
<iswc-full-calendar id="agenda" view="week" first-day="1"
                  hours-start="6" hours-end="22" locale="es-CO">
</iswc-full-calendar>

<script type="module">
  const agenda = document.getElementById('agenda');
  agenda.events = [
    { id: 'a', title: 'Conciliación', date: '2026-08-10', start: '08:00', end: '09:30', color: '#7048e8' },
    { id: 'b', title: 'Nómina', date: '2026-08-10', start: '14:00', end: '15:00' },
  ];
  agenda.addEventListener('iswc-event-click', (e) => console.log(e.detail.event.title));
  agenda.addEventListener('iswc-day-click', (e) => agenda.setDate(e.detail.date));
</script>
```

## Errores comunes

- Cambiar el `<script type="application/json">` tras conectar: solo se lee al
  conectar; después usar la propiedad `events`.
- Esperar `iswc-view-change` al hacer `setView()`: ese evento es de la toolbar.
- Fijar horas fuera de `hours-start`..`hours-end` y no ver los eventos.
- Pasar `date` en formato distinto de ISO.
- Esperar la ficha con una reserva que solo llega como evento: la ficha se abre,
  pero el cambio de estado no se guarda (no hay base de datos).
- Usar tag sin importar módulo primero.

## Reglas para LLM

- Reusar componente y dependencias antes de implementación paralela.
- Mantener nombres exactos de tags y API.
- Booleano se activa por presencia; no usar `attr="false"` salvo contrato explícito.
- Leer callers/shared antes de cambiar; corregir raíz común.
- No modificar API basándose solo en preview.

## Fuentes

- [JavaScript](./full-calendar.ts)
- [CSS](./full-calendar.scss)
- [Índice de categoría](../../../agents/specs/componentes.md)
- [Preview](./full-calendar.json)
