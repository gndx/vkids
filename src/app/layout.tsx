import type { Metadata, Viewport } from 'next';
import { getMessages, getLocale, getTimeZone } from 'next-intl/server';
import { IntlProvider } from '@/components/IntlProvider/IntlProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'Misiones de Lógica',
  description:
    'Plataforma de retos de lógica para niños de 3 a 5 años. Aprende a programar con bloques, audio y animaciones.',
  icons: {
    icon: '/favicon.ico',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [messages, locale, timeZone] = await Promise.all([
    getMessages(),
    getLocale(),
    getTimeZone(),
  ]);
  return (
    <html lang={locale}>
      <body className="antialiased font-game touch-manipulation">
        <IntlProvider messages={messages} locale={locale} timeZone={timeZone}>
          {children}
        </IntlProvider>
      </body>
    </html>
  );
}
