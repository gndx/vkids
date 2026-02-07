import type { LevelDefinition, World } from '@/types/level';

/**
 * Mundos disponibles en el juego.
 * Cada mundo agrupa niveles temáticos.
 */
export const worlds: World[] = [
  {
    id: 'bedroom',
    icon: '🧸',
    name: 'Habitación',
    levels: [],
  },
  {
    id: 'street',
    icon: '🚦',
    name: 'Calle',
    levels: [],
  },
  {
    id: 'bubbles',
    icon: '🫧',
    name: 'Burbujas',
    levels: [],
  },
];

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
