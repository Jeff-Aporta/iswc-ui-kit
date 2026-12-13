// @contexto INDICE.md · src/js/components/iswm/media/README.md
/**
 * schemas.ts — los tipos y los schemas de `src/js/components/iswm/media`
 *
 * Un solo fichero por carpeta: aquí viven los tipos y los schemas de los módulos de al lado.
 */

import { z } from 'zod';
import { type Entrada, type Salida } from '@iswc/ai-schemas';

/**
 * ai-tool.schemas.ts — props de `<iswc-ai-tool>`.
 */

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

/**
 * ai-chat-panel.schemas.ts — tipos de `<iswc-ai-chat-panel>`.
 *
 * Los tipos de la serie y del mensaje NO se repiten: se reusan los de `<iswc-ai-tool>`
 * (`ai-tool.schemas.ts`), que son los mismos (una serie de la respuesta y una fila de la conversación).
 */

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

/**
 * avatar.schemas.ts — tipos de `<iswc-avatar>`.
 */

/** Formas admitidas por el recorte del avatar. */
export type AvatarShape = 'circle' | 'square' | 'rounded';

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type AvatarEventos = { 'iswc-error': undefined };

/**
 * barcode-scanner.ts — Tipos del subset de Barcode Detector que usa el componente.
 */

/** Código detectado por BarcodeDetector. */
export type DetectedBarcode = {
  rawValue: string;
  format: string;
};

/** Instancia creada por BarcodeDetector. */
type BarcodeDetectorInstance = {
  detect(source: CanvasImageSource): Promise<DetectedBarcode[]>;
};

/** Constructor de BarcodeDetector. */
export type BarcodeDetectorCtor = {
  new (init?: { formats?: string[] }): BarcodeDetectorInstance;
};

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type BarcodeScannerEventos = { 'iswc-error': { message: string }; 'iswc-detect': { barcodes: DetectedBarcode[]; rawValue: string; format: string } };

/**
 * barcode.schemas.ts — tipos de `<iswc-barcode>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type BarcodeEventos = { 'iswc-render': { svg: SVGElement } };

/**
 * figure.schemas.ts — tipos de `<iswc-figure>`.
 */

/** Marco visual de la figura: `framed` (borde, fondo, hover) o `plain`. */
const FigureVariantSchema = z.enum(["framed", "plain"]);
export type FigureVariant = z.infer<typeof FigureVariantSchema>;

/** Ajuste de la imagen dentro de su caja. */
const FigureFitSchema = z.enum(["contain", "cover"]);
export type FigureFit = z.infer<typeof FigureFitSchema>;

/** Detalle del evento cancelable `iswc-figure-open`. */
const FigureOpenDetailSchema = z.object({ href: z.string() });
export type FigureOpenDetail = z.infer<typeof FigureOpenDetailSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type FigureEventos = { 'iswc-figure-open': FigureOpenDetail };

/**
 * image-editor.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const CropRectSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
});
export type CropRect = z.infer<typeof CropRectSchema>;

const DragHandleSchema = z.union([z.literal('move'), z.literal('nw'), z.literal('ne'), z.literal('sw'), z.literal('se')]);
export type DragHandle = z.infer<typeof DragHandleSchema>;

const DragStateSchema = z.object({
  handle: DragHandleSchema,
  startX: z.number(),
  startY: z.number(),
  origRect: CropRectSchema,
  origScreenRect: CropRectSchema,
  aspect: z.union([z.number(), z.null()]),
});
export type DragState = z.infer<typeof DragStateSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ImageEditorEventos = { 'iswc-change': { crop: { x: number; y: number; w: number; h: number } }; 'iswc-crop': { dataURL: string; crop: { x: number; y: number; w: number; h: number } }; 'iswc-load': { image: HTMLImageElement }; 'iswc-error': { src: string } };

/**
 * media-assign.schemas.ts — props de `<iswc-media-assign>`.
 */

/** Una imagen de la galería. */
const MediaImagenSchema = z.object({
  /** El id de la imagen (la clave con la que se asigna). */
  id: z.string(),
  /** La URL de la imagen (la miniatura y la vista previa). */
  url: z.string(),
  /** El nombre de la imagen (el texto alternativo y el pie de la vista previa). */
  titulo: z.string().optional(),
});
export type MediaImagen = z.infer<typeof MediaImagenSchema>;

/** Un producto (el objetivo de la asignación cuando el modo es `producto`). */
const MediaProductoSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  /** La categoría del producto (el nodo de la jerarquía del que hereda la imagen). */
  categoria: z.string().optional(),
});
export type MediaProducto = z.infer<typeof MediaProductoSchema>;

