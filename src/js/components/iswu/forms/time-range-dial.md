# `<iswc-time-range-dial>` — franja horaria en un reloj circular de 24 h

## Qué es
Selector de una FRANJA (inicio → fin) sobre un disco de 0 a 24 h: 0 arriba, sentido horario, coordenadas polares.
El arco coloreado es la franja y puede cruzar la medianoche (21:00 → 06:00). En el centro, la franja y su duración.

## Cuándo usarlo
Horarios de trabajo, ventanas de mantenimiento, turnos, «no molestar». Para UNA hora suelta: `iswc-time-input`.

## Uso
```html
<iswc-time-range-dial start="21:00" end="06:00" step="15" label="Auto VPS"
  style="--iswc-dial-size: 12em"></iswc-time-range-dial>
```

| Atributo | Def. | Qué hace |
| --- | --- | --- |
| `start`, `end` | 21:00, 06:00 | Extremos `HH:MM` (iguales = 24 h). |
| `step` | 15 | Minutos de cada salto (arrastre y teclado). |
| `min-minutes`, `max-minutes` | — | Duración permitida. La manija se frena en el límite; un valor de fuera queda inválido (`rangeUnderflow`, `rangeOverflow`). |
| `label` | — | Rótulo del centro (visible desde 10em). |
| `disabled`, `readonly` | — | Bloquean la edición. |

Propiedades: `value` (`"HH:MM-HH:MM"`), `minutes` (duración), `minMinutes`, `maxMinutes`, y las de los atributos.
Eventos: `iswc-input` `{ start, end, minutes }` al arrastrar; `iswc-change` igual al soltar o con teclado.
Parts: `base`, `face`, `track`, `range`, `handle`, `handle-start`, `handle-end`, `center`, `tooltip`.
Variables: `--iswc-dial-size` (3em), `--iswc-dial-range` (color del arco).

## Tamaño y escala
Mide `--iswc-dial-size` (3em por defecto), así que escala con el `font-size` del contexto. Lo recomendado es darle
más espacio: las piezas aparecen según el tamaño (container queries):

| Tamaño | Se ve |
| --- | --- |
| < 4.5em | arco, manijas y la duración en el centro |
| 4.5–8em | + marcas de hora |
| 10em+ | + rótulos cada 3 h y `label` |
| 16em+ | + las 24 horas y cuartos de hora |

## Comportamiento
- Arrastrar una manija mueve ese extremo; arrastrar el ARCO mueve la franja entera sin cambiar su duración.
- Teclado en cada manija (role `slider`): flechas = `step`, PageUp/PageDown = 1 h, Home/End.
- Tooltip con la hora de la manija al pasar, enfocar o arrastrar; `title` con la franja completa.

## El globo y el tema
El globo de la manija va **invertido respecto al tema** (como el del `<iswc-tooltip>`): el fondo es
`--iswc-tooltip-bg` (que cae en `--iswc-text`) y el texto es `--iswc-tooltip-fg` (que cae en
`--iswc-bg-elev`). Asi el globo se lee igual en oscuro y en claro y con cualquier paleta: nunca se
queda un recuadro oscuro fijo en modo claro. Si el consumidor quiere otro globo, sobreescribe
`--iswc-tooltip-bg` y `--iswc-tooltip-fg` (no pongas un color fijo).
