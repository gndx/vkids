'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { ParentInstructions } from '@/types/level';

interface ParentGuideProps {
  instructions: ParentInstructions;
}

/**
 * Guía colapsable para padres/tutores.
 *
 * Muestra instrucciones en texto claro y fácil de leer
 * para que un adulto pueda ayudar al niño durante el reto.
 *
 * Se activa con un botón discreto y se despliega como panel
 * deslizante desde abajo. Usa traducciones para los labels.
 */
export function ParentGuide({ instructions }: ParentGuideProps) {
  const [isOpen, setIsOpen] = useState(false);
  const t = useTranslations('ParentGuide');

  return (
    <>
      {/* ── Botón toggle discreto ── */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="
          fixed bottom-4 right-4 z-40
          h-8 px-3 rounded-full
          bg-foreground/10 backdrop-blur-sm
          flex items-center justify-center gap-1.5
          text-[11px] font-medium text-foreground/60
          active:scale-95
          transition-all duration-200
          touch-manipulation
          shadow-md
        "
        aria-label={isOpen ? t('hideGuide') : t('showGuide')}
      >
        {isOpen ? t('hideGuide') : t('showGuide')}
      </button>

      {/* ── Panel deslizante ── */}
      <div
        className={`
          fixed inset-x-0 bottom-0 z-30
          transform transition-transform duration-300 ease-out
          ${isOpen ? 'translate-y-0' : 'translate-y-full'}
        `}
      >
        <div
          className="
            mx-3 mb-3 p-5 rounded-2xl
            bg-white/95 dark:bg-neutral-900/95
            backdrop-blur-md shadow-2xl
            border border-neutral-200 dark:border-neutral-700
            max-h-[70dvh] overflow-y-auto
            text-sm leading-relaxed
          "
        >
          {/* Título */}
          <h3 className="text-base font-semibold text-neutral-800 dark:text-neutral-100 mb-4">
            {t('title')}
          </h3>

          {/* Concepto */}
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400 mb-1">
              {t('conceptLabel')}
            </p>
            <p className="text-neutral-700 dark:text-neutral-300">
              {instructions.concept}
            </p>
          </div>

          {/* Cómo guiarlo */}
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400 mb-1">
              {t('howToLabel')}
            </p>
            <p className="text-neutral-700 dark:text-neutral-300">
              {instructions.howToGuide}
            </p>
          </div>

          {/* Bloques disponibles */}
          <div className="mb-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400 mb-1">
              {t('blocksLabel')}
            </p>
            <p className="text-neutral-700 dark:text-neutral-300">
              {instructions.availableBlocks}
            </p>
          </div>

          {/* Consejo */}
          <div className="mb-1 p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-600 dark:text-sky-400 mb-1">
              {t('tipLabel')}
            </p>
            <p className="text-neutral-700 dark:text-neutral-300">
              {instructions.tip}
            </p>
          </div>
        </div>
      </div>

      {/* ── Overlay oscuro ── */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/30 backdrop-blur-[2px]"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}