/** Un nodo de la jerarquía (el objetivo de la asignación cuando el modo es `jerarquia`). */
const MediaNodoSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  /** El id del nodo padre (la jerarquía: sección › subsección). */
  padreId: z.string().optional(),
});
export type MediaNodo = z.infer<typeof MediaNodoSchema>;

/** Una asignación guardada: qué imagen tiene cada objetivo. */
const MediaAsignacionSchema = z.object({
  /** El id del objetivo (un producto o un nodo de la jerarquía). */
  objetivo: z.string(),
  /** El id de la imagen asignada. */
  imagen: z.string(),
  /** El modo en el que se hizo la asignación. */
  modo: z.enum(["producto", "jerarquia"]),
});
export type MediaAsignacion = z.infer<typeof MediaAsignacionSchema>;

/** El modo de asignación: por producto o por jerarquía. */
export const ModoMediaAssign = ["producto", "jerarquia"] as const;

/** Detalle de `iswc-media-assign-change`: la imagen que tiene ahora el objetivo. */
const MediaAssignChangeDetailSchema = z.object({
  /** El objetivo al que se asignó (un producto o un nodo de la jerarquía). */
  objetivo: z.string(),
  /** La imagen asignada (vacía si se quitó la asignación). */
  imagen: z.string(),
  /** El modo en el que se hizo. */
  modo: z.enum(["producto", "jerarquia"]),
  /** `true` si la imagen es la propia del objetivo; `false` si la hereda de un ancestro. */
  propia: z.boolean(),
});
export type MediaAssignChangeDetail = z.infer<typeof MediaAssignChangeDetailSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type MediaAssignEventos = { "iswc-media-assign-change": MediaAssignChangeDetail };

/**
 * media-recorder.schemas.ts — tipos de `<iswc-media-recorder>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type MediaRecorderEventos = { 'iswc-error': { message: string }; 'iswc-start': { source: string }; 'iswc-stop': { blob: Blob; url: string; type: string } };

/**
 * parallax-collage.schemas.ts — capas de `<iswc-parallax-collage>`.
 *
 * Coordenadas: centro de la capa en % del lienzo; `ancho` en % de su ancho.
 */

const ZAnimacionCapa = z.enum(["flotar", "mecer", "girar", "latir", "ninguna"]);
const ZFormaCapa = z.enum(["circulo", "anillo", "triangulo", "zigzag", "puntos"]);
const ZColorCapa = z.enum(["acento", "contraste", "marca", "suave"]);

const ZCapaBase = z.object({
  x: z.number(),
  y: z.number(),
  ancho: z.number().positive(),
  /** Orden de apilado. */
  z: z.number().int().optional(),
  /** Profundidad del parallax: 0 = quieta; sin valor, sale de `z`. */
  prof: z.number().min(0).optional(),
  anim: ZAnimacionCapa.optional(),
  /** Desfase de `anim`, en segundos. */
  retraso: z.number().optional(),
  /** Giro de reposo, en grados. */
  giro: z.number().optional(),
});

const ZCapaImagen = ZCapaBase.extend({ tipo: z.literal("imagen"), src: z.string().min(1) }).strict();
const ZCapaForma = ZCapaBase.extend({ tipo: z.literal("forma"), forma: ZFormaCapa, color: ZColorCapa.optional() }).strict();
const ZCapa = z.discriminatedUnion("tipo", [ZCapaImagen, ZCapaForma]);
export const ZCapas = z.array(ZCapa);

export type Capa = z.infer<typeof ZCapa>;

/**
 * person.schemas.ts — props de `<iswc-person>`.
 */

export const PersonPropsSchema = z.object({
  /** Identificador visible cuando no hay `nombre` (usuario, correo…). */
  usuario: z.string(),
  nombre: z.string().nullable(),
  /** Segunda línea: rol, cargo, hora. */
  detalle: z.string(),
  /** Solo el avatar; el nombre pasa al `title`. */
  compacto: z.boolean(),
});
export type PersonProps = z.infer<typeof PersonPropsSchema>;

/**
 * qrcode.ts — Tipos del módulo `qrcode-generator` cargado por CDN y del evento del componente.
 */

/** Instancia creada por la factoría de qrcode-generator. */
export type QRInstance = {
  addData(data: string): void;
  make(): void;
  getModuleCount(): number;
  isDark(row: number, column: number): boolean;
};

/** Factoría de qrcode-generator: tipo de QR y nivel de corrección. */
export type QRLib = {
  (typeNumber: number, errorCorrectionLevel: string): QRInstance;
};

