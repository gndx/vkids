/**
 * Prioridad de reproducción de audio.
 * A mayor valor, mayor prioridad (interrumpe clips de menor prioridad).
 */
export enum AudioPriority {
  /** Narración durante la ejecución (ej: "uno… dos… gira…") */
  NARRATION = 0,
  /** Tap en un bloque para escuchar su nombre */
  BLOCK_TAP = 1,
  /** Instrucciones del reto / feedback de éxito o fallo */
  INSTRUCTION = 2,
}

/**
 * Un clip de audio individual con su metadata.
 */
export interface AudioClip {
  /** Identificador único del clip */
  id: string;
  /** Ruta al archivo de audio (relativa a /public) */
  src: string;
  /** Prioridad del clip para la cola */
  priority: AudioPriority;
  /** Duración estimada en ms (opcional, para scheduling) */
  durationMs?: number;
}

/**
 * Mapa de audios indexado por clave semántica.
 * Ej: audioMap['action.move'], audioMap['level.intro.bear-path']
 */
export type AudioMap = Record<string, AudioClip>;
