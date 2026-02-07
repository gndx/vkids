/**
 * World Simulation — simulación del grid con entidades interactivas.
 *
 * Mantiene el estado del mundo (jugador, entidades, ítems creados)
 * y procesa acciones para producir nuevos WorldSnapshots.
 *
 * El World es inmutable: cada acción produce un nuevo snapshot.
 * Esto facilita el replay, debug y animación determinista.
 */

import type { ActionId } from '@/types/actions';
import type { LevelDefinition } from '@/types/level';
import { moveInDirection, turnLeft, turnRight, positionsEqual } from '@/types/grid';

import type {
  WorldSnapshot,
  PlayerState,
  FailPayload,
} from './runner-types';

import {
  createRuntimeEntities,
  createInitialPlayerState,
  toggleTrafficLight,
  isTrafficLightGreen,
  findNearestTrafficLight,
  addBubbleToZone,
  updateNpcState,
  markTargetReached,
  updateEntityById,
  getEntitiesByType,
} from './entities';

/* ══════════════════════════════════════════════════════════════
 *  World Simulation
 * ══════════════════════════════════════════════════════════════ */

/**
 * Resultado de procesar una acción en el mundo.
 */
export interface ActionResult {
  /** Nuevo snapshot del mundo */
  snapshot: WorldSnapshot;
  /** ¿El jugador se movió? (para animación) */
  playerMoved: boolean;
  /** ¿El jugador giró? (para animación) */
  playerTurned: boolean;
  /** ¿Se creó una burbuja? */
  bubbleCreated: boolean;
  /** ¿Hubo colisión/fallo? */
  blocked: boolean;
  /** Razón del bloqueo */
  blockReason?: FailPayload['reason'];
  /** ¿Está esperando un evento externo (semáforo)? */
  waiting: boolean;
  /** ID de entidad actualizada (semáforo, etc.) */
  updatedEntityId?: string;
}

/**
 * Crea el snapshot inicial del mundo a partir de la definición del nivel.
 */
export function createInitialSnapshot(level: LevelDefinition): WorldSnapshot {
  return {
    player: createInitialPlayerState(level.playerStart, level.playerStartDirection),
    entities: createRuntimeEntities(level.scene.entities),
    createdItems: 0,
    currentStep: -1,
    currentBlock: -1,
    success: false,
    failed: false,
    failedAtBlock: -1,
    timestamp: Date.now(),
  };
}

/**
 * Procesa una acción sobre el estado actual del mundo.
 *
 * Retorna un ActionResult con el nuevo snapshot y metadata
 * sobre lo que ocurrió (para que el runner emita eventos).
 */