/** El estado del QR: vivo, caducado (pasó la fecha), revocado (caducado a propósito) o vacío. */
export type QrcodeEstado = 'activo' | 'caducado' | 'revocado' | 'vacio';

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type QrcodeEventos = {
  'iswc-render': { svg: SVGElement };
  'iswc-qrcode-estado': {
    estado: QrcodeEstado;
    modo: string;
    codigo: string;
    contenido: string;
    caduca: number | null;
  };
};

/**
 * speech.ts — Tipos del subset de Web Speech API que usa `<iswc-speech>`.
 *
 * La API no está disponible de forma uniforme en `lib.dom.d.ts`; estos
 * contratos viven en el schema para que el constructor y sus consumidores
 * compartan exactamente el mismo modelo.
 */

type SpeechRecognitionAlternative = {
  readonly transcript: string;
  readonly confidence: number;
};

type SpeechRecognitionResult = {
  readonly isFinal: boolean;
  readonly length: number;
  readonly [index: number]: SpeechRecognitionAlternative;
};

type SpeechRecognitionResultList = {
  readonly length: number;
  readonly [index: number]: SpeechRecognitionResult;
};

export type SpeechRecognitionEvent = Event & {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
};

export type SpeechRecognitionErrorEvent = Event & {
  readonly error: string;
  readonly message?: string;
};

export type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEvent) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort?(): void;
};

export type SpeechRecognitionCtor = {
  new (): SpeechRecognitionInstance;
};

export type SpeechRecognitionConstructorBag = {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
};

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type SpeechEventos = { 'iswc-error': { message: string }; 'iswc-result': { transcript: string; isFinal: boolean }; 'iswc-speak-end': undefined };

/**
 * theme-img.schemas.ts — tipos de `<iswc-theme-img>`.
 */

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type ThemeImgEventos = { 'iswc-error': { src: string } };

/**
 * video-playlist.preview.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

const IswcVideoPlaylistSchema = z.object({
  placement: z.union([z.literal('left'), z.literal('right'), z.literal('bottom')]),
});
export type IswcVideoPlaylist = z.infer<typeof IswcVideoPlaylistSchema>;

/**
 * video-playlist.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

/**
 * `<iswc-video>` es un HTMLElement con la API pública que consume la
 * playlist. El tipo base se declara aquí para que el consumidor herede los
 * métodos DOM (atributos, eventos y fullscreen) sin casts.
 */
const IswcVideoLikeSchema = z.intersection(z.custom<HTMLElement>(() => true), z.object({
  media: z.custom<HTMLVideoElement>(),
  play: z.function({ input: [], output: z.promise(z.void()) }),
  pause: z.function({ input: [], output: z.void() }),
}));

const IswcVideoSchema = IswcVideoLikeSchema;
export type IswcVideo = z.infer<typeof IswcVideoSchema>;

const VideoListSchema = z.array(IswcVideoSchema);
export type VideoList = z.infer<typeof VideoListSchema>;

const MediaObsBagSchema = z.object({
  mq: z.custom<MediaQueryList>(),
  handler: z.function({ input: [], output: z.void() }),
});
export type MediaObsBag = z.infer<typeof MediaObsBagSchema>;

const ActivateOptionsSchema = z.object({
  play: z.boolean().optional(),
  previousIndex: z.number().optional(),
});
export type ActivateOptions = z.infer<typeof ActivateOptionsSchema>;

const ApplyActiveOptionsSchema = z.object({
  emit: z.boolean().optional(),
  previousIndex: z.number().optional(),
});
export type ApplyActiveOptions = z.infer<typeof ApplyActiveOptionsSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type VideoPlaylistEventos = { 'iswc-error': { index: number }; 'iswc-video-change': { previousIndex: number; currentIndex: number; video: HTMLVideoElement }; 'iswc-change': { index: number } };

/**
 * video.ts — Zod schemas para los tipos extraídos de este módulo.
 *
 * Generado por `scripts/migrate-zod.py`. Refinar manualmente las
 * entradas marcadas con TODO cuando se quiera validación runtime.
 */

/** `<iswc-check-icon-button>` aporta estado y listeners DOM a `<iswc-video>`. */
const IswcCheckIconButtonSchema = z.intersection(z.custom<HTMLElement>(() => true), z.object({
  checked: z.boolean(),
  icon: z.string(),
}));
export type IswcCheckIconButton = z.infer<typeof IswcCheckIconButtonSchema>;

/** Eventos del componente (HOW-6): `declare static events` en la clase; los documenta scripts/sondas/eventos.ts. */
export type VideoEventos = { 'iswc-play': undefined; 'iswc-pause': undefined; 'iswc-ended': undefined; 'iswc-error': { code: number; message: string } };
