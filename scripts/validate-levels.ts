/**
 * Script de validación de niveles.
 *
 * Ejecuta: npx tsx scripts/validate-levels.ts
 *
 * Valida todos los LevelDefinition contra los schemas Zod
 * y reporta errores de forma clara.
 */

import { worlds } from '../src/modules/levels/level-catalog';
import { validateAllWorlds } from '../src/modules/levels/validator';

console.log('🔍 Validando niveles de "Misiones de Lógica"...\n');

const { allValid, results } = validateAllWorlds(worlds);

// Resumen por mundo
for (const world of worlds) {
  const worldResults = results.filter((r) =>
    r.levelId.startsWith(world.id) || r.levelId.startsWith(`world:${world.id}`),
  );
  const valid = worldResults.filter((r) => r.valid).length;
  const total = worldResults.length;
  const icon = worldResults.every((r) => r.valid) ? '✅' : '❌';

  console.log(
    `${icon} ${world.icon} ${world.name}: ${valid}/${total} validaciones OK (${world.levels.length} niveles)`,
  );
}

// Errores detallados
const errors = results.filter((r) => !r.valid);
if (errors.length > 0) {
  console.log('\n⚠️  Errores encontrados:\n');
  for (const result of errors) {
    for (const error of result.errors) {
      console.log(`  ❌ ${error}`);
    }
  }
}

console.log(
  `\n${allValid ? '🎉 ¡Todos los niveles son válidos!' : '💥 Hay errores que corregir.'}`,
);
console.log(
  `📊 Total: ${worlds.reduce((s, w) => s + w.levels.length, 0)} niveles en ${worlds.length} mundos`,
);

process.exit(allValid ? 0 : 1);
