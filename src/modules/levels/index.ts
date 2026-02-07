/**
 * Módulo de niveles — definiciones, catálogo, validación y utilidades.
 *
 * Exporta todo lo necesario para trabajar con niveles:
 * - Catálogo de mundos y niveles
 * - Niveles individuales por mundo
 * - Schemas Zod para validación runtime
 * - Validador de niveles
 */

// Catálogo y helpers
export {
  worlds,
  totalLevels,
  getLevelById,
  getWorldById,
  getNextLevel,
  getAllowedActionsForLevel,
  getLevelsForWorld,
} from './level-catalog';

// Niveles por mundo
export { bedroomLevels } from './worlds/bedroom';
export { streetLevels } from './worlds/street';
export { bubblesLevels } from './worlds/bubbles';

// Validación
export { levelDefinitionSchema, worldSchema } from './schemas';
export { validateLevel, validateWorld, validateAllWorlds } from './validator';
export type { ValidationResult } from './validator';
