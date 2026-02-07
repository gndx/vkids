'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { WorldCard } from './WorldCard';

/**
 * Selector de mundos — pantalla Home.
 *
 * Muestra los 3 mundos como tarjetas grandes con íconos.
 * El niño toca un mundo para entrar.
 * Solo el primer mundo está desbloqueado inicialmente.
 *
 * TODO (Fase 5): leer progreso de localStorage para desbloqueo real.
 */

const WORLDS = [
  { id: 'bedroom', icon: '🧸', colorClass: 'bg-world-bedroom', unlocked: true },
  { id: 'street', icon: '🚦', colorClass: 'bg-world-street', unlocked: true },
  { id: 'bubbles', icon: '🫧', colorClass: 'bg-world-bubbles', unlocked: true },
] as const;

export function WorldSelector() {
  const t = useTranslations('Worlds');
  const router = useRouter();

  return (
    <div className="grid grid-cols-3 gap-4 w-full">
      {WORLDS.map((world) => (
        <WorldCard
          key={world.id}
          icon={world.icon}
          label={t(world.id)}
          colorClass={world.colorClass}
          unlocked={world.unlocked}
          onClick={() => {
            if (world.unlocked) {
              router.push(`/world/${world.id}`);
            }
          }}
        />
      ))}
    </div>
  );
}
