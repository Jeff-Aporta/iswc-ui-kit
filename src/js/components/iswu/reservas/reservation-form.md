---
tag: iswc-reservation-form
tags:
  - iswc-reservation-form
category: reservas
status: public
source: ./reservation-form.ts
style: ./reservation-form.scss
preview: ./reservation-form.json
---
# `<iswc-reservation-form>`

## Propósito

El alta y la edición de una reserva: la fecha, la hora, la mesa, el turno y el cliente.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- La pantalla de reservas: crear una reserva nueva o editar una que ya existe.
- Cuando la reserva vive en la base de datos del navegador (motor de DER, la tabla `reservas` que también usa el calendario).
- Cuando las mesas, los turnos y los clientes son listas que ya sabe la app (se pasan por las propiedades).
- Cuando quien usa el componente tiene que enterarse del alta o del cambio (para cerrar la ficha o refrescar la agenda).

## Cuándo no usarlo

- Para ver la agenda del día: usa `<iswc-full-calendar>` (la agenda de reservas y la «R» de mesa reservada).
- Para la pastilla de una mesa: usa `<iswc-table-chip>`.
- Para el plano del salón (arrastrar las mesas): usa `<iswc-floor-plan>`.
- Para el cliente con su historial: usa `<iswc-customer-profile>`.

## Importación

```js
import './reservation-form.js';
```

## Ejemplo mínimo

```html
<iswc-reservation-form base="iswc-demo-reservas"></iswc-reservation-form>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | La base de datos del navegador de las reservas. Vacío = no se guarda nada. Por defecto `iswc-reservas`. |
| `reserva` | JSON | La reserva que se edita: `id`, `fecha`, `hora`, `mesa`, `turno`, `cliente`, `estado`, `personas` y `notas`. Vacía = alta. |
| `reserva-id` | string | El código de la reserva que se edita (se lee de la base de datos). |
| `mesas` | JSON | Las mesas que se pueden elegir: `id`, `numero`, `sector` y `capacidad`. |
| `turnos` | JSON | Los turnos que se pueden elegir: `id` y `nombre`. |
| `clientes` | JSON | Los clientes que se pueden elegir: `id`, `nombre` y `telefono`. |
| `estado` | string | El estado de la reserva nueva. Por defecto `pendiente`. |
| `guardar` | boolean | Si el envío guarda la reserva en la base de datos. Por defecto, sí. |
| `con-notas` | boolean | Si se ven las notas de la reserva. Por defecto, sí. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `base` | lectura/escritura | La base de datos del navegador. |
| `reserva` | lectura/escritura | La reserva que se edita. |
| `reservaId` | lectura/escritura | El código de la reserva que se edita (el atributo es `reserva-id`). |
| `mesas` | lectura/escritura | Las mesas que se pueden elegir. |
| `turnos` | lectura/escritura | Los turnos que se pueden elegir. |
| `clientes` | lectura/escritura | Los clientes que se pueden elegir. |
| `estadoReserva` | lectura/escritura | El estado de la reserva nueva (el atributo es `estado`). |
| `guardar` | lectura/escritura | Si el envío guarda la reserva. |
| `conNotas` | lectura/escritura | Si se ven las notas (el atributo es `con-notas`). |
| `reservaActual` | solo lectura | La reserva que se está editando. |
| `modo` | solo lectura | `alta` o `edicion`. |
| `valido` | solo lectura | Si la reserva del formulario está completa y es válida. |
| `errores` | solo lectura | Los errores de cada campo (los códigos de la regla). |

### Slots

| Slot | Contenido |
| --- | --- |
| `acciones` | Lo que se pinta junto a los botones (los que pone la app). |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-reservation-submit` | `{ reserva, modo }` | Se envió el formulario y la reserva es válida. |
| `iswc-reservation-save` | `{ reserva }` | La reserva se guardó en la base de datos del navegador. |
| `iswc-reservation-cancel` | `{ id }` | Se canceló el formulario (la reserva vuelve a como estaba). |
| `iswc-reservation-change` | `{ campo, valor, reserva }` | Cambió un campo del formulario. |
| `iswc-reservation-invalid` | `{ campos }` | Se quiso enviar con campos que faltan o están mal. |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `enviar()` | Envia el formulario (valida, guarda y avisa). |
| `restablecer()` | Vuelve a como estaba el formulario (los cambios se pierden) y avisa `iswc-reservation-cancel`. |

### CSS parts

