/**
 * Mapa de audios del juego — asocia claves semánticas con clips de audio y textos TTS.
 *
 * Organización:
 * - `action.*`   — audio de cada bloque de acción (tap para escuchar).
 * - `level.*`    — audio de intro y objetivo por nivel.
 * - `feedback.*` — audio de éxito, fallo y pistas.
 * - `narration.*`— narración paso a paso durante la ejecución.
 * - `ui.*`       — sonidos de interfaz.
 *
 * Cada entrada tiene:
 * - `src`: ruta al archivo de audio (puede no existir aún).
 * - `ttsText`: texto que se lee por TTS como fallback.
 * - `priority`: prioridad para la cola de reproducción.
 */

import { AudioPriority } from './audio-types';
import type { AudioClip } from './audio-types';
import type { ActionId } from '@/types/actions';

/* ══════════════════════════════════════════════════════════════
 *  Tipos del mapa
 * ══════════════════════════════════════════════════════════════ */

/** Entrada completa del mapa de audio: clip + texto TTS. */
export interface AudioMapEntry {
  /** Clip de audio (con referencia a archivo) */
  clip: AudioClip;
  /** Texto para TTS fallback (localizado) */
  ttsText: Record<string, string>;
}

/** Mapa completo de audios indexado por clave semántica. */
export type GameAudioMap = Record<string, AudioMapEntry>;

/* ══════════════════════════════════════════════════════════════
 *  Textos TTS por acción (localizados)
 * ══════════════════════════════════════════════════════════════ */

const ACTION_TTS: Record<ActionId, Record<string, string>> = {
  MOVE: {
    es: 'Avanzar',
    en: 'Move forward',
    pt: 'Avançar',
  },
  TURN_LEFT: {
    es: 'Girar a la izquierda',
    en: 'Turn left',
    pt: 'Virar à esquerda',
  },
  TURN_RIGHT: {
    es: 'Girar a la derecha',
    en: 'Turn right',
    pt: 'Virar à direita',
  },
  WAIT: {
    es: 'Esperar',
    en: 'Wait',
    pt: 'Esperar',
  },
  BLOW: {
    es: 'Soplar',
    en: 'Blow',
    pt: 'Soprar',
  },
  WAIT_GREEN: {
    es: 'Esperar el verde',
    en: 'Wait for green',
    pt: 'Esperar o verde',
  },
  LOOK: {
    es: 'Mirar',
    en: 'Look',
    pt: 'Olhar',
  },
  GRAB: {
    es: 'Agarrar',
    en: 'Grab',
    pt: 'Pegar',
  },
  DROP: {
    es: 'Soltar',
    en: 'Drop',
    pt: 'Soltar',
  },
  REPEAT: {
    es: 'Repetir',
    en: 'Repeat',
    pt: 'Repetir',
  },
};

/* ══════════════════════════════════════════════════════════════
 *  Textos TTS de narración de ejecución (paso a paso)
 * ══════════════════════════════════════════════════════════════ */

/**
 * Narración para cada paso durante la ejecución.
 * Variantes para hacer la narración más natural.
 */
