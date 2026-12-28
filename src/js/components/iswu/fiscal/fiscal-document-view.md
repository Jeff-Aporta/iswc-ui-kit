---
tag: iswc-fiscal-document-view
tags:
  - iswc-fiscal-document-view
category: fiscal
status: public
source: ./fiscal-document-view.ts
style: ./fiscal-document-view.scss
preview: ./fiscal-document-view.json
---
# `<iswc-fiscal-document-view>`

## Propósito

El documento fiscal: el QR, el folio, el CUFE y los datos del emisor, listo para imprimir y para reimprimir.

Es un Web Component vanilla con Shadow DOM, construido sobre el molde reactivo del kit (`IswcReactive`): estados, foco y eventos tipados.

## Cuándo usarlo

- La pantalla de la factura (o de la nota de crédito) que se acaba de emitir: el folio, el CUFE y el QR.
- Cuando hay que reimprimir un documento ya emitido (el botón vuelve a imprimir las veces que haga falta).
- Cuando el documento fiscal vive en la base de datos del navegador (motor de DER) y no en las propiedades.
- Cuando el QR del documento lo pone `<iswc-qrcode>` (la pieza del kit): el texto es el XML del documento.

## Cuándo no usarlo

- Para la comanda o la precuenta (la vista imprimible del pedido): usa `<iswc-ticket-preview>`.
- Para el historial de documentos con sus filtros: usa `<iswc-fiscal-document-list>`.
- Para el QR suelto (una mesa, un enlace, un wifi): usa `<iswc-qrcode>`.
- Para el cobro completo (la forma de pago, la propina y el resumen): usa `<iswc-checkout-sheet>`.

## Importación

```js
import './fiscal-document-view.js';
```

## Ejemplo mínimo

```html
<iswc-fiscal-document-view base="iswc-demo-fiscal"></iswc-fiscal-document-view>
```

## API

### Atributos y propiedades

#### Atributos observados

| Atributo | Tipo | Notas |
| --- | --- | --- |
| `base` | string | La base de datos del navegador de la que se lee el documento. Vacío = solo la propiedad. Por defecto `iswc-fiscal-documents`. |
| `document` | JSON | El documento fiscal: `id`, `tipo`, `folio`, `cufe`, `estado`, `emitidaEn`, `xmlUrl`, `emisor`, `receptor`, `items`, `subtotal`, `impuesto` y `total`. |
| `document-id` | string | El identificador del documento a leer de la base (vacío = el primero). |
| `currency` | string | La moneda (código ISO 4217). Por defecto `USD`. |
| `decimals` | number | Los decimales del importe (0-6). Por defecto `2`. |
| `printable` | boolean | Si se muestra el botón de imprimir. Por defecto, sí. |
| `qr` | string | El texto que va en el QR (vacío = el XML del documento, o el CUFE). |

#### Propiedades públicas

| Propiedad | Acceso | Notas |
| --- | --- | --- |
| `document` | lectura/escritura | El documento fiscal (la semilla cuando la base está vacía). |
| `base` | lectura/escritura | La base de datos del navegador. |
| `documentId` | lectura/escritura | El identificador del documento a leer de la base. |
| `currency` | lectura/escritura | La moneda. |
| `decimals` | lectura/escritura | Los decimales del importe. |
| `printable` | lectura/escritura | Si se muestra el botón de imprimir. |
| `qr` | lectura/escritura | El texto que va en el QR. |
| `documento` | solo lectura | El documento que se ve (una copia). |
| `folio` | solo lectura | El folio del documento. |
| `cufe` | solo lectura | El CUFE del documento. |
| `estadoActual` | solo lectura | El estado de la emisión. |
| `vacio` | solo lectura | Si no hay documento que mostrar. |
| `qrPayload` | solo lectura | El texto que va en el QR. |

### Slots

| Slot | Contenido |
| --- | --- |
| `emisor` | Lo que se pinta en vez de los datos del emisor (el logo, por ejemplo). |
| `footer` | Lo que se pinta bajo los totales (el sello, la firma). |
| `empty` | Lo que se pinta cuando no hay documento. |

### Eventos

