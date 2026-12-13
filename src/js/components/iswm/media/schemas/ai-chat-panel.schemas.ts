// @contexto INDICE.md · src/components/media/README.md
/**
 * ai-chat-panel.schemas.ts — tipos de `<iswc-ai-chat-panel>`.
 *
 * Los tipos de la serie y del mensaje NO se repiten: se reusan los de `<iswc-ai-tool>`
 * (`ai-tool.schemas.ts`), que son los mismos (una serie de la respuesta y una fila de la conversación).
 */
import type { AiMensaje, AiSerie } from './ai-tool.schemas.js';

/** La serie que respalda la respuesta (los puntos del gráfico). */
export type AiChatSerie = AiSerie;

/** Un mensaje del hilo: lo pregunta la persona o lo responde el asistente. */
export type AiChatMensaje = AiMensaje;

/** La pregunta que hace la persona (en lenguaje natural). */
export type AiChatPreguntaDetalle = { pregunta: string };

/** La respuesta del asistente: el dato y la serie que lo respalda. */
export type AiChatRespuestaDetalle = { pregunta: string; texto: string; series: AiSerie[] };

/** El aviso de que la respuesta no llegó. */
export type AiChatErrorDetalle = { mensaje: string };

/** Eventos del componente (HOW-6): `declare static events` en la clase. */
export type AiChatEventos = {
  'iswc-ai-chat-question': AiChatPreguntaDetalle;
  'iswc-ai-chat-answer': AiChatRespuestaDetalle;
  'iswc-ai-chat-error': AiChatErrorDetalle;
};
