'use client';

import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { WorldCard } from './WorldCard';

/**
 * Selector de mundos — pantalla Home.
 *
 * Muestra los 3 mundos como tarjetas con ícono, nombre y descripción.
 *
 * TODO (Fase 5): leer progreso de localStorage para desbloqueo real.
 */

const WORLDS = [
  { id: 'bedroom', icon: '🧸', colorClass: 'bg-world-bedroom', descKey: 'bedroomDesc', unlocked: true },
  { id: 'street', icon: '🚦', colorClass: 'bg-world-street', descKey: 'streetDesc', unlocked: true },
  { id: 'bubbles', icon: '🫧', colorClass: 'bg-world-bubbles', descKey: 'bubblesDesc', unlocked: true },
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
          description={t(world.descKey)}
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
