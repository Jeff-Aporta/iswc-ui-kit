// @contexto INDICE.md · src/components/forms/README.md
/**
 * money.ts — la aritmética del campo de importe (SIN DOM): normalizar lo que escribe la persona,
 * decidir el separador decimal y formatear el importe con su moneda.
 *
 * Es la UNICA implementación de estas reglas: el componente las usa y las pruebas las comprueban
 * sin necesidad de un navegador.
 */

/** El análisis del texto escrito: el texto limpio, el valor normalizado y su signo. */
export type AnalisisImporte = { /** El texto que se queda en el campo (sin letras, con un solo separador decimal). */ texto: string; /** El valor normalizado (número, con los decimales del campo). */ valor: number; /** `true` cuando el importe es negativo. */ negativo: boolean; };

/** Los decimales admitidos (0 a 6): fuera del rango se recorta al borde. */
export function limitarDecimales(decimales: number): number {
  const n = Math.trunc(Number(decimales));
  if (!Number.isFinite(n)) return 2;
  return Math.max(0, Math.min(6, n));
}

/**
 * Normaliza el texto escrito: fuera las letras y los signos que no son del número, se decide cuál
 * separador es el decimal (el último, si detrás caben los decimales del campo) y se recortan los
 * decimales de más. Un texto vacío vale 0.
 */
export function analizarImporte(texto: string, decimales: number): AnalisisImporte {
  const limite = limitarDecimales(decimales);
  const limpio = String(texto ?? '').replace(/[^\d,.-]/g, '');
  const negativo = limpio.startsWith('-');
  const cuerpo = limpio.replace(/-/g, '');
  if (!cuerpo) return { texto: negativo ? '-' : '', valor: 0, negativo };
  const ultima = cuerpo.lastIndexOf(',') > cuerpo.lastIndexOf('.') ? cuerpo.lastIndexOf(',') : cuerpo.lastIndexOf('.');
  const trasSeparador = ultima >= 0 ? cuerpo.length - ultima - 1 : -1;
  // El separador es decimal si detrás caben los decimales del campo, o si detrás hay más de tres
  // cifras (un millar no lleva más de tres): lo que sea, es un decimal que se recorta.
  const hayDecimal = ultima >= 0 && (trasSeparador <= Math.max(limite, 1) || trasSeparador > 3);
  let entero = '';
  let fraccion = '';
  for (let i = 0; i < cuerpo.length; i++) {
    const ch = cuerpo[i]!;
    if (ch === ',' || ch === '.') {
      if (hayDecimal && i === ultima) fraccion = cuerpo.slice(i + 1);
      continue;
    }
    if (!hayDecimal || i < ultima) entero += ch;
  }
  fraccion = fraccion.slice(0, limite);
  const signo = negativo ? '-' : '';
  const textoLimpio = hayDecimal ? entero + cuerpo[ultima]! + fraccion : entero;
  const parteDecimal = limite > 0 ? (fraccion || '0').padEnd(limite, '0') : '';
  const numero = Number(`${entero || '0'}${hayDecimal ? '.' + parteDecimal : ''}`);
  const valor = negativo ? -numero : numero;
  return { texto: signo + textoLimpio, valor, negativo: valor < 0 };
}

/** El importe en texto plano, con los decimales fijos y el separador que se le pida ('.' o ','). */
export function textoImporte(valor: number, decimales: number, separador = '.'): string {
  const limite = limitarDecimales(decimales);
  const numero = Number.isFinite(valor) ? valor : 0;
  const partes = Math.abs(numero).toFixed(limite).split('.');
  const entero = partes[0] ?? '0';
  const fraccion = partes[1] ?? '';
  const signo = numero < 0 ? '-' : '';
  return signo + entero + (limite > 0 ? separador + fraccion : '');
}

/** Los formateadores se memorizan (crear uno por repintado es lo caro). */
const FORMATOS = new Map<string, Intl.NumberFormat>();

/** El formateador de un tipo (con su cache), o `null` si el navegador no lo puede construir. */
function formateador(clave: string, crear: () => Intl.NumberFormat): Intl.NumberFormat | null {
  const previo = FORMATOS.get(clave);
  if (previo) return previo;
  try {
    const nuevo = crear();
    FORMATOS.set(clave, nuevo);
    return nuevo;
  } catch {
    return null;
  }
}

/** El separador decimal del locale ('.' o ','). */
export function separadorDecimal(locale: string): string {
  const fmt = formateador(`dec|${locale}`, () => new Intl.NumberFormat(locale));
  if (!fmt) return '.';
  const parte = fmt.formatToParts(1.1).find((p) => p.type === 'decimal');
  return parte?.value ?? '.';
}

/** El símbolo de la moneda ('$', '€'…); si la moneda no existe, el propio código. */
export function simboloMoneda(currency: string, locale: string): string {
  const codigo = (currency || 'USD').toUpperCase();
  const fmt = formateador(`mon|${locale}|${codigo}`, () => new Intl.NumberFormat(locale, { style: 'currency', currency: codigo }));
  if (!fmt) return codigo;
  const parte = fmt.formatToParts(0).find((p) => p.type === 'currency');
  return parte?.value ?? codigo;
}

/**
 * El símbolo para el adorno de delante del campo: vacío cuando el símbolo ES el
 * código de la moneda (las monedas sin símbolo propio, como COP o MXN, devuelven
 * el código desde `Intl`). El código de la moneda vive en un solo adorno: el de
 * detrás; si no, el campo lo pintaría dos veces («COP 12500 COP»).
 */
export function simboloAdorno(currency: string, locale: string): string {
  const codigo = (currency || 'USD').toUpperCase();
  const simbolo = simboloMoneda(currency, locale).trim();
  return simbolo === codigo ? '' : simbolo;
}

/** El importe con su moneda ('$1.234,50'), con los decimales del campo. */
export function formatoMoneda(valor: number, currency: string, locale: string, decimales: number): string {
  const limite = limitarDecimales(decimales);
  const codigo = (currency || 'USD').toUpperCase();
  const numero = Number.isFinite(valor) ? valor : 0;
  // `useGrouping: 'always'` es lo que hace que los miles SIEMPRE se separen: en español los números
  // de cuatro cifras no se agrupan (8000), y el dinero se lee mejor con el millar siempre (8.000).
  const fmt = formateador(`mon|${locale}|${codigo}|${limite}`, () => new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: codigo,
    minimumFractionDigits: limite,
    maximumFractionDigits: limite,
    useGrouping: 'always',
  }));
  if (!fmt) return `${textoImporte(numero, limite, '.')} ${codigo}`;
  return fmt.format(numero);
}

/** `true` cuando la moneda es un código que el navegador conoce. */
export function monedaValida(currency: string, locale: string): boolean {
  const codigo = (currency || '').toUpperCase();
  if (!/^[A-Z]{3}$/.test(codigo)) return false;
  const fmt = formateador(`val|${locale}|${codigo}`, () => new Intl.NumberFormat(locale, { style: 'currency', currency: codigo }));
  return fmt != null;
}