| Evento | Detalle | Cuando |
| --- | --- | --- |
| `iswc-fiscal-document-load` | `{ id, folio, cufe, estado, tipo }` | Se cargó el documento (de la base de datos o de la propiedad). |
| `iswc-fiscal-document-print` | `{ id, folio, cufe, tipo }` | Se pidió imprimir el documento (o reimprimirlo). |

### Métodos y propiedades públicas

| Método | Notas |
| --- | --- |
| `print()` | Pide imprimir el documento: avisa con `iswc-fiscal-document-print` y llama al imprimir del navegador. |
| `reload()` | Vuelve a leer el documento de la base de datos. |

### CSS parts

| Part | Qué es |
| --- | --- |
| `base` | La pieza (todo). |
| `cabecera` | La cabecera (el emisor y la identidad del documento). |
| `emisor` | El bloque del emisor. |
| `emisor-nombre` | El nombre del emisor. |
| `emisor-datos` | La lista de datos del emisor (NIT, dirección, teléfono y correo). |
| `dato` | Un dato del emisor o del receptor. |
| `identidad` | La identidad del documento (tipo, folio, CUFE, fecha y estado). |
| `tipo` | El tipo de documento. |
| `folio` | El folio. |
| `cufe` | El CUFE. |
| `fecha` | La fecha de emisión. |
| `estado` | El estado de la emisión. |
| `receptor` | El bloque del receptor. |
| `receptor-datos` | La lista de datos del receptor. |
| `items` | La tabla del detalle. |
| `item` | Una línea del detalle. |
| `item-cantidad` | La cantidad de la línea. |
| `item-descripcion` | La descripción de la línea. |
| `item-valor` | El valor (unitario o total) de la línea. |
| `totales` | El bloque de los totales. |
| `total` | Un total (subtotal, impuesto o total). |
| `total-etiqueta` | La etiqueta del total. |
| `total-valor` | El importe del total. |
| `qr` | El bloque del QR. |
| `qr-caption` | El texto que va bajo el QR (el CUFE). |
| `aviso` | El aviso de documento anulado. |
| `acciones` | La fila de acciones (el botón de imprimir). |
| `imprimir` | El botón de imprimir. |
| `vacio` | El aviso de documento vacío. |

### Custom states

| Estado | Cuándo |
| --- | --- |
| `loading` | Se está leyendo la base de datos del navegador. |
| `empty` | No hay documento que mostrar. |
| `anulado` | El documento está anulado. |

### CSS custom properties

| Token | Por defecto | Para qué |
| --- | --- | --- |
| `--iswc-fiscal-bg` | `--iswc-bg` | El fondo de la hoja. |
| `--iswc-fiscal-surface` | `--iswc-bg-elev` | El fondo del botón de imprimir. |
| `--iswc-fiscal-text` | `--iswc-text` | El texto. |
| `--iswc-fiscal-muted` | `--iswc-text-soft` | El texto secundario (las etiquetas). |
| `--iswc-fiscal-border` | `--iswc-border` | Los bordes de la hoja y de las líneas. |
| `--iswc-fiscal-radius` | `--iswc-radius-sm` | El radio de la hoja y de las etiquetas. |
| `--iswc-fiscal-accent` | `--iswc-accent` | El anillo de foco. |
| `--iswc-fiscal-danger` | `--iswc-danger-text` | El texto del estado anulado. |
| `--iswc-fiscal-print-bg` | `--iswc-bg` | El fondo al imprimir. |
| `--iswc-fiscal-print-text` | `--iswc-text` | El texto al imprimir. |

## Comportamiento

1. **La base de datos manda**: si la base del navegador tiene el documento, sus campos fiscales (el folio, el CUFE, el tipo, el estado y la fecha) mandan sobre la propiedad `document`; el resto (el emisor, el receptor y las líneas) sigue viniendo de la propiedad.
2. **El documento se ve entero**: el emisor (nombre, NIT, dirección, teléfono y correo), el tipo, el folio, el CUFE, la fecha de emisión, el estado, el receptor, las líneas con sus importes y los totales (subtotal, impuesto y total).
3. **El QR**: lo pinta `<iswc-qrcode>` con el texto que hay (el que pone el consumidor en `qr`, o el XML del documento, o el CUFE). El componente pide el QR al cargador si la página no lo trajo.
4. **Los totales** se calculan de las líneas cuando el documento no los trae (el subtotal es la base, el impuesto se suma y el total es la base más el impuesto).
5. **Imprimir y reimprimir**: el botón `print()` avisa con `iswc-fiscal-document-print` y llama al imprimir del navegador; el documento no se consume, así que se puede volver a imprimir las veces que haga falta.
6. **El estado**: un documento anulado (o cancelado) lo dice el estado `anulado` y el aviso que va bajo el QR.
7. La lectura de la base de datos es asíncrona: hasta que llega, el componente avisa con el estado `loading`.