const STEP_NARRATION: Record<ActionId, Record<string, string[]>> = {
  MOVE: {
    es: ['Avanza', 'Un paso', 'Camina'],
    en: ['Move', 'One step', 'Walk'],
    pt: ['Avança', 'Um passo', 'Caminha'],
  },
  TURN_LEFT: {
    es: ['Gira', 'Gira a la izquierda'],
    en: ['Turn', 'Turn left'],
    pt: ['Vira', 'Vira à esquerda'],
  },
  TURN_RIGHT: {
    es: ['Gira', 'Gira a la derecha'],
    en: ['Turn', 'Turn right'],
    pt: ['Vira', 'Vira à direita'],
  },
  WAIT: {
    es: ['Espera…', 'Un momento…'],
    en: ['Wait…', 'One moment…'],
    pt: ['Espera…', 'Um momento…'],
  },
  BLOW: {
    es: ['¡Sopla!', '¡Fuuu!'],
    en: ['Blow!', 'Whoosh!'],
    pt: ['Sopra!', 'Fuuu!'],
  },
  WAIT_GREEN: {
    es: ['Espera el verde…', 'Mira el semáforo…'],
    en: ['Wait for green…', 'Watch the light…'],
    pt: ['Espera o verde…', 'Olha o semáforo…'],
  },
  LOOK: {
    es: ['Mira…', 'Observa…'],
    en: ['Look…', 'Watch…'],
    pt: ['Olha…', 'Observa…'],
  },
  GRAB: {
    es: ['¡Agarra!', '¡Toma!'],
    en: ['Grab!', 'Take!'],
    pt: ['Pega!', 'Toma!'],
  },
  DROP: {
    es: ['Suelta', 'Lo deja'],
    en: ['Drop', 'Let go'],
    pt: ['Solta', 'Deixa'],
  },
  REPEAT: {
    es: ['Otra vez…', 'De nuevo…'],
    en: ['Again…', 'Once more…'],
    pt: ['Outra vez…', 'De novo…'],
  },
};

/** Contadores de ejecución para narración "uno…dos…tres…" */
const STEP_COUNTERS: Record<string, string[]> = {
  es: ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'],
  en: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'],
  pt: ['um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito'],
};

/* ══════════════════════════════════════════════════════════════
 *  Textos TTS de feedback
 * ══════════════════════════════════════════════════════════════ */

const FEEDBACK_TTS = {
  success: {
    es: '¡Lo lograste! ¡Muy bien!',
    en: 'You did it! Great job!',
    pt: 'Conseguiu! Muito bem!',
  },
  fail: {
    es: 'Casi… ¡Prueba cambiar el orden!',
    en: 'Almost… Try changing the order!',
    pt: 'Quase… Tenta mudar a ordem!',
  },
  fail_border: {
    es: '¡Uy! Se salió del camino. Intenta de nuevo.',
    en: 'Oops! Went off the path. Try again.',
    pt: 'Ops! Saiu do caminho. Tenta de novo.',
  },
  fail_obstacle: {
    es: '¡Hay algo en el camino! Prueba otro camino.',
    en: "There's something in the way! Try another path.",
    pt: 'Tem algo no caminho! Tenta outro caminho.',
  },
  fail_red_light: {
    es: '¡Uh-oh! Estaba en rojo. Espera el verde.',
    en: 'Uh-oh! It was red. Wait for green.',
    pt: 'Uh-oh! Estava vermelho. Espera o verde.',
  },
  try_again: {
    es: '¡Inténtalo de nuevo!',
    en: 'Try again!',
    pt: 'Tenta de novo!',
  },
} as const;

/* ══════════════════════════════════════════════════════════════
 *  Textos TTS de intro por nivel
 * ══════════════════════════════════════════════════════════════ */

