'use client';

import { useEffect } from 'react';
import { GameUIState } from '@/modules/ui/ui-state';

interface FeedbackOverlayProps {
  uiState: GameUIState;
  /** Callback para cerrar el overlay (reset) */
  onDismiss: () => void;
  /** Auto-cerrar después de N ms (0 = no auto-cerrar) */
  autoDismissMs?: number;
}

/**
 * Overlay de feedback visual para éxito y fallo.
 *
 * - Éxito: confeti y animación alegre.
 * - Fallo: sacudida suave y pista visual.
 * - Sin texto, solo íconos y animaciones.
 * - Se cierra al tocar o después de un tiempo.
 */
export function FeedbackOverlay({
  uiState,
  onDismiss,
  autoDismissMs = 0,
}: FeedbackOverlayProps) {
  const isSuccess = uiState === GameUIState.SUCCESS;
  const isFail = uiState === GameUIState.FAIL;
  const visible = isSuccess || isFail;

  useEffect(() => {
    if (!visible || autoDismissMs <= 0) return;
    const timer = setTimeout(onDismiss, autoDismissMs);
    return () => clearTimeout(timer);
  }, [visible, autoDismissMs, onDismiss]);

  if (!visible) return null;

  return (
    <div
      className={`
        fixed inset-0 z-40 flex flex-col items-center justify-center
        ${isSuccess ? 'bg-accent-success/20' : 'bg-accent-danger/10'}
        backdrop-blur-[2px]
        animate-fade-in
      `}
      onClick={isFail ? onDismiss : undefined}
      role="alert"
    >
      {isSuccess && (
        <div className="flex flex-col items-center gap-4 animate-scale-in">
          {/* Confeti decorativo */}
          <div className="flex gap-2 text-4xl">
            <span className="animate-float" style={{ animationDelay: '0ms' }}>
              🎉
            </span>
            <span className="animate-float" style={{ animationDelay: '200ms' }}>
              ⭐
            </span>
            <span className="animate-float" style={{ animationDelay: '400ms' }}>
              🎉
            </span>
          </div>

          {/* Emoji grande central */}
          <span className="text-8xl animate-bounce">🥳</span>

          {/* Stickers de recompensa */}
          <div className="flex gap-3 text-3xl mt-2">
            <span className="animate-float" style={{ animationDelay: '100ms' }}>
              ⭐
            </span>
            <span className="animate-float" style={{ animationDelay: '300ms' }}>
              🌙
            </span>
            <span className="animate-float" style={{ animationDelay: '500ms' }}>
              🌈
            </span>
          </div>
        </div>
      )}

      {isFail && (
        <div className="flex flex-col items-center gap-4 animate-shake">
          <span className="text-7xl">🤔</span>
          {/* Ícono de "vuelve a intentar" */}
          <span className="text-4xl animate-pulse">🔄</span>
        </div>
      )}
    </div>
  );
}
