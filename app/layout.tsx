import type { Metadata } from 'next';
import { Inter, Oswald, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import '@/styles/components.css';
import './page.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const oswald = Oswald({ subsets: ['latin'], variable: '--font-oswald', display: 'swap' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

export const metadata: Metadata = {
  title: 'Leaving the Dodgers Game Early — A Game-Theoretic Model of Beating the Traffic',
  description:
    'An interactive companion to our Math 167 (UCLA) paper: when should a third of the crowd leave in the 7th inning?',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${oswald.variable} ${jetbrains.variable}`}>
      <body>{children}</body>
    </html>
  );
}
