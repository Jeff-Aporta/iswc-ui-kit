// schemas.ts — contratos de las VISTAS ISWC (plantillas `views/*.template.html`).
// Regla (TIPADO-FUERTE): los tipos viven SOLO aquí; la lógica importa `import type`. Zod en la frontera.
import { z } from 'zod';

/* ───────────────────────── Variables de la vista `admin-agentes` ───────────────────────── */

/** Valores que DER sustituye en `{{nombre}}` (texto y atributos). Todos obligatorios. */
export const VistaAdminAgentesVarsSchema = z.object({
  app_nombre: z.string().min(1),
  app_id: z.string().min(1),
  api_base: z.string().min(1),
  titulo: z.string().min(1),
});
export type VistaAdminAgentesVars = z.infer<typeof VistaAdminAgentesVarsSchema>;

export const VariableDocSchema = z.object({
  nombre: z.string(),
  requerida: z.boolean(),
  descripcion: z.string(),
  ejemplo: z.string(),
});
export type VariableDoc = z.infer<typeof VariableDocSchema>;

/** Catálogo documentado de variables: la prueba exige que las `{{vars}}` del template estén aquí (y viceversa). */
export const VARIABLES_ADMIN_AGENTES: readonly VariableDoc[] = [
  { nombre: 'app_nombre', requerida: true, descripcion: 'Nombre visible de la app cuyo administrador se muestra.', ejemplo: 'Muestralo API' },
  { nombre: 'app_id', requerida: true, descripcion: 'Identificador de la app (`?app=` del EP de datos).', ejemplo: 'muestralo-api' },
  { nombre: 'api_base', requerida: true, descripcion: 'URL base de la API de esa misma app (sin barra final).', ejemplo: 'https://api.ejemplo.com' },
  { nombre: 'titulo', requerida: true, descripcion: 'Título de la página y de la cabecera.', ejemplo: 'Administrador de Muestralo API' },
];

/* ───────────────────────── JSON de `GET {api_base}/admin.json?app=<app_id>` ─────────────────────────
 * Forma que hoy devuelve `adminJson()` de dsh-agentes/herramientas/admin-panel.mjs. */

/** Un elemento del chat del administrador (48 h): lo que dice, la acción que ejecuta o la evidencia que recibió. */
export const AdminItemSchema = z.object({
  t: z.number(),
  k: z.enum(['dice', 'accion', 'evidencia']),
  x: z.string(),
  app: z.string(),
});
export type AdminItem = z.infer<typeof AdminItemSchema>;

/** Una pasada del vigilante (más reciente primero). */
export const VigilanteLineaSchema = z.object({
  t: z.number(),
  nodo: z.string(),
  texto: z.string(),
  ok: z.boolean(),
});
export type VigilanteLinea = z.infer<typeof VigilanteLineaSchema>;

export const VigilanteSchema = z.object({
  app: z.string(),
  /** Epoch ms de la última pasada (0 si nunca ha pasado). */
  ultimo: z.number(),
  ventanaMs: z.number(),
  ventanaMin: z.number(),
  hallazgos: z.number(),
  escalon: z.number(),
  /** Epoch ms de la próxima pasada (0 si aún no hay). */
  proxima: z.number(),
  retrasada: z.boolean(),
  faltanMs: z.number(),
  faltanMin: z.number().nullable(),
  /** 0..1 de la ventana ya consumida. */
  progreso: z.number(),
  ventanaProximaMs: z.number(),
  ventanaProximaMin: z.number(),
  ventanaSube: z.boolean(),
  pendiente: z.boolean(),
  lineas: z.array(VigilanteLineaSchema),
  origen: z.enum(['vigilante-aux', 'registro', 'ninguno']),
  despertares: z.number(),
  aviso: z.string().nullable(),
});
export type Vigilante = z.infer<typeof VigilanteSchema>;

export const AdminEstadoSchema = z.object({
  ultimo: z.number(),
  enReposo: z.boolean(),
  minutos: z.number().nullable(),
});
export type AdminEstado = z.infer<typeof AdminEstadoSchema>;

/** Un error sin atender de la app. */
export const ErrorSinAtenderSchema = z.object({
  id: z.union([z.string(), z.number()]).nullable(),
  app: z.string(),
  tipo: z.string(),
  problema: z.string(),
  desde: z.number(),
  estado: z.string(),
});
export type ErrorSinAtender = z.infer<typeof ErrorSinAtenderSchema>;

export const AdminJsonSchema = z.object({
  app: z.string(),
  etiqueta: z.string(),
  nodo: z.string(),
  encargo: z.string(),
  activo: z.boolean(),
  existe: z.boolean(),
  aviso: z.string().nullable(),
  items: z.array(AdminItemSchema),
  vigilante: VigilanteSchema,
  admin: AdminEstadoSchema,
  errores: z.array(ErrorSinAtenderSchema),
  nota: z.string().nullable(),
  /**
   * El monitor 4399 añade la lista de TODOS los administradores. La vista NUNCA la usa ni la muestra; el EP de
   * una app protegida no debería devolverla. Se acepta y se descarta.
   */
  apps: z.array(z.unknown()).optional(),
});
export type AdminJson = z.infer<typeof AdminJsonSchema>;

/* ───────────────────────── Validación de templates (prueba) ───────────────────────── */

export const EscenarioDemoSchema = z.enum(['ok', 'vacio', 'error', 'sin-sesion', 'retrasado', 'sin-admin']);
export type EscenarioDemo = z.infer<typeof EscenarioDemoSchema>;
