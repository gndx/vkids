/**
 * Tipos del Runner — eventos, estado del mundo y entidades runtime.
 *
 * El Runner interpreta la secuencia de bloques del niño y produce
 * una serie de eventos que la UI consume para animar al personaje
 * y las entidades del escenario de forma determinista.
 */

import type { ActionId } from '@/types/actions';
import type { GridPosition, Direction } from '@/types/grid';

/* ══════════════════════════════════════════════════════════════
 *  Eventos emitidos por el Runner
 * ══════════════════════════════════════════════════════════════ */

/**
 * Tipo de evento emitido durante la ejecución.
 */
export type RunnerEventType =
  | 'step_start'
  | 'step_end'
  | 'action_execute'
  | 'entity_update'
  | 'player_move'
  | 'player_turn'
  | 'player_idle'
  | 'bubble_create'
  | 'traffic_light_change'
  | 'wait_start'
  | 'wait_end'
  | 'success'
  | 'fail'
  | 'error'
  | 'reset';

/**
 * Evento emitido por el Runner.
 */
export interface RunnerEvent {
  type: RunnerEventType;
  /** Índice del paso actual en el programa expandido */
  stepIndex: number;
  /** Índice del bloque original en el programa del niño */
  originalBlockIndex: number;
  /** Acción que se está ejecutando */
  actionId?: ActionId;
  /** Datos extra del evento */
  payload?: RunnerEventPayload;
  /** Timestamp del evento */
  timestamp: number;
}

/**
 * Payload variable según el tipo de evento.
 */
export type RunnerEventPayload =
  | PlayerMovePayload
  | PlayerTurnPayload
  | BubbleCreatePayload
  | TrafficLightPayload
  | FailPayload
  | ErrorPayload
  | Record<string, unknown>;

export interface PlayerMovePayload {
  from: GridPosition;
  to: GridPosition;
  direction: Direction;
  blocked: boolean;
}

export interface PlayerTurnPayload {
  from: Direction;
  to: Direction;
}

export interface BubbleCreatePayload {
  totalBubbles: number;
}

export interface TrafficLightPayload {
  entityId: string;
  previousState: TrafficLightState;
  newState: TrafficLightState;
}

export interface FailPayload {
  reason: 'collision_border' | 'collision_obstacle' | 'goal_not_reached' | 'crossed_on_red';
  failedAtStep: number;
  /** Índice del bloque original que causó el fallo */
  failedAtBlock: number;
}

export interface ErrorPayload {
  message: string;
}

/* ══════════════════════════════════════════════════════════════
 *  Estado de entidades runtime
 * ══════════════════════════════════════════════════════════════ */

/**
 * Estado del semáforo.
 */
export type TrafficLightState = 'red' | 'green';

/**
 * Estado runtime de una entidad en el mundo.
 */
export interface RuntimeEntity {
  id: string;
  type: 'player' | 'target' | 'traffic_light' | 'bubble_zone' | 'npc' | 'item';
  position: GridPosition;
  direction: Direction;
  /** Sprite/ícono visual de la entidad */
  sprite: string;
  /** Estado actual (para sprites/animaciones) */
  state: string;
  /** Propiedades dinámicas */
  props: Record<string, unknown>;
}

/**
 * Estado del jugador durante la simulación.
 */
export interface PlayerState {
  position: GridPosition;
  direction: Direction;
  /** Estado de animación: idle, walking, turning, blowing, waiting, celebrating, sad */
  animation: PlayerAnimation;
}

export type PlayerAnimation =
  | 'idle'
  | 'walking'
  | 'turning'
  | 'blowing'
  | 'waiting'
  | 'looking'
  | 'celebrating'
  | 'sad';

/* ══════════════════════════════════════════════════════════════
 *  Estado completo del mundo durante la simulación
 * ══════════════════════════════════════════════════════════════ */

/**
 * Snapshot completo del mundo en un momento dado.
 * Es inmutable — cada tick produce un nuevo WorldSnapshot.
 */
export interface WorldSnapshot {
  /** Estado del jugador */
  player: PlayerState;
  /** Estado de todas las entidades */
  entities: RuntimeEntity[];
  /** Ítems creados (burbujas, etc.) */
  createdItems: number;
  /** Paso actual en el programa expandido */
  currentStep: number;
  /** Bloque original en ejecución */
  currentBlock: number;
  /** ¿Se completó con éxito? */
  success: boolean;
  /** ¿Falló? */
  failed: boolean;
  /** Razón de fallo si aplica */
  failReason?: FailPayload['reason'];
  /** Índice del bloque original que falló */
  failedAtBlock: number;
  /** Timestamp */
  timestamp: number;
}

/* ══════════════════════════════════════════════════════════════
 *  Configuración del Runner
 * ══════════════════════════════════════════════════════════════ */

/**
 * Opciones de configuración del Runner engine.
 */
export interface RunnerConfig {
  /** Milisegundos entre cada paso de ejecución */
  stepDelayMs: number;
  /** Milisegundos de la animación de movimiento */
  moveAnimationMs: number;
  /** Milisegundos de la animación de giro */
  turnAnimationMs: number;
  /** Milisegundos que dura WAIT / LOOK */
  waitDurationMs: number;
  /** Milisegundos del ciclo del semáforo (rojo→verde) */
  trafficLightCycleMs: number;
  /** Milisegundos de delay antes del primer paso */
  initialDelayMs: number;
}

/**
 * Configuración por defecto del Runner.
 * Pensada para niños: ritmo lento, animaciones claras.
 */
export const DEFAULT_RUNNER_CONFIG: RunnerConfig = {
  stepDelayMs: 600,
  moveAnimationMs: 400,
  turnAnimationMs: 300,
  waitDurationMs: 800,
  trafficLightCycleMs: 3000,
  initialDelayMs: 500,
};

/* ══════════════════════════════════════════════════════════════
 *  Callback types
 * ══════════════════════════════════════════════════════════════ */

/**
 * Listener para eventos del Runner.
 */
export type RunnerEventListener = (event: RunnerEvent) => void;

/**
 * Listener para snapshots del mundo (cada tick).
 */
export type WorldSnapshotListener = (snapshot: WorldSnapshot) => void;
