# thumbs — generador de miniaturas WebP

Script de build transversal.
Código: [`agents/scripts/rendimiento/thumbs.ts`](thumbs.ts).

## Propósito

Una imagen original de 2400 px pesa cientos de kilobytes y se descarga entera aunque se muestre en un hueco de 320 px.
Este script genera, por cada imagen de una carpeta, sus variantes WebP de 160, 320 y 640 px.

Existe por dos razones:

- Ahorrar bytes en la entrega: el navegador descarga la variante que necesita, no la original.
- Dar contenido al `srcset` de [`src/js/rendimiento/imagen-perezosa.ts`](../../../src/js/rendimiento/imagen-perezosa.md), que nombra las variantes exactamente igual que este script las escribe.

Características:

- Usa `ffmpeg` (gratis, en el PATH): no hay dependencias de Deno que instalar.
- Nunca agranda: la variante sale con `min(iw, ancho)`, así que una original de 320 px no genera una de 640 px deformada.
- Es incremental: salta la variante si ya existe y es más nueva que la original.
- `--comprobar` no escribe nada y sale con código 1 si falta alguna variante: sirve de puerta en el gate.

## CLI

```
deno run -A agents/scripts/rendimiento/thumbs.ts <carpeta> [--anchos=160,320,640] [--calidad=72] [--paralelo=4] [--forzar] [--comprobar]
```

| Opción | Por defecto | Qué hace |
|---|---|---|
| `<carpeta>` | (obligatorio) | Carpeta con las imágenes originales. Sin ella, el script imprime el uso y sale con código 2. |
| `--anchos=` | `160,320,640` | Anchos de las variantes, separados por comas. |
| `--calidad=` | `72` | Calidad WebP que se pasa a `ffmpeg` (`-quality`). |
| `--paralelo=` | `4` | Cuántas conversiones se lanzan a la vez. |
| `--forzar` | no | Rehace las variantes aunque ya existan y estén al día. |
| `--comprobar` | no | No escribe: solo informa de lo que falta y sale con 1 si falta algo. |

Códigos de salida: `0` todo en orden, `1` faltan variantes o hubo errores, `2` uso incorrecto.

## API

| Export | Firma | Devuelve |
|---|---|---|
| `ANCHOS_DEFECTO` | `const ANCHOS_DEFECTO: number[]` | Anchos por defecto de las variantes: `[160, 320, 640]`. |
| `esVariante` | `esVariante(nombre: string, anchos = ANCHOS_DEFECTO): boolean` | `true` si el nombre es ya una variante de esos anchos (`x-320.webp`). |
| `variante` | `variante(nombre: string, ancho: number): string` | Nombre de la variante: `foto.jpg` → `foto-320.webp`. |
| `Trabajo` | `type Trabajo = { origen: string; destino: string; ancho: number }` | Una variante pendiente: de dónde sale, a dónde va y de qué ancho. |
| `planificar` | `planificar(nombres: string[], anchos = ANCHOS_DEFECTO): Trabajo[]` | El plan: por cada original (no variante) una entrada por ancho, ordenado por nombre. |
| `argsFfmpeg` | `argsFfmpeg(origen: string, destino: string, ancho: number, calidad = 72): string[]` | Los argumentos de `ffmpeg` para esa variante (`scale='min(iw,ancho)':-2`, `libwebp`). |
| `generar` | `generar(carpeta: string, { anchos?, calidad?, paralelo?, forzar?, comprobar? }?): Promise<{ escritas: number; saltadas: number; faltan: string[]; errores: string[] }>` | El resultado de correr el plan: cuántas escribió, cuántas saltó, qué falta y qué falló. |

### `esVariante`

```ts
import { esVariante } from './rendimiento/thumbs.ts';

esVariante('foto-320.webp'); // true
esVariante('foto.webp'); // false
```

### `variante`

```ts
import { variante } from './rendimiento/thumbs.ts';

variante('foto.jpg', 320); // "foto-320.webp"
```

### `planificar`

```ts
import { planificar } from './rendimiento/thumbs.ts';

planificar(['foto.jpg', 'foto-320.webp']);
// [{ origen: "foto.jpg", destino: "foto-160.webp", ancho: 160 }, ...]
```

