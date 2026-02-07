'use client';

import { NextIntlClientProvider } from 'next-intl';
import { ReactNode } from 'react';

interface IntlProviderProps {
  messages: Record<string, unknown>;
  locale: string;
  timeZone: string;
  children: ReactNode;
}

export const IntlProvider = ({ messages, locale, timeZone, children }: IntlProviderProps) => {
  return (
    <NextIntlClientProvider messages={messages} locale={locale} timeZone={timeZone}>
      {children}
    </NextIntlClientProvider>
  );
};
