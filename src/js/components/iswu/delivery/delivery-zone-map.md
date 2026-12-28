---
tag: iswc-delivery-zone-map
tags:
  - iswc-delivery-zone-map
category: delivery
status: public
source: ./delivery-zone-map.ts
style: ./delivery-zone-map.scss
preview: ./delivery-zone-map.json
---
# `<iswc-delivery-zone-map>`

## Propósito

El mapa de las zonas de despacho: los polígonos de las zonas, la tarifa de cada una y la zona que queda dibujada (la elegida).

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- La pantalla de despacho: el mapa con las zonas de reparto y lo que cuesta entregar en cada una.
- Cuando hay que ver de un vistazo qué zonas están activas y cuánto cuesta cada una.
- Cuando se elige una zona (para fijarla, para el reparto o para el pedido) y el mapa tiene que dibujarla.
- Cuando las zonas viven en la base de datos del navegador (motor de DER) y no en las propiedades.

## Cuándo no usarlo

- Para los pedidos que hay en marcha: usa `<iswc-delivery-board>` (son columnas por estado, no un mapa).
- Para los repartidores y su carga: usa la lista de repartidores.
- Para un plano de mesas o un croquis de salón: usa `<iswc-floor-plan>` (sus elementos se mueven).
- Para un gráfico de datos: usa los componentes de datos del kit (el mapa de aquí es de zonas, no de series).

## Importación

```js
import './delivery-zone-map.js';
```

## Ejemplo mínimo

```html
<iswc-delivery-zone-map base="iswc-demo-zonas"></iswc-delivery-zone-map>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `zones` | JSON | Las zonas: `id`, `name`, `tariff`, `points` (los puntos del polígono: `{ x, y }` o `[x, y]`). |
| `base` | string | La base de datos del navegador de la que se lee el mapa. Vacío = solo la propiedad. Por defecto `iswc-delivery-zone-map`. |
| `selected` | string | El identificador de la zona que se dibuja (vacío = ninguna). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `zones` | lectura/escritura | Las zonas del mapa. |
| `base` | lectura/escritura | La base de datos del navegador. |
| `selected` | lectura/escritura | El identificador de la zona que se dibuja. |
| `zonesOfMap` | solo lectura | Las zonas que se ven (una copia). |
| `selectedZone` | solo lectura | La zona que se dibuja (o `null`). |
| `empty` | solo lectura | Si no hay zonas. |

### Slots

| Slot | Contenido |
| --- | --- |
| `empty` | Lo que se pinta cuando no hay zonas. |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-zone-load` | `{ zones }` | Se cargó el mapa (de la base de datos o de la propiedad). |
| `iswc-zone-select` | `{ zone, name, tariff }` | Se eligió una zona (y quedó dibujada). |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `selectZone(zoneId)` | Elige una zona y la dibuja (avisa con `iswc-zone-select`). |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | El mapa (todo). |
| `mapa` | La caja del mapa. |
| `lienzo` | El `svg` donde se dibujan los polígonos. |
| `zonas` | El grupo de zonas del `svg`. |
| `zona` | Una zona del mapa (su `g`). |
| `poligono` | El polígono de una zona. |
| `etiqueta` | La etiqueta (el nombre y la tarifa) dentro del mapa. |
| `panel` | El panel de la derecha (la lista de zonas). |
| `aviso` | El aviso (la región `aria-live`). |
| `titulo` | El título del panel. |
| `lista` | La lista de zonas. |
| `fila` | Una fila de la lista. |
| `boton` | El botón que dibuja la zona. |
| `nombre` | El nombre de la zona. |
| `tarifa` | La tarifa de la zona. |
| `vacio` | El aviso de mapa vacío. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Se está leyendo la base de datos del navegador. |
| `empty` | No hay zonas. |
| `selected` | Hay una zona dibujada. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-zone-bg` | `--iswc-bg` | El fondo del mapa y de las filas. |
| `--iswc-zone-surface` | `--iswc-bg-elev` | El fondo del panel. |
| `--iswc-zone-text` | `--iswc-text` | El texto del mapa. |
| `--iswc-zone-muted` | `--iswc-text-soft` | El texto secundario (la tarifa, el aviso). |
| `--iswc-zone-border` | `--iswc-border` | El borde del mapa, del panel y de los polígonos. |
| `--iswc-zone-radius` | `--iswc-radius-sm` | El radio del mapa, del panel y de las filas. |
| `--iswc-zone-accent` | `--iswc-accent` | El polígono elegido y el anillo de foco. |
| `--iswc-zone-fill` | `--iswc-control-bg` | El relleno de los polígonos que no están elegidos. |
| `--iswc-zone-fill-selected` | `--iswc-accent` | El relleno del polígono elegido. |

## Comportamiento

1. **La base de datos manda**: si la base del navegador tiene zonas, sus datos mandan sobre la propiedad `zones`; si no hay nada, se usa la propiedad.
2. **El mapa se dibuja con los polígonos**: cada zona con tres puntos o más se pinta como un polígono; el `viewBox` se calcula con el marco de todos los polígonos (y su margen).
3. **La tarifa va con la zona**: la etiqueta del polígono y la fila de la lista dicen el nombre de la zona y su tarifa.
4. **La zona elegida se dibuja**: la que está en `selected` se pinta con el color de acento (y de paso se dibuja encima de las demás) y su botón sale pulsado (`aria-pressed="true"`).
5. **Elegir una zona**: se hace con el clic en el polígono o con el botón de la fila; el componente pone `selected`, avisa con `iswc-zone-select` y lo anuncia en la región `aria-live` (con la tarifa).
6. **El mapa sin zonas** avisa (el slot `empty`) y el estado `empty` queda activo.
7. La lectura de la base de datos es asíncrona: hasta que llega, el componente avisa con el estado `loading`.

## Dependencias y componentes relacionados

- `<iswc-delivery-board>` — la bandeja de delivery (los pedidos por estado).
- `<iswc-floor-plan>` — el plano del salón (los elementos que se mueven).
- `<iswc-empty-state>` — el aviso de mapa vacío.
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- El `svg` del mapa es `role="img"` con su `aria-label` (el número de zonas): la imagen se describe, pero no se usa para elegir.
- La lista de zonas es la forma de elegir: cada fila es un `button` nativo con `aria-pressed` (la zona dibujada), así que se activan con `Enter` y `Space` y el lector de pantalla dice cuál está elegida.
- El aviso del mapa es `role="status"` con `aria-live="polite"`: la zona elegida (y su tarifa) se anuncia sin sacar el foco.
- El shadow delega el foco (`delegatesFocus`).

## Ejemplo avanzado

```html
<iswc-delivery-zone-map
  id="zonas"
  base="iswc-demo-zonas"
  selected="Z-NORTE"
