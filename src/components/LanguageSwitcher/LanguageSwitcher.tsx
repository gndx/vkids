'use client';

import { useTransition, useEffect, useState } from 'react';

const languages = [
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'pt', label: 'Português', flag: '🇧🇷' },
];

export const LanguageSwitcher = () => {
  const [isPending, startTransition] = useTransition();
  const [currentLocale, setCurrentLocale] = useState('es');

  useEffect(() => {
    // Get current locale from cookie
    const cookies = document.cookie.split(';');
    const localeCookie = cookies.find((c) => c.trim().startsWith('locale='));
    if (localeCookie) {
      const locale = localeCookie.split('=')[1];
      setCurrentLocale(locale);
    }
  }, []);

  const changeLanguage = (locale: string) => {
    startTransition(() => {
      // Set cookie with 1 year expiration
      const expires = new Date();
      expires.setFullYear(expires.getFullYear() + 1);
      document.cookie = `locale=${locale}; path=/; expires=${expires.toUTCString()}`;

      // Reload to apply new locale
      window.location.reload();
    });
  };

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="language-select" className="text-sm font-medium">
        🌐
      </label>
      <select
        id="language-select"
        value={currentLocale}
        onChange={(e) => changeLanguage(e.target.value)}
        disabled={isPending}
        className="px-3 py-1.5 rounded-md border border-black/[.08] dark:border-white/[.145] bg-transparent transition-colors hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a] disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium cursor-pointer"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.flag} {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
};
