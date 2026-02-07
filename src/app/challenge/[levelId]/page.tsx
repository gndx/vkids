import { notFound } from 'next/navigation';
import { getLevelById, worlds } from '@/modules/levels/level-catalog';
import { ChallengeScreen } from '@/components/Challenge';

interface ChallengePageProps {
  params: Promise<{ levelId: string }>;
}

/**
 * Página de un reto individual.
 * Ruta: /challenge/[levelId]
 */
export default async function Page({ params }: ChallengePageProps) {
  const { levelId } = await params;
  const level = getLevelById(levelId);

  if (!level) {
    notFound();
  }

  return <ChallengeScreen level={level} />;
}

/**
 * Genera las rutas estáticas para todos los niveles.
 */
export function generateStaticParams() {
  return worlds.flatMap((world) =>
    world.levels.map((level) => ({
      levelId: level.id,
    })),
  );
}
