/**
 * Módulo Runner — intérprete de bloques + animación del personaje.
 *
 * Exporta el motor completo de ejecución:
 * - RunnerEngine: clase principal con máquina de estados
 * - Interpreter: expansión y cursor del programa
 * - World Simulation: simulación del grid y entidades
 * - Entities: lógica de entidades runtime
 * - Tipos y eventos
 */

/* ── Runner State (máquina de estados) ────── */
export { RunnerStatus } from './runner-state';
export type { RunnerState } from './runner-state';
export { initialRunnerState } from './runner-state';

/* ── Runner Types (eventos, config, snapshots) */
export type {
  RunnerEventType,
  RunnerEvent,
  RunnerEventPayload,
  PlayerMovePayload,
  PlayerTurnPayload,
  BubbleCreatePayload,
  TrafficLightPayload,
  FailPayload,
  ErrorPayload,
  TrafficLightState,
  RuntimeEntity,
  PlayerState,
  PlayerAnimation,
  WorldSnapshot,
  RunnerConfig,
  RunnerEventListener,
  WorldSnapshotListener,
} from './runner-types';
export { DEFAULT_RUNNER_CONFIG } from './runner-types';

/* ── Runner Engine ────────────────────────── */
export { RunnerEngine, createRunnerEngine } from './runner-engine';

/* ── Interpreter ──────────────────────────── */
export {
  expandProgram,
  createCursor,
  getCurrentStep,
  advanceCursor,
  resetCursor,
  getCursorProgress,
  expandedIndexToBlockIndex,
  blockIndexToExpandedIndices,
} from './interpreter';
export type {
  ExpandedStep,
  ExpandedProgram,
  ProgramCursor,
} from './interpreter';

/* ── World Simulation ─────────────────────── */
export {
  createInitialSnapshot,
  processAction,
  evaluateEndOfProgram,
  toggleTrafficLightInWorld,
  isTrafficLightGreenInWorld,
  resetSnapshot,
} from './world-simulation';
export type { ActionResult } from './world-simulation';

/* ── Entities ─────────────────────────────── */
export {
  createRuntimeEntities,
  createInitialPlayerState,
  toggleTrafficLight,
  isTrafficLightGreen,
  findNearestTrafficLight,
  addBubbleToZone,
  updateNpcState,
  markTargetReached,
  updateEntityById,
  getEntityById,
  getEntitiesByType,
  getEntityAtPosition,
} from './entities';
