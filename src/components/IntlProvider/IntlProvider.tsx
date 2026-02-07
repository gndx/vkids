'use client';

import { NextIntlClientProvider } from 'next-intl';
import { ReactNode } from 'react';

interface IntlProviderProps {
  messages: Record<string, unknown>;
  locale: string;
  children: ReactNode;
}

export const IntlProvider = ({ messages, locale, children }: IntlProviderProps) => {
  return (
    <NextIntlClientProvider messages={messages} locale={locale}>
      {children}
    </NextIntlClientProvider>
  );
};
