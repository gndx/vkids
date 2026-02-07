'use client';

import { useRouter } from 'next/navigation';
import type { World } from '@/types/level';
import { LevelSelector } from '@/components/LevelSelector';

interface WorldPageProps {
  world: World;
}

/**
 * Client component para la página de un mundo.
 * Muestra el selector de niveles con un botón de volver.
 */
export function WorldPage({ world }: WorldPageProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center min-h-dvh p-4 safe-area-bottom">
      {/* Header con botón de volver */}
      <header className="flex items-center w-full max-w-md mb-6">
        <button
          onClick={() => router.push('/')}
          className="
            w-12 h-12 rounded-full
            flex items-center justify-center text-xl
            bg-foreground/5 active:scale-90
            transition-all duration-150
            touch-manipulation
          "
          aria-label="Volver al inicio"
        >
          ←
        </button>
      </header>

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
