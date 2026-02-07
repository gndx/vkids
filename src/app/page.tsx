import { WorldSelector } from '@/components/WorldSelector';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-dvh p-4 safe-area-bottom">
      {/* ── Logo / Personaje central ───────────── */}
      <header className="flex flex-col items-center gap-4 mb-8">
        <div className="text-7xl animate-bounce" role="img" aria-label="Gatito">
          🐱
        </div>
        <h1 className="sr-only">Misiones de Lógica</h1>
      </header>

      {/* ── Selector de mundos (solo íconos) ──── */}
      <main className="flex flex-col items-center gap-8 w-full max-w-md">
        <WorldSelector />
      </main>

      {/* ── Pie: selector de idioma (modo adulto) */}
      <footer className="fixed bottom-4 right-4 opacity-30 hover:opacity-100 transition-opacity">
        <LanguageSwitcher />
      </footer>
    </div>
  );
}