const LEVEL_INTROS: Record<string, Record<string, string>> = {
  // Mundo Habitación (bedroom)
  'bedroom-1-1': {
    es: 'Pon los bloques en orden. ¡Lleva al gatito con el osito!',
    en: 'Put the blocks in order. Take the kitty to the teddy bear!',
    pt: 'Coloque os blocos em ordem. Leve o gatinho até o ursinho!',
  },
  'bedroom-1-2': {
    es: 'El osito está más lejos. ¡Avanza más pasos!',
    en: 'The teddy bear is farther. Move more steps!',
    pt: 'O ursinho está mais longe. Avança mais passos!',
  },
  'bedroom-1-3': {
    es: '¡Oh! El osito no está en línea recta. ¡Tendrás que girar!',
    en: 'Oh! The teddy bear is not straight ahead. You need to turn!',
    pt: 'Oh! O ursinho não está em linha reta. Vai ter que virar!',
  },
  'bedroom-1-4': {
    es: 'Hay una roca en el camino. ¡Busca otro camino al osito!',
    en: "There's a rock in the way. Find another path to the teddy bear!",
    pt: 'Tem uma pedra no caminho. Encontre outro caminho para o ursinho!',
  },

  // Mundo Calle (street)
  'street-2-1': {
    es: 'Primero espera el verde… cuando esté verde, camina.',
    en: 'First wait for green… when it is green, walk.',
    pt: 'Primeiro espera o verde… quando estiver verde, caminha.',
  },
  'street-2-2': {
    es: 'Antes de cruzar, ¡mira el semáforo! Luego espera el verde.',
    en: 'Before crossing, look at the traffic light! Then wait for green.',
    pt: 'Antes de atravessar, olha o semáforo! Depois espera o verde.',
  },
  'street-2-3': {
    es: 'La calle es más ancha. ¡Mira, espera y camina muchos pasos!',
    en: 'The street is wider. Look, wait and walk many steps!',
    pt: 'A rua é mais larga. Olha, espera e caminha muitos passos!',
  },
  'street-2-4': {
    es: '¡Hay dos semáforos! Tienes que esperar el verde dos veces.',
    en: 'There are two traffic lights! You need to wait for green twice.',
    pt: 'Tem dois semáforos! Precisa esperar o verde duas vezes.',
  },

  // Mundo Burbujas (bubbles)
  'bubbles-3-1': {
    es: '¡Sopla para hacer dos burbujas y hacer reír al perrito!',
    en: 'Blow to make two bubbles and make the puppy laugh!',
    pt: 'Sopra para fazer duas bolhas e fazer o cachorrinho rir!',
  },
  'bubbles-3-2': {
    es: 'Queremos tres burbujas. Puedes poner soplar tres veces… o usar repetir.',
    en: 'We want three bubbles. You can put blow three times… or use repeat.',
    pt: 'Queremos três bolhas. Pode colocar soprar três vezes… ou usar repetir.',
  },
  'bubbles-3-3': {
    es: '¡Cuatro burbujas! Usa repetir para ser más rápido.',
    en: 'Four bubbles! Use repeat to be faster.',
    pt: 'Quatro bolhas! Usa repetir para ser mais rápido.',
  },
  'bubbles-3-4': {
    es: '¡Fiesta de burbujas! Haz cinco burbujas. ¡Usa repetir!',
    en: 'Bubble party! Make five bubbles. Use repeat!',
    pt: 'Festa de bolhas! Faz cinco bolhas. Usa repetir!',
  },
};

/* ══════════════════════════════════════════════════════════════
 *  Mapa de audios completo
 * ══════════════════════════════════════════════════════════════ */

/**
 * Construye el mapa de audios del juego.
 * Combina clips de audio (archivos) con textos TTS fallback.
 *
 * Estructura de paths de audio:
 * `/audio/{locale}/actions/{actionId}.mp3`
 * `/audio/{locale}/levels/{levelId}-intro.mp3`
 * `/audio/{locale}/feedback/{type}.mp3`
 */
export function buildAudioMap(locale: string = 'es'): GameAudioMap {
  const map: GameAudioMap = {};

  // ── Acciones ───────────────────────────────────
  const actions: ActionId[] = [
    'MOVE', 'TURN_LEFT', 'TURN_RIGHT', 'WAIT', 'BLOW',
    'WAIT_GREEN', 'LOOK', 'GRAB', 'DROP', 'REPEAT',
  ];

  for (const actionId of actions) {
    const key = `action.${actionId.toLowerCase()}`;
    map[key] = {
      clip: {
        id: key,
        src: `/audio/${locale}/actions/${actionId.toLowerCase()}.mp3`,
        priority: AudioPriority.BLOCK_TAP,
      },
      ttsText: ACTION_TTS[actionId],
    };
  }

  // ── Intros de nivel ────────────────────────────
  for (const [levelId, texts] of Object.entries(LEVEL_INTROS)) {
    const key = `level.intro.${levelId}`;
    map[key] = {
      clip: {
        id: key,
        src: `/audio/${locale}/levels/${levelId}-intro.mp3`,
        priority: AudioPriority.INSTRUCTION,
      },
      ttsText: texts,
    };
  }

  // ── Feedback ───────────────────────────────────
  for (const [feedbackKey, texts] of Object.entries(FEEDBACK_TTS)) {
    const key = `feedback.${feedbackKey}`;
    map[key] = {
      clip: {
        id: key,
        src: `/audio/${locale}/feedback/${feedbackKey}.mp3`,
        priority: AudioPriority.INSTRUCTION,
      },
      ttsText: texts,
    };
  }

  return map;
}

