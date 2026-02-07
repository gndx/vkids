/**
 * Entidades del mundo — lógica runtime para TrafficLight, BubbleZone, etc.
 *
 * Cada entidad tiene un estado mutable que el World Simulation
 * actualiza en cada tick. Las entidades no conocen la UI;
 * solo producen datos que el SceneViewport renderiza.
 */

import type { GridPosition, Direction } from '@/types/grid';
import type { EntityDefinition } from '@/types/level';
import type { RuntimeEntity, TrafficLightState } from './runner-types';

/* ══════════════════════════════════════════════════════════════
 *  Factory: crear RuntimeEntity desde LevelDefinition
 * ══════════════════════════════════════════════════════════════ */

/**
 * Crea las entidades runtime a partir de las definiciones del nivel.
 */
export function createRuntimeEntities(
  definitions: EntityDefinition[],
): RuntimeEntity[] {
  return definitions.map((def) => ({
    id: def.id,
    type: def.type,
    position: { ...def.position },
    direction: def.direction ?? 'up',
    sprite: def.sprite,
    state: def.initialState,
    props: { ...def.props },
  }));
}

/* ══════════════════════════════════════════════════════════════
 *  Semáforo (TrafficLight)
 * ══════════════════════════════════════════════════════════════ */

/**
 * Alterna el estado de un semáforo.
 * Retorna una nueva entidad (inmutable).
 */
export function toggleTrafficLight(entity: RuntimeEntity): RuntimeEntity {
  const currentState = entity.state as TrafficLightState;
  const newState: TrafficLightState = currentState === 'red' ? 'green' : 'red';

  return {
    ...entity,
    state: newState,
    props: { ...entity.props },
  };
}

/**
 * Verifica si un semáforo está en verde.
 */
export function isTrafficLightGreen(entity: RuntimeEntity): boolean {
  return entity.state === 'green';
}

/**
 * Obtiene el ciclo en ms de un semáforo.
 */
export function getTrafficLightCycleMs(entity: RuntimeEntity): number {
  return (entity.props.cycleMs as number) ?? 3000;
}

/**
 * Busca el semáforo más cercano al jugador (por columna en la misma fila ± 1).
 */
export function findNearestTrafficLight(
  entities: RuntimeEntity[],
  playerPosition: GridPosition,
): RuntimeEntity | undefined {
  return entities
    .filter((e) => e.type === 'traffic_light')
    .sort((a, b) => {
      const distA =
        Math.abs(a.position.col - playerPosition.col) +
        Math.abs(a.position.row - playerPosition.row);
      const distB =
        Math.abs(b.position.col - playerPosition.col) +
        Math.abs(b.position.row - playerPosition.row);
      return distA - distB;
    })[0];
}

/* ══════════════════════════════════════════════════════════════
 *  Zona de burbujas (BubbleZone)
 * ══════════════════════════════════════════════════════════════ */

/**
 * Agrega una burbuja a la zona. Retorna nueva entidad.
 */
export function addBubbleToZone(
  entity: RuntimeEntity,
  currentCount: number,
): RuntimeEntity {
  const maxBubbles = (entity.props.maxBubbles as number) ?? 10;
  const newCount = Math.min(currentCount + 1, maxBubbles);

  return {
    ...entity,
    state: newCount >= maxBubbles ? 'full' : 'filling',
    props: {
      ...entity.props,
      currentBubbles: newCount,
    },
  };
}

/* ══════════════════════════════════════════════════════════════
 *  NPC (perrito, etc.)
 * ══════════════════════════════════════════════════════════════ */

/**
 * Actualiza el estado del NPC según ítems creados.
 */
export function updateNpcState(
  entity: RuntimeEntity,
  createdItems: number,
): RuntimeEntity {
  const happyAt = (entity.props.happyAt as number) ?? 999;
  const isHappy = createdItems >= happyAt;

  return {
    ...entity,
    state: isHappy ? 'happy' : entity.state,
  };
}

/* ══════════════════════════════════════════════════════════════
 *  Target (objetivo)
 * ══════════════════════════════════════════════════════════════ */

/**
 * Marca el objetivo como alcanzado.
 */
export function markTargetReached(entity: RuntimeEntity): RuntimeEntity {
  return {
    ...entity,
    state: 'reached',
  };
}

/* ══════════════════════════════════════════════════════════════
 *  Helpers generales
 * ══════════════════════════════════════════════════════════════ */

/**
 * Actualiza una entidad por su ID en el array (inmutable).
 */
export function updateEntityById(
  entities: RuntimeEntity[],
  id: string,
  updater: (entity: RuntimeEntity) => RuntimeEntity,
): RuntimeEntity[] {
  return entities.map((e) => (e.id === id ? updater(e) : e));
}

/**
 * Obtiene una entidad por ID.
 */
export function getEntityById(
  entities: RuntimeEntity[],
  id: string,
): RuntimeEntity | undefined {
  return entities.find((e) => e.id === id);
}

/**
 * Obtiene todas las entidades de un tipo.
 */
export function getEntitiesByType(
  entities: RuntimeEntity[],
  type: RuntimeEntity['type'],
): RuntimeEntity[] {
  return entities.filter((e) => e.type === type);
}

/**
 * Obtiene la entidad en una posición dada.
 */
export function getEntityAtPosition(
  entities: RuntimeEntity[],
  position: GridPosition,
): RuntimeEntity | undefined {
  return entities.find(
    (e) => e.position.col === position.col && e.position.row === position.row,
  );
}

/**
 * Crea el estado inicial del jugador desde la definición del nivel.
 */
export function createInitialPlayerState(
  position: GridPosition,
  direction: Direction,
) {
  return {
    position: { ...position },
    direction,
    animation: 'idle' as const,
  };
}
