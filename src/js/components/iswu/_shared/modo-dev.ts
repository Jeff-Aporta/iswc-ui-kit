// @contexto INDICE.md · agents/skills/README.md
/**
 * modo-dev.ts — ¿estamos en MODO DEV? (la UNA función que lo decide).
 *
 * El modo dev es lo que hace que una app muestre sus herramientas de desarrollo (por ejemplo, el
 * botón que borra la memoria guardada). Lo decide UNA sola función, `esModoDev()`, para que todas
 * las piezas pregunten lo mismo y no haya dos reglas distintas.
 *
 * Reglas (la primera que se cumple gana):
 *   1. `?dev=0` (o `?dev=off`): NO es modo dev. Es el override explícito (del usuario o de las
 *      pruebas): manda sobre el host y borra la memoria de la sesión.
 *   2. `?dev=1`: es modo dev, y se recuerda en `sessionStorage['iswc:dev']` (dura la sesión).
 *   3. `<html data-dev>`: es modo dev (salvo que el valor sea `0`, `false` u `off`).
 *   4. la sesión recuerda `iswc:dev=1`: es modo dev (aunque la URL ya no traiga el parámetro).
 *   5. el host es de desarrollo: `localhost`, `127.0.0.1`, `[::1]`, o acaba en `.localhost` o `.test`.
 *
 * La función es PURA si se le da el contexto: con el contexto del navegador lee (y recuerda) la
 * sesión; sin él, no toca nada. Así se puede probar sin navegador.
 */

/** La llave donde se recuerda el modo dev en la sesión. */
export const CLAVE_DEV = 'iswc:dev';

/** El contexto de la detección (si no se da, se lee del navegador). */
export type ContextoDev = {
  /** El host de la página (`location.hostname`). */
  host: string;
  /** La query de la URL (`location.search`). */
  search: string;
  /** Lo que se recuerda de la sesión (`sessionStorage['iswc:dev']`), o `null`. */
  memoria: string | null;
  /** El valor de `data-dev` en `<html>`, o `null` si no lo tiene. */
  dataDev: string | null;
  /** Guarda (o borra) la memoria de la sesión; si no se da, la función no escribe nada. */
  escribir?: (valor: string | null) => void;
};

/** Los hosts que son de desarrollo (el bucle local y los nombres reservados de prueba). */
const HOSTS_DEV = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

/** Los valores de `data-dev` (o de `?dev=`) que significa «NO». */
const VALORES_NO = new Set(['0', 'false', 'off', 'no']);

/** `true` si el host es de desarrollo (localhost, 127.0.0.1, [::1], *.localhost, *.test). */
export function esHostDev(host: string): boolean {
  const limpio = host.trim().toLowerCase().replace(/:\d+$/, '');
  if (!limpio) return false;
  if (HOSTS_DEV.has(limpio)) return true;
  return limpio.endsWith('.localhost') || limpio.endsWith('.test');
}

/** El contexto tal y como está en el navegador (lee la sesión; `escribir` la cambia). */
function contextoDelNavegador(): ContextoDev {
  const leer = (): string | null => {
    try {
      return sessionStorage.getItem(CLAVE_DEV);
    } catch {
      return null;
    }
  };
  const escribir = (valor: string | null): void => {
    try {
      if (valor == null) sessionStorage.removeItem(CLAVE_DEV);
      else sessionStorage.setItem(CLAVE_DEV, valor);
    } catch {
      /* sin storage (modo privado): el modo dev se decide sin recordar */
    }
  };
  return {
    host: location.hostname,
    search: location.search,
    memoria: leer(),
    dataDev: document.documentElement.getAttribute('data-dev'),
    escribir,
  };
}

/**
 * ¿Estamos en modo dev?
 *
 * Sin argumentos, lee el navegador (y recuerda la decisión de `?dev=1` en la sesión). Con un
 * contexto, es pura: no toca el storage salvo que el contexto traiga `escribir`.
 */
export function esModoDev(contexto?: ContextoDev): boolean {
  const ctx = contexto ?? contextoDelNavegador();
  const param = (new URLSearchParams(ctx.search).get('dev') ?? '').trim().toLowerCase();
  // 1. El override de la URL: manda sobre todo lo demás (y borra la memoria de la sesión).
  if (param === '0' || VALORES_NO.has(param)) {
    ctx.escribir?.(null);
    return false;
  }
  // 2. `?dev=1`: es modo dev y se recuerda en la sesión.
  if (param === '1' || param === 'true' || param === 'on' || param === 'yes') {
    ctx.escribir?.('1');
    return true;
  }
  // 3. El atributo de la página: `data-dev` (salvo que diga que no).
  const atributo = (ctx.dataDev ?? '').trim().toLowerCase();
  if (atributo && VALORES_NO.has(atributo)) return false;
  if (ctx.dataDev != null) return true;
  // 4. Lo que se recuerda de la sesión.
  if ((ctx.memoria ?? '').trim() === '1') return true;
  // 5. El host: si la página se sirve en local, es desarrollo.
  return esHostDev(ctx.host);
}
