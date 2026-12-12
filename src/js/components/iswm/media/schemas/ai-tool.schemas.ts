// @contexto INDICE.md · src/components/media/README.md
/**
 * ai-tool.schemas.ts — props de `<iswc-ai-tool>`.
 */
import { z } from 'zod';
import type { Entrada, Salida } from '@iswc/ai-schemas';

const AiToolVarianteSchema = z.enum(['plain', 'card']);
const AiToolGraficoSchema = z.enum(['barras', 'linea', 'ninguno']);
const AiToolModoSchema = z.enum(['tool', 'app']);

export const AiToolPropsSchema = z.object({
  /** Herramienta del catálogo (`ocr`, `translate`…). Una desconocida cae en la primera. */
  herramienta: z.string(),
  /** Texto inicial; sin él se muestra el ejemplo de la herramienta. */
  texto: z.string(),
  /** `plain` queda dentro de lo que ya la enmarca; `card` trae su propio papel. */
  variant: AiToolVarianteSchema,
  /** El componente es el BOTÓN de IA: abre el panel de conversación con la respuesta y su gráfico. */
  panel: z.boolean(),
  /** Título del panel de conversación. */
  titulo: z.string(),
  /** El tipo de gráfico que trae la respuesta (`barras`, `linea` o ninguno). */
  grafico: AiToolGraficoSchema,
  /** Quién responde: `tool` la herramienta local; `app` la app (escucha `iswc-ai-pregunta` y llama `responder()`). */
  modo: AiToolModoSchema,
  /** La base de datos del navegador donde vive la conversación. */
  base: z.string(),
  /** La clave de la conversación dentro de la base. */
  clave: z.string(),
});
export type AiToolProps = z.infer<typeof AiToolPropsSchema>;

/** Campos del kit que la herramienta lee. */
export type AiCampo = HTMLElement & { value: string };
export type AiZona = HTMLElement & { files: { file: File }[] };

/** Un punto de la serie de la respuesta (la etiqueta y su valor). */
export type AiSerie = { etiqueta: string; valor: number };

/** Un mensaje de la conversación: lo pregunta la persona o lo responde el asistente. */
export type AiMensaje = {
  id: string;
  rol: 'persona' | 'asistente';
  texto: string;
  series: AiSerie[];
  fecha: number;
};

export type AiToolResultadoDetalle = { herramienta: string; salida: Salida; entrada: Entrada };
export type AiToolErrorDetalle = { herramienta: string; mensaje: string };
export type AiToolPreguntaDetalle = { pregunta: string };
export type AiToolRespuestaDetalle = { pregunta: string; texto: string; series: AiSerie[] };

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type AiToolEventos = {
  'iswc-ai-result': { herramienta: string; salida: unknown; entrada: unknown };
  'iswc-ai-error': { herramienta: string; mensaje: string };
  'iswc-ai-pregunta': { pregunta: string };
  'iswc-ai-answer': { pregunta: string; texto: string; series: AiSerie[] };
};
