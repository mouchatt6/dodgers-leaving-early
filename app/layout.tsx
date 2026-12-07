import type { Metadata } from 'next';
import { Source_Serif_4, Barlow, Barlow_Condensed, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import '@/styles/components.css';
import './page.css';

// Long-form reading face for the article; ballpark-signage sans (Barlow) for controls and captions,
// its condensed cut for headings and the scoreboard.
const serif = Source_Serif_4({ subsets: ['latin'], variable: '--font-serif', display: 'swap' });
const barlow = Barlow({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-barlow', display: 'swap' });
const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-barlow-condensed',
  display: 'swap',
});
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

export const metadata: Metadata = {
  title: 'Leaving the Dodgers Game Early — A Game-Theoretic Model of Beating the Traffic',
  description:
    'An interactive companion to our Math 167 (UCLA) paper: when should a third of the crowd leave in the 7th inning?',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${barlow.variable} ${barlowCondensed.variable} ${jetbrains.variable}`}>
      <body>{children}</body>
    </html>
  );
}
