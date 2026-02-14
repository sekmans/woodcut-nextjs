import type { Metadata } from 'next';
import { Manrope } from 'next/font/google';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'TimberWizard - Ahşap Tasarım Platformu',
  description: 'Kütük ev ve masif mobilya tasarımı. Adım adım tasarlayın, anlık maliyet hesabı alın.',
  keywords: ['kütük ev', 'ahşap ev', 'masif mobilya', 'log cabin', 'timber house', 'furniture configurator'],
  authors: [{ name: 'TimberWizard' }],
  openGraph: {
    title: 'TimberWizard - Ahşap Tasarım Platformu',
    description: 'Kütük ev ve masif mobilya tasarımı. Adım adım tasarlayın, anlık maliyet hesabı alın.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={manrope.variable}>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
