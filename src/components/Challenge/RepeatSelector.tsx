'use client';

import { useState } from 'react';

interface RepeatSelectorProps {
  /** Valor actual de repeticiones */
  currentCount: number;
  /** Mínimo de repeticiones */
  min?: number;
  /** Máximo de repeticiones */
  max?: number;
  /** Callback cuando cambia el valor */
  onChange: (count: number) => void;
  /** Callback para cerrar el selector */
  onClose: () => void;
}

/**
 * Selector visual de cantidad de repeticiones.
 *
 * Muestra puntos (•, ••, •••, ••••, •••••) en lugar de números.
 * El niño toca la cantidad que quiere.
 * Diseñado para entender sin leer.
 */
export function RepeatSelector({
  currentCount,
  min = 2,
  max = 5,
  onChange,
  onClose,
}: RepeatSelectorProps) {
  const [selected, setSelected] = useState(currentCount);

  const options = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div
        className="
          bg-background rounded-(--radius-card) p-6
          shadow-2xl border-4 border-violet-300
          flex flex-col items-center gap-6
          max-w-sm w-full mx-4
          animate-scale-in
        "
      >
        {/* Ícono de repetir */}
        <span className="text-5xl">🔁</span>

        {/* Opciones de cantidad (puntos) */}
        <div className="flex gap-3 flex-wrap justify-center">
          {options.map((count) => (
            <button
              key={count}
              onClick={() => setSelected(count)}
              className={`
                w-16 h-16 rounded-(--radius-block)
                flex items-center justify-center
                text-xl font-bold
                transition-all duration-150
                touch-manipulation
                ${
                  selected === count
                    ? 'bg-violet-500 text-white scale-110 shadow-lg ring-4 ring-violet-300'
                    : 'bg-violet-100 text-violet-700 hover:bg-violet-200'
                }
              `}
              aria-label={`Repetir ${count} veces`}
            >
              {/* Representación visual con puntos */}
              <span className="flex flex-wrap justify-center gap-0.5">
                {Array.from({ length: count }).map((_, i) => (
                  <span
                    key={i}
                    className={`
                      w-2.5 h-2.5 rounded-full
                      ${selected === count ? 'bg-white' : 'bg-violet-500'}
                    `}
                  />
                ))}
              </span>
            </button>
          ))}
        </div>

        {/* Botones confirmar / cancelar */}
        <div className="flex gap-4">
          <button
            onClick={onClose}
            className="
              w-14 h-14 rounded-full
              flex items-center justify-center text-2xl
              bg-stone-200 active:scale-90
              transition-all duration-150
              touch-manipulation
            "
            aria-label="Cancelar"
          >
            ✕
          </button>
          <button
            onClick={() => {
              onChange(selected);
              onClose();
            }}
            className="
              w-14 h-14 rounded-full
              flex items-center justify-center text-2xl
              bg-violet-500 text-white active:scale-90
              shadow-lg
              transition-all duration-150
              touch-manipulation
            "
            aria-label="Confirmar"
          >
            ✓
          </button>
        </div>
      </div>
    </div>
  );
}
