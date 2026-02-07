import { notFound } from 'next/navigation';
import { getWorldById } from '@/modules/levels/level-catalog';
import { WorldPage } from './WorldPage';

interface WorldPageProps {
  params: Promise<{ worldId: string }>;
}

/**
 * Página de selección de niveles de un mundo.
 * Ruta: /world/[worldId]
 */
export default async function Page({ params }: WorldPageProps) {
  const { worldId } = await params;
  const world = getWorldById(worldId);

  if (!world) {
    notFound();
  }

  return <WorldPage world={world} />;
}

/**
 * Genera las rutas estáticas para los mundos.
 */
export function generateStaticParams() {
  return [
    { worldId: 'bedroom' },
    { worldId: 'street' },
    { worldId: 'bubbles' },
  ];
}
