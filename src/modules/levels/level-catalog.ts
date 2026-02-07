import type { LevelDefinition, World } from '@/types/level';
import { bedroomLevels } from './worlds/bedroom';
import { streetLevels } from './worlds/street';
import { bubblesLevels } from './worlds/bubbles';

/**
 * Mundos disponibles en el juego.
 * Cada mundo agrupa niveles temáticos.
 */
export const worlds: World[] = [
  {
    id: 'bedroom',
    icon: '🧸',
    name: 'Habitación',
    themeColor: 'bg-world-bedroom',
    levels: bedroomLevels,
  },
  {
    id: 'street',
    icon: '🚦',
    name: 'Calle',
    themeColor: 'bg-world-street',
    levels: streetLevels,
  },
  {
    id: 'bubbles',
    icon: '🫧',
    name: 'Burbujas',
    themeColor: 'bg-world-bubbles',
    levels: bubblesLevels,
  },
];

/**
 * Total de niveles en todo el juego.
 */
export const totalLevels = worlds.reduce(
  (sum, world) => sum + world.levels.length,
  0,
);

/**
 * Obtiene un nivel por su ID buscando en todos los mundos.
 */
export function getLevelById(levelId: string): LevelDefinition | undefined {
  for (const world of worlds) {
    const level = world.levels.find((l) => l.id === levelId);
    if (level) return level;
  }
  return undefined;
}

/**
 * Obtiene un mundo por su ID.
 */
export function getWorldById(worldId: string): World | undefined {
  return worlds.find((w) => w.id === worldId);
}

/**
 * Obtiene el siguiente nivel después del dado (en el mismo mundo).
 * Retorna undefined si es el último nivel del mundo.
 */
export function getNextLevel(levelId: string): LevelDefinition | undefined {
  for (const world of worlds) {
    const index = world.levels.findIndex((l) => l.id === levelId);
    if (index !== -1 && index < world.levels.length - 1) {
      return world.levels[index + 1];
    }
  }
  return undefined;
}

/**
 * Obtiene todos los bloques permitidos para un nivel dado.
 */
export function getAllowedActionsForLevel(levelId: string) {
  const level = getLevelById(levelId);
  if (!level) return [];
  return level.allowedActions;
}

/**
 * Obtiene todos los niveles de un mundo dado.
 */
export function getLevelsForWorld(worldId: string): LevelDefinition[] {
  const world = getWorldById(worldId);
  return world?.levels ?? [];
}
