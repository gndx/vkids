'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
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
 * Muestra todos los niveles como tarjetas con nombre y descripción.
 * Desbloqueo progresivo: el primer nivel siempre disponible,
 * los demás se desbloquean al completar el anterior.
 */
export function LevelSelector({
  world,
  completedLevels = [],
}: LevelSelectorProps) {
  const router = useRouter();
  const tNames = useTranslations('LevelNames');
  const tDesc = useTranslations('LevelDescriptions');

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      {/* Lista de niveles */}
      <div className="flex flex-col gap-3 w-full">
        {world.levels.map((level, index) => {
          const isCompleted = completedLevels.includes(level.id);
          const isUnlocked =
            index === 0 ||
            completedLevels.includes(world.levels[index - 1].id);

          return (
            <LevelCard
              key={level.id}
              icon={level.icon}
              order={level.order}
              name={tNames(level.id)}
              description={tDesc(level.id)}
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