/* ══════════════════════════════════════════════════════════════
 *  Helpers públicos
 * ══════════════════════════════════════════════════════════════ */

/**
 * Obtiene el texto TTS para una acción dada en un locale.
 */
export function getActionTTSText(actionId: ActionId, locale: string = 'es'): string {
  const lang = locale.split('-')[0]; // 'es-ES' → 'es'
  return ACTION_TTS[actionId]?.[lang] ?? ACTION_TTS[actionId]?.['es'] ?? actionId;
}

/**
 * Obtiene el texto de narración para un paso de ejecución.
 * Varía entre opciones para que suene más natural.
 */
export function getStepNarrationText(
  actionId: ActionId,
  stepIndex: number,
  locale: string = 'es',
): string {
  const lang = locale.split('-')[0];
  const variants = STEP_NARRATION[actionId]?.[lang] ?? STEP_NARRATION[actionId]?.['es'] ?? ['…'];

  return variants[stepIndex % variants.length];
}

/**
 * Obtiene el contador para narración secuencial ("uno… dos… tres…").
 */
export function getStepCounterText(stepIndex: number, locale: string = 'es'): string {
  const lang = locale.split('-')[0];
  const counters = STEP_COUNTERS[lang] ?? STEP_COUNTERS['es'];

  return stepIndex < counters.length
    ? counters[stepIndex]
    : `${stepIndex + 1}`;
}

/**
 * Obtiene el texto de feedback según el tipo de fallo.
 */
export function getFeedbackText(
  reason: string,
  locale: string = 'es',
): string {
  const lang = locale.split('-')[0];

  switch (reason) {
    case 'collision_border':
      return FEEDBACK_TTS.fail_border[lang as keyof typeof FEEDBACK_TTS.fail_border] ?? FEEDBACK_TTS.fail_border.es;
    case 'collision_obstacle':
      return FEEDBACK_TTS.fail_obstacle[lang as keyof typeof FEEDBACK_TTS.fail_obstacle] ?? FEEDBACK_TTS.fail_obstacle.es;
    case 'crossed_on_red':
      return FEEDBACK_TTS.fail_red_light[lang as keyof typeof FEEDBACK_TTS.fail_red_light] ?? FEEDBACK_TTS.fail_red_light.es;
    case 'goal_not_reached':
      return FEEDBACK_TTS.fail[lang as keyof typeof FEEDBACK_TTS.fail] ?? FEEDBACK_TTS.fail.es;
    case 'success':
      return FEEDBACK_TTS.success[lang as keyof typeof FEEDBACK_TTS.success] ?? FEEDBACK_TTS.success.es;
    default:
      return FEEDBACK_TTS.try_again[lang as keyof typeof FEEDBACK_TTS.try_again] ?? FEEDBACK_TTS.try_again.es;
  }
}

/**
 * Obtiene el texto de intro de un nivel.
 */
export function getLevelIntroText(levelId: string, locale: string = 'es'): string {
  const lang = locale.split('-')[0];
  const texts = LEVEL_INTROS[levelId];
  if (!texts) return '';
  return texts[lang] ?? texts['es'] ?? '';
}
