# view/desplegables-esquinas — los desplegables en las cuatro esquinas

Vista autocontenida (una pagina sola) para comprobar que los desplegables del kit **no se salen de la
pantalla**: el `iswc-dropdown`, el `iswc-select`, el `iswc-popover` y el `iswc-tooltip` se voltean o se
desplazan para verse COMPLETOS, nunca cortados por el borde de la ventana ni por la caja con
`overflow: hidden` que rodea al disparador. Cuando el panel es mas alto que el hueco que hay junto al
disparador, se recorta a ese hueco y hace scroll interno (tampoco se sale).

## Como se usa

La pagina lee dos atributos de `<html>` (los pone la prueba):

| Atributo | Valores | Que hace |
| --- | --- | --- |
| `data-componente` | `desplegable`, `desplegable-alto`, `selector`, `selector-alto`, `popover`, `popover-alto`, `globo` | que componente se ve (los demas estan ocultos) |
| `data-esquina` | `sup-izq`, `sup-der`, `inf-izq`, `inf-der`, `centro` | donde se pega la caja del disparador (`centro`: en el medio, el caso en el que el panel no cabe en ningun lado) |

La caja del disparador (`.grupo`) esta pegada a la esquina y lleva `overflow: hidden`: el desplegable
tampoco puede quedar cortado por ella (el panel se ancla con `position: fixed`).

## Quien la prueba

`agents/tests/e2e/desplegables-esquinas.test.ts` (W-DE-01..06): las cuatro esquinas a 320, 390 y 1440
px, el panel mas alto que el hueco (con scroll interno) y el zoom del 200 %.
