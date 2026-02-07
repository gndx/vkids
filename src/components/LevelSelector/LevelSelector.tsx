'use client';

import { useRouter } from 'next/navigation';
import type { World } from '@/types/level';
import { LevelCard } from './LevelCard';

interface LevelSelectorProps {
  world: World;
  /** IDs de niveles completados */
  completedLevels?: string[];
}

/**
 * Selector de niveles dentro de un mundo.
 *
 * - Muestra todos los niveles del mundo como tarjetas.
 * - Desbloqueo progresivo: el primer nivel siempre disponible,
 *   los demás se desbloquean al completar el anterior.
 * - Solo íconos, sin texto para el niño.
 */
export function LevelSelector({
  world,
  completedLevels = [],
}: LevelSelectorProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {/* Ícono del mundo */}
      <div className="flex flex-col items-center gap-2">
        <span className="text-6xl" role="img" aria-hidden="true">
          {world.icon}
        </span>
        <span className="sr-only">{world.name}</span>
      </div>

      {/* Grid de niveles */}
      <div className="flex flex-wrap justify-center gap-4">
        {world.levels.map((level, index) => {
          const isCompleted = completedLevels.includes(level.id);
          // Desbloqueado si es el primero o si el anterior fue completado
          const isUnlocked =
            index === 0 ||
            completedLevels.includes(world.levels[index - 1].id);

          return (
            <LevelCard
              key={level.id}
              icon={level.icon}
              order={level.order}
              unlocked={isUnlocked}
              completed={isCompleted}
              onClick={() => {
                if (isUnlocked) {
                  router.push(`/challenge/${level.id}`);
                }
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
