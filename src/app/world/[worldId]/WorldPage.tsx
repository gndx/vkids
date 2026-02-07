'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import type { World } from '@/types/level';
import { LevelSelector } from '@/components/LevelSelector';

interface WorldPageProps {
  world: World;
}

/**
 * Client component para la página de un mundo.
 * Muestra el nombre del mundo, una descripción introductoria
 * y el selector de niveles con textos descriptivos.
 */
export function WorldPage({ world }: WorldPageProps) {
  const router = useRouter();
  const tWorlds = useTranslations('Worlds');
  const tPage = useTranslations('WorldPage');

  // Clave de intro dinámica según el mundo
  const introKey = `${world.id}Intro` as 'bedroomIntro' | 'streetIntro' | 'bubblesIntro';

  return (
    <div className="flex flex-col items-center min-h-dvh p-4 safe-area-bottom">
      {/* Header con botón de volver y nombre del mundo */}
      <header className="flex items-center w-full max-w-md mb-4 gap-3">
        <button
          onClick={() => router.push('/')}
          className="
            w-12 h-12 rounded-full shrink-0
            flex items-center justify-center text-xl
            bg-foreground/5 active:scale-90
            transition-all duration-150
            touch-manipulation
          "
          aria-label="Volver al inicio"
        >
          ←
        </button>
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-3xl" role="img" aria-hidden="true">
            {world.icon}
          </span>
          <h1 className="text-xl font-bold text-foreground truncate">
            {tWorlds(world.id as 'bedroom' | 'street' | 'bubbles')}
          </h1>
        </div>
      </header>

      {/* Descripción introductoria del mundo */}
      <div className="w-full max-w-md mb-6 px-1">
        <p className="text-sm text-foreground/60 leading-relaxed">
          {tPage(introKey)}
        </p>
      </div>

      {/* Etiqueta "Elige un nivel" */}
      <div className="w-full max-w-md mb-3 px-1">
        <p className="text-xs font-medium uppercase tracking-wide text-foreground/40">
          {tPage('selectLevel')}
        </p>
      </div>

      {/* Selector de niveles */}
      <main className="flex flex-col items-center gap-8 w-full max-w-md flex-1">
        <LevelSelector
          world={world}
          completedLevels={[]}
        />
      </main>
    </div>
  );
}