### `argsFfmpeg`

```ts
import { argsFfmpeg } from './rendimiento/thumbs.ts';

argsFfmpeg('foto.jpg', 'foto-320.webp', 320);
// ["-y", "-loglevel", "error", "-i", "foto.jpg", "-vf", "scale='min(iw,320)':-2", ...]
```

### `generar`

```ts
import { generar } from './rendimiento/thumbs.ts';

const r = await generar('img/p', { anchos: [160, 320], calidad: 72, paralelo: 2 });
console.log(r.escritas, r.saltadas, r.faltan.length);
```

## Ejemplos

Generar las miniaturas de una carpeta de la demo:

```
deno run -A agents/scripts/rendimiento/thumbs.ts img/p
```

Comprobar, sin escribir, que están todas (para un gate):

```
deno run -A agents/scripts/rendimiento/thumbs.ts img/p --comprobar
```

Otros anchos y más calidad:

```
deno run -A agents/scripts/rendimiento/thumbs.ts img/p --anchos=160,320,640,1280 --calidad=80 --paralelo=8
```

Regenerar todo desde cero:

```
deno run -A agents/scripts/rendimiento/thumbs.ts img/p --forzar
```

## Reglas para LLM

- La convención de nombres es un contrato: `nombreVariante` en [`imagen-perezosa.ts`](../../../src/js/rendimiento/imagen-perezosa.md) y `variante` aquí deben producir el mismo nombre.
- Si cambias un lado, cambia el otro: si no, el `srcset` apunta a archivos que no existen.
- No amplíes la original: el `scale='min(iw,ancho)'` ya lo garantiza; no lo sustituyas por `scale=ancho`.
- Usa los anchos por defecto salvo razón justificada: los `srcset` del kit asumen 160, 320 y 640.
- El script es incremental: no lo lances con `--forzar` en cada build, o el build se vuelve lento sin motivo.
- `--comprobar` no escribe nada: úsalo en el gate para fallar si falta alguna variante.
- El script necesita `ffmpeg` en el PATH; sin él, las conversiones fallan y aparecen en `errores`.
- Los archivos que ya son variantes (`esVariante`) no se reprocesan: se ignoran al planificar.
- Las variantes van a la misma carpeta que la original, con el sufijo `-<ancho>.webp`.

## Consumo por CDN con SHA pineado

Desde otra app, el script se consume por CDN con el SHA pineado de este repo, sin clonar nada:

```
deno run -A https://raw.githubusercontent.com/Jeff-Aporta/iswc-ui-kit/<sha>/agents/scripts/rendimiento/thumbs.ts img/p
```

La misma forma por jsDelivr, si el mirror está activo:

```
deno run -A https://cdn.jsdelivr.net/gh/Jeff-Aporta/iswc-ui-kit@<sha>/agents/scripts/rendimiento/thumbs.ts img/p
```

`<sha>` es el SHA (40 hex) del commit de `iswc-ui-kit` donde se verificó el consumo; se sustituye por el valor real al publicar.
Nunca se usa `@main` ni `@latest`: un consumo sin SHA fijo puede cambiar de comportamiento sin aviso.
El pin del kit base (`is-webcomponents`) que usa esta lib es aparte y vive en `deno.json`:
`https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@89d097f1f3a326c3be5185c4f0fea00ad486df90/dist/cdn/`.

## Verificación y dependencias

- Depende de `ffmpeg` en el PATH: es el único requisito externo.
- Comparte la convención de nombres de las variantes con [`src/js/rendimiento/imagen-perezosa.ts`](../../../src/js/rendimiento/imagen-perezosa.md), que genera el `srcset` que referencia estos archivos.
- No depende de ningún módulo del kit: el script es autónomo y se puede ejecutar en cualquier repo.
- Se verifica con `--comprobar`: salida 0 si están todas las variantes, 1 si falta alguna.
- Los enlaces internos de esta espina: [`../../src/js/rendimiento/imagen-perezosa.md`](../../../src/js/rendimiento/imagen-perezosa.md).
