'use client';

interface WorldCardProps {
  icon: string;
  label: string;
  description: string;
  colorClass: string;
  unlocked: boolean;
  onClick: () => void;
}

/**
 * Tarjeta de un mundo en la pantalla Home.
 *
 * Muestra ícono, nombre visible y descripción breve.
 * Si está bloqueado, muestra candado y se atenúa.
 */
export function WorldCard({
  icon,
  label,
  description,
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
        flex flex-col items-center justify-start gap-2
        rounded-(--radius-card)
        ${colorClass}
        ${unlocked ? 'shadow-lg active:scale-[0.97]' : 'opacity-40 grayscale'}
        transition-all duration-200
        p-4 text-center
      `}
    >
      <span className="text-4xl" role="img" aria-hidden="true">
        {unlocked ? icon : '🔒'}
      </span>
      <span className="text-sm font-semibold text-foreground/90 leading-tight">
        {label}
      </span>
      <span className="text-[11px] text-foreground/50 leading-snug line-clamp-3">
        {description}
      </span>
    </button>
  );
}
