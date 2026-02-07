'use client';

interface WorldCardProps {
  icon: string;
  label: string;
  colorClass: string;
  unlocked: boolean;
  onClick: () => void;
}

/**
 * Tarjeta de un mundo en la pantalla Home.
 *
 * - Target grande (para dedos pequeños)
 * - Ícono grande + color de fondo temático
 * - Si está bloqueado, muestra candado y se atenúa
 */
export function WorldCard({
  icon,
  label,
  colorClass,
  unlocked,
  onClick,
}: WorldCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={!unlocked}
      aria-label={label}
      className={`
        flex flex-col items-center justify-center gap-2
        aspect-square rounded-[var(--radius-card)]
        ${colorClass}
        ${unlocked ? 'shadow-lg active:scale-95' : 'opacity-40 grayscale'}
        transition-all duration-200
        p-4
      `}
    >
      <span className="text-5xl" role="img" aria-hidden="true">
        {unlocked ? icon : '🔒'}
      </span>
      {/* Label solo visible en modo screen reader (sin texto visual para el niño) */}
      <span className="sr-only">{label}</span>
    </button>
  );
}