| Part | Qué es |
| --- | --- |
| `form` | El formulario (todo). |
| `campos` | La rejilla de los campos. |
| `titulo` | El título (alta o edición). |
| `resumen` | El aviso de los campos que faltan. |
| `campo` | Un campo (la etiqueta, el control y el error). |
| `etiqueta` | La etiqueta del campo. |
| `control` | El control del campo. |
| `error` | El error del campo. |
| `acciones` | La fila de los botones. |
| `guardar` | El botón de guardar. |
| `cancelar` | El botón de cancelar. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Se está leyendo la base de datos del navegador. |
| `editing` | El formulario es una edición (no un alta). |
| `invalid` | Hay errores en el formulario. |
| `saving` | Se está guardando la reserva. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-reservation-form-bg` | `--iswc-bg` | El fondo de la pieza. |
| `--iswc-reservation-form-surface` | `--iswc-bg-elev` | El fondo de la superficie. |
| `--iswc-reservation-form-text` | `--iswc-text` | El texto. |
| `--iswc-reservation-form-muted` | `--iswc-text-soft` | El texto secundario (las etiquetas). |
| `--iswc-reservation-form-border` | `--iswc-control-border` | Los bordes de la pieza y de los controles. |
| `--iswc-reservation-form-control-bg` | `--iswc-control-bg` | El fondo de los controles. |
| `--iswc-reservation-form-control-text` | `--iswc-control-text` | El texto de los controles. |
| `--iswc-reservation-form-radius` | `--iswc-radius-sm` | El radio de la pieza y de los controles. |
| `--iswc-reservation-form-accent` | `--iswc-focus` | El anillo de foco. |
| `--iswc-reservation-form-danger` | `--iswc-color-danger` | El borde del control con error. |
| `--iswc-reservation-form-danger-text` | `--iswc-danger-text` | El texto del error. |

## Comportamiento

1. **Tres formas de cargar la reserva**: por la propiedad `reserva`, por el código `reserva-id` (se lee de la base de datos) o de cero (un alta).
2. **La base de datos manda**: la reserva se escribe en la tabla `reservas` (la misma del calendario) cuando hay `base` y `guardar` está activo.
3. **Las listas vienen de la app**: si hay mesas, turnos o clientes, se eligen de una lista; si no, se teclean.
4. **Los campos obligatorios son cinco**: la fecha, la hora, la mesa, el turno y el cliente.
5. **Los errores se muestran al enviar**: hasta el primer envío no se ve ningún error; después, cada campo con error lo dice y el resumen avisa de cuántos faltan.
6. **El foco va al primer error**: al enviar con errores, el foco va al primer control con error (y el aviso se lee con `role="alert"`).
7. **Cancelar vuelve atrás**: el formulario vuelve a como estaba cuando se cargó y avisa `iswc-reservation-cancel`.
8. **Un alta se guarda con su código**: si la reserva no tiene código, se genera uno al guardar.

## Dependencias y componentes relacionados

- `<iswc-full-calendar>` — la agenda de reservas (la misma tabla `reservas`).
- `<iswc-table-chip>` — la pastilla de la mesa (con la «R» de la reservada).
- `<iswc-floor-plan>` — el plano del salón.
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- Los campos van en un `fieldset` con su `legend`: el lector de pantalla anuncia el grupo (alta o edición).
- Cada control tiene su `label` (con `for`) y su error va con `aria-describedby`; el control con error lleva `aria-invalid="true"`.
- El resumen de los campos que faltan va con `role="alert"`: se anuncia sin que la persona tenga que buscarlo.
- El botón de guardar es un `submit` del formulario: `Enter` envía y `Space` activa.
- Al enviar con errores, el foco va al primer control con error; al guardar bien, el foco vuelve al botón de guardar.
- El botón de cancelar se deshabilita mientras se guarda.

## Ejemplo avanzado

```html
<iswc-reservation-form
  id="ficha"
  base="iswc-demo-reservas"
  reserva-id="RES-001"
  :mesas="mesas"
  :turnos="turnos"
  :clientes="clientes"
></iswc-reservation-form>
<script>
  const ficha = document.getElementById('ficha');
  ficha.addEventListener('iswc-reservation-save', (e) => {
    console.log('Guardada', e.detail.reserva.id, e.detail.reserva.cliente);
  });
  ficha.addEventListener('iswc-reservation-invalid', (e) => {
    console.log('Faltan', e.detail.campos);
  });
</script>
```

## Errores comunes

- Esperar que el componente traiga las mesas, los turnos o los clientes: eso lo sabe la app (van por las propiedades).
- Poner la fecha con la hora (`2026-12-12 18:40`): la fecha va por día (`2026-12-12`) y la hora aparte (`18:40`).
- Poner un estado que no existe: el estado es texto libre (lo pone la app).
- Esperar que el componente borre la reserva: no borra nada; cancelar solo deshace los cambios del formulario.

## Reglas para LLM

- La entidad de la reserva (la tabla `reservas`) es la del calendario (`forms/utils/full-calendar-reservas.ts`): una sola definición para las dos piezas.
- La reserva se lee y se escribe por el motor de DER (`@der/navegador`, con el SHA pinado): sin base de datos, el componente solo avisa.
- Los campos del formulario son cinco obligatorios (fecha, hora, mesa, turno y cliente); las notas y los comensales son opcionales.
- `estado` es un método de los custom states: la propiedad del estado de la reserva se llama `estadoReserva`.
- El componente no borra ni cancela reservas: solo guarda la que se envía.

## Fuentes

- [JavaScript](./reservation-form.ts)
- [Reglas del formulario](./utils/reservation-form.ts)
- [CSS](./reservation-form.scss)
- [Preview](./reservation-form.json)