export function processAction(
  level: LevelDefinition,
  currentSnapshot: WorldSnapshot,
  actionId: ActionId,
  stepIndex: number,
  blockIndex: number,
): ActionResult {
  const { gridSize, obstacles, goal } = level;
  const player = { ...currentSnapshot.player };
  let entities = [...currentSnapshot.entities];
  let createdItems = currentSnapshot.createdItems;

  let playerMoved = false;
  let playerTurned = false;
  let bubbleCreated = false;
  let blocked = false;
  let blockReason: FailPayload['reason'] | undefined;
  let waiting = false;
  let updatedEntityId: string | undefined;

  switch (actionId) {
    /* ── Movimiento ─────────────────────────── */
    case 'MOVE': {
      const nextPos = moveInDirection(player.position, player.direction);

      // Colisión con bordes
      if (
        nextPos.col < 0 ||
        nextPos.col >= gridSize.cols ||
        nextPos.row < 0 ||
        nextPos.row >= gridSize.rows
      ) {
        blocked = true;
        blockReason = 'collision_border';
        player.animation = 'sad';
        break;
      }

      // Colisión con obstáculos
      if (obstacles.some((o) => positionsEqual(o, nextPos))) {
        blocked = true;
        blockReason = 'collision_obstacle';
        player.animation = 'sad';
        break;
      }

      player.position = nextPos;
      player.animation = 'walking';
      playerMoved = true;
      break;
    }

    /* ── Giros ─────────────────────────────── */
    case 'TURN_LEFT': {
      const newDir = turnLeft(player.direction);
      player.direction = newDir;
      player.animation = 'turning';
      playerTurned = true;
      break;
    }

    case 'TURN_RIGHT': {
      const newDir = turnRight(player.direction);
      player.direction = newDir;
      player.animation = 'turning';
      playerTurned = true;
      break;
    }

    /* ── Esperar (genérico) ─────────────────── */
    case 'WAIT': {
      player.animation = 'waiting';
      break;
    }

    /* ── Mirar (observar semáforo) ──────────── */
    case 'LOOK': {
      player.animation = 'looking';
      break;
    }

    /* ── Esperar verde (condición encapsulada) ─ */
    case 'WAIT_GREEN': {
      const trafficLight = findNearestTrafficLight(entities, player.position);

      if (trafficLight) {
        if (isTrafficLightGreen(trafficLight)) {
          // Ya está verde, se puede continuar
          player.animation = 'idle';
        } else {
          // Necesita esperar — el runner manejará el ciclo
          player.animation = 'waiting';
          waiting = true;
          updatedEntityId = trafficLight.id;
        }
      } else {
        // No hay semáforo — tratar como WAIT simple
        player.animation = 'waiting';
      }
      break;
    }

    /* ── Soplar burbuja ─────────────────────── */
    case 'BLOW': {
      createdItems++;
      bubbleCreated = true;
      player.animation = 'blowing';

      // Actualizar bubble_zone
      const bubbleZones = getEntitiesByType(entities, 'bubble_zone');
      if (bubbleZones.length > 0) {
        entities = updateEntityById(entities, bubbleZones[0].id, (e) =>
          addBubbleToZone(e, createdItems),
        );
        updatedEntityId = bubbleZones[0].id;
      }

      // Actualizar NPCs
      const npcs = getEntitiesByType(entities, 'npc');
      for (const npc of npcs) {
        entities = updateEntityById(entities, npc.id, (e) =>
          updateNpcState(e, createdItems),
        );
      }
      break;
    }

    /* ── Otros (GRAB, DROP — futuras fases) ── */
    default:
      player.animation = 'idle';
      break;
  }

  // Evaluar éxito
  let success = false;
  if (!blocked) {
    success = evaluateGoal(goal, player, createdItems);
  }

  // Si hay éxito, actualizar entidades (target → reached)
  if (success) {
    player.animation = 'celebrating';
    const targets = getEntitiesByType(entities, 'target');
    for (const target of targets) {
      entities = updateEntityById(entities, target.id, markTargetReached);
    }
  }

  const snapshot: WorldSnapshot = {
    player,
    entities,
    createdItems,
    currentStep: stepIndex,
    currentBlock: blockIndex,
    success,
    failed: blocked,
    failReason: blockReason,
    failedAtBlock: blocked ? blockIndex : -1,
    timestamp: Date.now(),
  };

  return {
    snapshot,
    playerMoved,
    playerTurned,
    bubbleCreated,
    blocked,
    blockReason,
    waiting,
    updatedEntityId,
  };
}

/**
 * Procesa el cambio de semáforo (toggle).
 * Se llama cuando el runner necesita ciclar el semáforo.
 */
export function toggleTrafficLightInWorld(
  snapshot: WorldSnapshot,
  trafficLightId: string,
): WorldSnapshot {
  return {
    ...snapshot,
    entities: updateEntityById(snapshot.entities, trafficLightId, toggleTrafficLight),
    timestamp: Date.now(),
  };
}

/**
 * Verifica si el semáforo especificado está en verde.
 */
export function isTrafficLightGreenInWorld(
  snapshot: WorldSnapshot,
  trafficLightId: string,
): boolean {
  const entity = snapshot.entities.find((e) => e.id === trafficLightId);
  if (!entity) return true; // Sin semáforo → siempre verde
  return isTrafficLightGreen(entity);
}

/* ══════════════════════════════════════════════════════════════
 *  Evaluación del objetivo
 * ══════════════════════════════════════════════════════════════ */

/**
 * Evalúa si el objetivo del nivel se ha cumplido.
 */
function evaluateGoal(
  goal: LevelDefinition['goal'],
  player: PlayerState,
  createdItems: number,
): boolean {
  switch (goal.type) {
    case 'reach_target':
      return goal.targetPosition
        ? positionsEqual(player.position, goal.targetPosition)
        : false;

    case 'create_items':
      return goal.requiredCount ? createdItems >= goal.requiredCount : false;

    case 'survive':
      // En "survive" el éxito se evalúa al final del programa
      return true;

    default:
      return false;
  }
}

/**
 * Evalúa si al terminar el programa (sin éxito previo) hubo fallo.
 * Retorna el snapshot con el fallo marcado.
 */
export function evaluateEndOfProgram(
  level: LevelDefinition,
  snapshot: WorldSnapshot,
  lastBlockIndex: number,
): WorldSnapshot {
  if (snapshot.success || snapshot.failed) return snapshot;

  // El programa terminó sin alcanzar el objetivo
  return {
    ...snapshot,
    failed: true,
    failReason: 'goal_not_reached',
    failedAtBlock: lastBlockIndex,
    player: {
      ...snapshot.player,
      animation: 'sad',
    },
    timestamp: Date.now(),
  };
}

/**
 * Resetea el snapshot a la posición inicial del nivel.
 * Conserva el programa (soft reset).
 */
export function resetSnapshot(level: LevelDefinition): WorldSnapshot {
  return createInitialSnapshot(level);
}