></iswc-delivery-zone-map>
<script>
  document.getElementById('zonas').addEventListener('iswc-zone-select', (e) => {
    console.log('Zona', e.detail.zone, 'tarifa', e.detail.tariff);
  });
</script>
```

## Errores comunes

- Poner la zona sin `id`: no se pinta (sin identificador no hay zona).
- Poner el polígono con menos de tres puntos: la zona sale en la lista con su tarifa, pero no se dibuja en el mapa.
- Poner los puntos como texto (`"10,20 30,40"`): no se entiende; los puntos son números (`{ x, y }` o `[x, y]`).
- Esperar que el mapa ordene las zonas: sale en el orden en que llegan (la base manda).
- Poner la tarifa como texto con el signo (`"$4.500"`): el mapa la escribe como número (`4500`).

## Reglas para LLM

- Los datos vienen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado); la base manda sobre la propiedad `zones`.
- La entidad de la base es `zona_despacho` (id, nombre, tarifa, poligono).
- El polígono se guarda como texto con JSON: `[[10,20],[30,20],[30,40]]`.
- La zona elegida se dibuja: para cambiarla, pon `selected` o llama a `selectZone(id)`.
- El mapa NO manda los vídeos ni los avisos de la cadena: solo pinta y avisa con sus eventos.

## Fuentes

- [JavaScript](./delivery-zone-map.ts)
- [Reglas del mapa](./utils/zone-map.ts)
- [CSS](./delivery-zone-map.scss)
- [Preview](./delivery-zone-map.json)
