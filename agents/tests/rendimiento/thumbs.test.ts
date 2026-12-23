// @contexto INDICE.md · agents/skills/README.md
// thumbs.test.ts — el generador de miniaturas: el plan (una variante por ancho y solo de las
// originales), el nombre de la variante, los argumentos de ffmpeg y la generación real con ffmpeg.
//
//   W-RND-THM-01  planificar: un trabajo por original y ancho; las variantes quedan fuera
//   W-RND-THM-02  esVariante distingue una variante de un original
//   W-RND-THM-03  variante nombra la variante: foto.jpg -> foto-320.webp
//   W-RND-THM-04  argsFfmpeg no agranda la imagen y usa libwebp
//   W-RND-THM-05  generar escribe de verdad las variantes con ffmpeg (prueba real)
import { definirPruebas } from '../../../src/vendor/iswc-base/tools/pruebas.ts';
import { argsFfmpeg, esVariante, generar, planificar, variante } from '../../scripts/rendimiento/thumbs.ts';

/** ¿Está `ffmpeg` en el PATH? La prueba real no se salta: si no está, sale en rojo. */
async function hayFfmpeg(): Promise<boolean> {
  try {
    const salida = await new Deno.Command('ffmpeg', { args: ['-version'], stdout: 'null', stderr: 'null' }).output();
    return salida.success;
  } catch {
    return false;
  }
}

export default definirPruebas([
  {
    nombre: 'W-RND-THM-01 planificar hace un trabajo por original y ancho y deja fuera las variantes',
    categoria: 'what',
    correr({ expect }) {
      const plan = planificar(['a.jpg', 'b.png', 'c-320.webp'], [160, 320, 640]);
      expect('son seis trabajos (dos originales por tres anchos)', plan.length === 6, `son ${plan.length}`);
      const origenes = new Set(plan.map((t) => t.origen));
      expect('solo entran los originales', origenes.size === 2 && origenes.has('a.jpg') && origenes.has('b.png'), `origenes: ${[...origenes].join(',')}`);
      expect('la variante no se vuelve a miniaturizar', !origenes.has('c-320.webp'), `origenes: ${[...origenes].join(',')}`);
      const anchosDeA = plan.filter((t) => t.origen === 'a.jpg').map((t) => t.ancho).join(',');
      expect('cada original tiene un trabajo por ancho', anchosDeA === '160,320,640', `anchos de a.jpg: ${anchosDeA}`);
      const trabajo = plan.find((t) => t.origen === 'a.jpg' && t.ancho === 320);
      expect('el trabajo trae origen, destino y ancho', trabajo !== undefined && trabajo.origen === 'a.jpg' && trabajo.destino === 'a-320.webp' && trabajo.ancho === 320, `trabajo: ${JSON.stringify(trabajo)}`);
    },
  },
  {
    nombre: 'W-RND-THM-02 esVariante distingue una variante de un original',
    categoria: 'what',
    correr({ expect }) {
      expect('una variante de los anchos dados es variante', esVariante('c-320.webp'), 'no la vio como variante');
      expect('un original no es variante', !esVariante('c.webp'), 'la vio como variante');
      expect('un nombre con otro ancho no es variante', !esVariante('c-800.webp'), 'la vio como variante');
    },
  },
  {
    nombre: 'W-RND-THM-03 variante nombra la variante con el ancho y el formato webp',
    categoria: 'what',
    correr({ expect }) {
      expect('la variante de un jpg es webp con el ancho', variante('foto.jpg', 320) === 'foto-320.webp', `variante: ${variante('foto.jpg', 320)}`);
      expect('la variante de un png es webp con el ancho', variante('foto.png', 160) === 'foto-160.webp', `variante: ${variante('foto.png', 160)}`);
    },
  },
  {
    nombre: 'W-RND-THM-04 argsFfmpeg no agranda la imagen y usa libwebp',
    categoria: 'what',
    correr({ expect }) {
      const args = argsFfmpeg('origen.png', 'destino.webp', 320);
      expect('los argumentos empiezan con -y', args[0] === '-y', `args: ${args.join(' ')}`);
      expect('los argumentos llevan el origen', args.includes('origen.png'), `args: ${args.join(' ')}`);
      expect('los argumentos llevan el destino', args.includes('destino.webp'), `args: ${args.join(' ')}`);
      expect('los argumentos usan libwebp', args.includes('libwebp'), `args: ${args.join(' ')}`);
      const filtro = args.find((a) => a.includes('min(iw,'));
      expect('el filtro no agranda (min(iw,320))', filtro !== undefined && filtro.includes('min(iw,320)'), `filtro: ${filtro ?? 'ninguno'}`);
    },
  },
  {
    nombre: 'W-RND-THM-05 generar escribe de verdad las variantes con ffmpeg',
    categoria: 'what',
    timeoutMs: 120000,
    async correr({ expect }) {
      const carpeta = await Deno.makeTempDir({ prefix: 'iswc-thumbs-' });
      try {
        const existe = await hayFfmpeg();
        expect('ffmpeg esta en el PATH', existe, 'ffmpeg no esta en el PATH: la prueba real de miniaturas no puede correr');
        if (!existe) return;
        const originales: [string, string][] = [['a.png', 'red'], ['b.png', 'blue']];
        for (const [nombre, color] of originales) {
          const salida = await new Deno.Command('ffmpeg', {
            args: ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `color=c=${color}:s=320x240`, '-frames:v', '1', `${carpeta}/${nombre}`],
            stdout: 'null',
            stderr: 'piped',
          }).output();
          expect(`ffmpeg creo ${nombre}`, salida.success, new TextDecoder().decode(salida.stderr).trim());
        }
        const resultado = await generar(carpeta, { anchos: [160, 320] });
        expect('el generador no dio errores', resultado.errores.length === 0, resultado.errores.join(' | '));
        expect('el generador escribio cuatro variantes', resultado.escritas === 4, `escribio ${resultado.escritas}`);
        const esperadas = ['a-160.webp', 'a-320.webp', 'b-160.webp', 'b-320.webp'];
        for (const nombre of esperadas) {
          const ruta = `${carpeta}/${nombre}`;
          let info: Deno.FileInfo | null = null;
          try {
            info = await Deno.stat(ruta);
          } catch {
            info = null;
          }
          expect(`${nombre} existe`, info !== null, `no existe: ${ruta}`);
          expect(`${nombre} pesa mas de cero`, (info?.size ?? 0) > 0, `peso: ${info?.size ?? -1}`);
        }
      } finally {
        await Deno.remove(carpeta, { recursive: true });
      }
    },
  },
]);
