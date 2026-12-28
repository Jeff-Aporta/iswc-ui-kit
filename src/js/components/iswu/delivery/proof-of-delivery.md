---
tag: iswc-proof-of-delivery
tags:
  - iswc-proof-of-delivery
category: delivery
status: public
source: ./proof-of-delivery.ts
style: ./proof-of-delivery.scss
preview: ./proof-of-delivery.json
---
# `<iswc-proof-of-delivery>`

## Propósito

La prueba de una entrega: pide el código de cuatro dígitos, admite una foto de evidencia y cierra la entrega solo si el código coincide.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- El cierre de un pedido a domicilio: el repartidor pide el código y la entrega se cierra con la prueba.
- Cuando la foto de la evidencia es importante (el paquete entregado en la puerta).
- Cuando el cierre tiene que quedar guardado (la base de datos del navegador, motor de DER).
- Cuando el código que no coincide debe dejar la entrega ABIERTA (y avisar).

## Cuándo no usarlo

- Para la bandeja de pedidos por estado: usa `<iswc-delivery-board>` (ella mueve el pedido a «entregado»).
- Para una firma: usa `<iswc-signature>`.
- Para una foto que se sube a un servidor: eso es la app (esta pieza guarda la foto en el navegador).
- Para leer un QR: usa `<iswc-qrcode>` o `<iswc-barcode-scanner>`.

## Importación

```js
import './proof-of-delivery.js';
```

## Ejemplo mínimo

```html
<iswc-proof-of-delivery order="P-1" code="4821" base="iswc-demo-proof"></iswc-proof-of-delivery>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `order` | string | La entrega (el id del pedido que se está repartiendo). |
| `code` | string | El código esperado (cuatro dígitos): el que da el cliente. Vacío = no hay código esperado (la entrega no se cierra). |
| `base` | string | La base de datos del navegador donde se guarda la entrega cerrada. Vacío = no se guarda nada. Por defecto `iswc-proof-of-delivery`. |
| `photo` | string | La foto de la evidencia (una URL o una data URL): también puede venir del campo de archivo. |
| `require-photo` | boolean | La foto es necesaria para cerrar la entrega. |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `order` | lectura/escritura | La entrega. |
| `code` | lectura/escritura | El código esperado. |
| `base` | lectura/escritura | La base de datos del navegador. |
| `photo` | lectura/escritura | La foto de la evidencia. |
| `requirePhoto` | lectura/escritura | La foto es necesaria para cerrar la entrega. |
| `verified` | solo lectura | Si la entrega está cerrada (el código coincidió). |
| `evidence` | solo lectura | La foto que prueba la entrega (una copia) o `null`. |
| `writtenCode` | solo lectura | El código que se ha escrito (los cuatro dígitos). |
| `status` | lectura/escritura | Cómo está la prueba: `pending`, `rejected`, `waiting-photo` o `verified`. |

### Slots

| Slot | Contenido |
| --- | --- |
| — | El componente no tiene slots (el código y la foto los pone). |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-proof-verified` | `{ order, code, photo }` | El código coincidió y la entrega quedó cerrada. |
| `iswc-proof-rejected` | `{ order, code }` | El código no coincidió (la entrega sigue abierta). |
| `iswc-proof-photo` | `{ photo, name }` | Se adjuntó una foto de evidencia. |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `writeCode(value)` | Escribe el código (como si se escribiera en el pin) y lo comprueba. |
| `attachPhoto(value)` | Adjunta la foto de la evidencia (una URL, una data URL o un objeto con `url`, `name`, `type` y `size`). |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La caja de la prueba. |
| `code` | El campo del código (`<iswc-pin-input>`). |
| `photo` | El campo de la foto (`<iswc-file-input>`). |
| `preview` | La vista previa de la foto. |
| `status` | La línea del estado (el mensaje). |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `verified` | La entrega está cerrada (el código coincidió). |
| `rejected` | El último código no coincidió. |
| `waiting-photo` | El código coincidió pero falta la foto (`require-photo`). |
| `saving` | Se está guardando la entrega cerrada. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-proof-bg` | `--iswc-bg` | El fondo de la caja. |
| `--iswc-proof-surface` | `--iswc-bg-elev` | El fondo de las piezas. |
| `--iswc-proof-text` | `--iswc-text` | El texto. |
| `--iswc-proof-muted` | `--iswc-text-soft` | El texto del estado. |
| `--iswc-proof-border` | `--iswc-border` | El borde de la caja. |
| `--iswc-proof-radius` | `--iswc-radius-sm` | El radio de la caja. |
| `--iswc-proof-accent` | `--iswc-accent` | El color de acento. |
| `--iswc-proof-ok` | `--iswc-color-success` | El color de la entrega cerrada. |
| `--iswc-proof-ko` | `--iswc-color-danger` | El color del código que no coincide. |
| `--iswc-proof-warn` | `--iswc-color-warning` | El color de la falta de foto. |

## Comportamiento

1. **El código se escribe en `<iswc-pin-input>`** (cuatro casillas) y la foto se elige en `<iswc-file-input>`: las dos piezas se reusan, no se reimplementan.
2. **El cierre**: cuando se escriben los cuatro dígitos, se comparan con el código esperado. Solo si coinciden se cierra la entrega.
3. **Si no coinciden**: la entrega sigue abierta, el estado pasa a `rejected` y se suelta `iswc-proof-rejected` (con el código escrito).
4. **Sin código esperado** (`code` vacío): no hay nada que comparar, la entrega no se cierra y el componente lo dice.
5. **La foto**: se puede elegir en el campo de archivo (se lee como data URL) o poner por la propiedad `photo`. Con `require-photo`, sin foto la entrega NO se cierra (estado `waiting-photo`); al llegar la foto se vuelve a comprobar.
6. **El guardado**: la entrega cerrada se guarda en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado) en la entidad `entrega` (el pedido, el código, la evidencia, el estado «cerrada» y la hora).
7. **Al abrir**, si la entrega ya estaba guardada como cerrada, el componente lo muestra cerrado (y con su evidencia).
8. **La base de datos es opcional**: con `base` vacío el componente funciona igual (solo avisa con sus eventos).

## Dependencias y componentes relacionados

- `<iswc-pin-input>` — las casillas del código (se reusan).
- `<iswc-file-input>` — el campo de la foto (se reusa).
- `<iswc-delivery-board>` — la bandeja de pedidos: con el evento `iswc-proof-verified` mueve el pedido a «entregado».
- `<iswc-status-pill>` — la pastilla de estado.
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- El shadow delega el foco (`delegatesFocus`): el foco entra en la primera casilla del código.
- El estado es una línea con `role="status"` y `aria-live="polite"`: el lector de pantalla oye si el código coincidió o no.
- El color no es el único que cuenta: el mensaje dice lo que pasó («El código no coincide: la entrega sigue abierta»).
- La vista previa de la foto lleva su `alt` (el nombre del archivo).
- Las dos casillas del kit ya llevan su `aria-label` («Dígito 1 de 4»…).

## Ejemplo avanzado

```html
<iswc-proof-of-delivery
  id="prueba"
  order="P-42"
  code="4821"
  base="iswc-demo-proof"
  require-photo
