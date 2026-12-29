// @contexto INDICE.md · agents/skills/README.md
/**
 * zod.ts — el ÚNICO módulo que importa el paquete `zod`. Los schemas importan `z` de aquí.
 * El build lo empaqueta con zod dentro (el navegador no resuelve `import "zod"`).
 */
import { z } from 'zod';

export { z };
