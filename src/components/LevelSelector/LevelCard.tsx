'use client';

interface LevelCardProps {
  /** Ícono del nivel */
  icon: string;
  /** Número del nivel (1-based) */
  order: number;
  /** Nombre del nivel */
  name: string;
  /** Descripción breve del nivel */
  description: string;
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
 * Muestra ícono, nombre del nivel y descripción breve en texto.
 * Si completado: muestra estrella. Si bloqueado: muestra candado.
 */
export function LevelCard({
  icon,
  order,
  name,
  description,
  unlocked,
  completed,
  onClick,
}: LevelCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={!unlocked}
      className={`
        relative flex items-start gap-3 w-full text-left
        p-3 rounded-(--radius-card)
        ${unlocked ? 'bg-white/50 dark:bg-white/10 shadow-md active:scale-[0.98]' : 'bg-white/20 dark:bg-white/5 opacity-40 grayscale'}
        transition-all duration-200
        touch-manipulation
      `}
      aria-label={`Nivel ${order}: ${name}`}
    >
      {/* Ícono */}
      <div className="flex flex-col items-center justify-center w-12 h-12 rounded-xl bg-foreground/5 shrink-0">
        <span className="text-2xl" role="img" aria-hidden="true">
          {unlocked ? icon : '🔒'}
        </span>
      </div>

      {/* Textos */}
      <div className="flex flex-col gap-0.5 min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-foreground/40">
            {order}
          </span>
          <span className="text-sm font-semibold text-foreground/90 truncate">
            {name}
          </span>
        </div>
        <span className="text-xs text-foreground/50 leading-snug line-clamp-2">
          {description}
        </span>
      </div>

      {/* Indicador de completado */}
      {completed && (
        <span className="absolute top-2 right-2 text-base">⭐</span>
      )}
    </button>
  );
}