></iswc-proof-of-delivery>
<script>
  document.getElementById('prueba').addEventListener('iswc-proof-verified', (e) => {
    console.log('Entrega cerrada', e.detail.order, '·', e.detail.code);
  });
  document.getElementById('prueba').addEventListener('iswc-proof-rejected', (e) => {
    console.log('El código no coincide', e.detail.code);
  });
</script>
```

## Errores comunes

- Poner el código que se ha escrito en `code`: `code` es el código ESPERADO (el que da el cliente); el que se escribe va en el pin.
- Dejar `code` vacío: sin código esperado la entrega nunca se cierra (y el componente lo dice).
- Esperar que el pedido pase a «entregado» solo: la pieza guarda la prueba; el pedido lo mueve quien escucha `iswc-proof-verified` (por ejemplo `<iswc-delivery-board>`).
- Poner `base` con el nombre de otra base que use otras tablas: el motor de DER del navegador no admite dos conexiones con tablas distintas en la misma base.

## Reglas para LLM

- El código esperado va en el atributo `code` (cuatro dígitos); el que se escribe va en el pin.
- La entrega se cierra SOLO con el código correcto: nunca se cierre por el botón ni por la foto.
- La foto es opcional salvo que se pida `require-photo`.
- La evidencia se guarda en la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado), en la entidad `entrega`.
- Los eventos son `iswc-proof-verified`, `iswc-proof-rejected` y `iswc-proof-photo`.
- La pieza NO manda vídeos ni avisos de la cadena: solo pinta y avisa con sus eventos.

## Fuentes

- [JavaScript](./proof-of-delivery.ts)
- [Reglas de la prueba](./utils/proof-of-delivery.ts)
- [CSS](./proof-of-delivery.scss)
- [Preview](./proof-of-delivery.json)
