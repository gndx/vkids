'use client';

interface LevelCardProps {
  /** Ícono del nivel */
  icon: string;
  /** Número del nivel (1-based) */
  order: number;
  /** ¿Está desbloqueado? */
  unlocked: boolean;
  /** ¿Fue completado? */
  completed: boolean;
  /** Callback al tocar */
  onClick: () => void;
}

/**
 * Tarjeta de un nivel dentro de un mundo.
 *
 * - Ícono grande, sin texto.
 * - Si completado: muestra estrella.
 * - Si bloqueado: muestra candado.
 */
export function LevelCard({
  icon,
  order,
  unlocked,
  completed,
  onClick,
}: LevelCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={!unlocked}
      className={`
        relative flex flex-col items-center justify-center
        w-20 h-20 rounded-(--radius-card)
        ${unlocked ? 'bg-white/50 shadow-lg active:scale-95' : 'bg-white/20 opacity-40 grayscale'}
        transition-all duration-200
        touch-manipulation
      `}
      aria-label={`Nivel ${order}`}
    >
      <span className="text-3xl" role="img" aria-hidden="true">
        {unlocked ? icon : '🔒'}
      </span>

      {/* Indicador de completado */}
      {completed && (
        <span className="absolute -top-1 -right-1 text-lg">⭐</span>
      )}

      {/* Número del nivel (puntos visuales en lugar de número) */}
      <div className="flex gap-0.5 mt-1">
        {Array.from({ length: Math.min(order, 5) }).map((_, i) => (
          <span
            key={i}
            className={`
              w-1.5 h-1.5 rounded-full
              ${completed ? 'bg-accent-warning' : unlocked ? 'bg-foreground/40' : 'bg-foreground/15'}
            `}
          />
        ))}
      </div>

      {/* sr-only label */}
      <span className="sr-only">Nivel {order}</span>
    </button>
  );
}
