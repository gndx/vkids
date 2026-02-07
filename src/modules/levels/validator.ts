import type { LevelDefinition, World } from '@/types/level';
import { levelDefinitionSchema, worldSchema } from './schemas';

/**
 * Resultado de la validación de un nivel.
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  levelId: string;
}

/**
 * Valida un LevelDefinition contra el schema Zod.
 * Retorna errores descriptivos si hay problemas.
 */
export function validateLevel(level: LevelDefinition): ValidationResult {
  const result = levelDefinitionSchema.safeParse(level);

  if (result.success) {
    return { valid: true, errors: [], levelId: level.id };
  }

  const errors = result.error.issues.map((issue) => {
    const path = issue.path.join('.');
    return `[${level.id}] ${path}: ${issue.message}`;
  });

  return { valid: false, errors, levelId: level.id };
}

/**
 * Valida un World completo (incluye todos sus niveles).
 */
export function validateWorld(world: World): ValidationResult[] {
  const results: ValidationResult[] = [];

  // Validar el mundo en sí
  const worldResult = worldSchema.safeParse(world);
  if (!worldResult.success) {
    results.push({
      valid: false,
      errors: worldResult.error.issues.map(
        (i) => `[world:${world.id}] ${i.path.join('.')}: ${i.message}`,
      ),
      levelId: `world:${world.id}`,
    });
  }

  // Validar cada nivel individualmente (para errores más descriptivos)
  for (const level of world.levels) {
    results.push(validateLevel(level));
  }

  // Validar orden secuencial
  const orders = world.levels.map((l) => l.order);
  const expectedOrders = world.levels.map((_, i) => i + 1);
  if (JSON.stringify(orders) !== JSON.stringify(expectedOrders)) {
    results.push({
      valid: false,
      errors: [
        `[world:${world.id}] Los niveles deben tener order secuencial 1,2,3... Actual: ${orders.join(',')}`,
      ],
      levelId: `world:${world.id}:order`,
    });
  }

  // Validar IDs únicos
  const ids = world.levels.map((l) => l.id);
  const uniqueIds = new Set(ids);
  if (ids.length !== uniqueIds.size) {
    results.push({
      valid: false,
      errors: [
        `[world:${world.id}] Los IDs de niveles deben ser únicos`,
      ],
      levelId: `world:${world.id}:uniqueIds`,
    });
  }

  return results;
}

/**
 * Valida todos los mundos y retorna un resumen.
 */
export function validateAllWorlds(
  worlds: World[],
): { allValid: boolean; results: ValidationResult[] } {
  const results = worlds.flatMap(validateWorld);
  const allValid = results.every((r) => r.valid);
  return { allValid, results };
}
