import { WorldSelector } from '@/components/WorldSelector';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useTranslations } from 'next-intl';

export default function Home() {
  const t = useTranslations('Home');

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh p-4 safe-area-bottom">
      {/* ── Encabezado con título y subtítulo ──── */}
      <header className="flex flex-col items-center gap-3 mb-8">
        <div className="text-6xl" role="img" aria-label="Gatito">
          🐱
        </div>
        <h1 className="text-2xl font-bold text-foreground text-center">
          {t('title')}
        </h1>
        <p className="text-sm text-foreground/60 text-center max-w-xs leading-relaxed">
          {t('subtitle')}
        </p>
      </header>

      {/* ── Selector de mundos ──────────────────── */}
      <main className="flex flex-col items-center gap-4 w-full max-w-md">
        <p className="text-xs font-medium uppercase tracking-wide text-foreground/40">
          {t('chooseWorld')}
        </p>
        <WorldSelector />
      </main>

      {/* ── Pie: selector de idioma (modo adulto) */}
      <footer className="fixed bottom-4 right-4 opacity-30 hover:opacity-100 transition-opacity">
        <LanguageSwitcher />
      </footer>
    </div>
  );
}