## Dependencias y componentes relacionados

- `<iswc-qrcode>` — el QR del documento (el texto es el XML o el CUFE).
- `<iswc-ticket-preview>` — la vista imprimible de la comanda (de donde sale el documento).
- `<iswc-money-input>` — el campo de importe (la moneda y los decimales).
- [Skill del kit](https://github.com/Jeff-Aporta/is-webcomponents/blob/main/agents/skills/iswc-base/SKILL.md).

## Accesibilidad

- El documento es un `article` con su cabecera, su tabla y sus totales: la tabla lleva `th` con `scope`, así que el lector de pantalla anuncia la columna de cada celda.
- El estado (emitido, anulado, pendiente) no es solo un color: dice el estado en texto, y el de anulado lleva `role="status"`.
- El botón de imprimir es un `button` nativo: se activa con `Enter` y con `Space`, y el shadow delega el foco (`delegatesFocus`).
- El QR lleva su texto al lado (el CUFE), así que quien no ve la imagen tiene el mismo dato.
- El aviso de documento anulado sale como `role="status"`: se anuncia sin sacar el foco.

## Ejemplo avanzado

```html
<iswc-fiscal-document-view
  id="factura"
  base="iswc-demo-fiscal"
  currency="COP"
  decimals="0"
></iswc-fiscal-document-view>
<script>
  const factura = document.getElementById('factura');
  factura.addEventListener('iswc-fiscal-document-load', (e) => {
    console.log('Documento', e.detail.folio, 'CUFE', e.detail.cufe);
  });
  factura.addEventListener('iswc-fiscal-document-print', (e) => {
    console.log('Se imprime', e.detail.folio);
  });
</script>
```

## Errores comunes

- Esperar que el componente guarde el documento: es una vista; el que guarda es el consumidor.
- Poner el documento sin `folio` ni `cufe`: sale la hoja, pero sin los datos fiscales.
- Poner el estado con otra palabra (`cancelada` sí, `anulada` también; `borrada` no): el aviso de anulado sale con `anulado`, `anulada`, `cancelado` o `cancelada`.
- Poner las líneas sin `descripcion`: la línea se descarta (una línea sin descripción no es una línea).
- Poner los importes como texto (`"45000"`): se leen como número.
- Esperar que el QR aparezca sin cargar `<iswc-qrcode>`: el componente lo pide al cargador, pero si la página no tiene cargador, el QR no sale (el texto del CUFE sí).

## Reglas para LLM

- Los datos fiscales salen de la base de datos del navegador (motor de DER, `@der/navegador`, con el SHA pinado): la entidad es `documento_fiscal` (id, comanda_id, tipo, folio, estado, cufe, xml_url, emitida_en, total) y la define una sola vez, en `utils/fiscal-document.ts` (la comparte con el historial).
- En la base, la fecha de emisión es `emitida_en` y la URL del XML es `xml_url`; en la propiedad, `emitidaEn` y `xmlUrl`.
- La base manda SOLO en los campos fiscales: el emisor, el receptor y las líneas vienen de la propiedad `document`.
- El QR lo pone `<iswc-qrcode>` (no se reimplementa el generador): el texto es el que pone el consumidor, o el XML, o el CUFE.
- El componente NO escribe: el botón de imprimir solo avisa y llama al imprimir del navegador; el documento se puede reimprimir las veces que haga falta.
- Los totales se calculan de las líneas cuando el documento no los trae.

## Fuentes

- [JavaScript](./fiscal-document-view.ts)
- [Reglas del documento fiscal](./utils/fiscal-document.ts)
- [CSS](./fiscal-document-view.scss)
- [Preview](./fiscal-document-view.json)
