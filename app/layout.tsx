import type { Metadata } from 'next';
import { Chakra_Petch, Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const chakra = Chakra_Petch({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-chakra',
});

export const metadata: Metadata = {
  title: 'PHANTOMM | FiveM Competitive Team',
};

// Alcune estensioni del browser aggiungono attributi "bis_skin_checked" a ogni div prima
// che React parta, e in sviluppo Next.js lo segnala come errore di hydration.
// Qui vengono tolti appena compaiono. In produzione il controllo non esiste e non serve.
const STRIP_EXTENSION_ATTRIBUTES = `(() => {
  const name = 'bis_skin_checked';
  const observer = new MutationObserver((list) => {
    for (const { target } of list) if (target.hasAttribute(name)) target.removeAttribute(name);
  });
  observer.observe(document.documentElement, { subtree: true, attributeFilter: [name] });
  addEventListener('load', () => setTimeout(() => observer.disconnect(), 5000));
})()`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${chakra.variable} scroll-smooth dark`}
    >
      {process.env.NODE_ENV === 'development' && (
        <head>
          <script dangerouslySetInnerHTML={{ __html: STRIP_EXTENSION_ATTRIBUTES }} />
        </head>
      )}
      <body className="antialiased selection:bg-white selection:text-obsidian" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
