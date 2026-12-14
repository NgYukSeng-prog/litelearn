import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Noto_Sans_SC, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/providers/AppProviders';
import { AppNavbar } from '@/components/layout/AppNavbar';
import { AppFooter } from '@/components/layout/AppFooter';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const notoSc = Noto_Sans_SC({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sc',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LiteLearn by LiteWork Group — Interactive AI, Servers & MCP Academy',
  description:
    'See how AI, Servers & MCP actually work—by playing with them. Bilingual (EN / 中文) hands-on interactive micro-labs for builders, PMs, and beginners.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#FAFAF8',
};

const themeInitScript = `
(function() {
  try {
    var t = localStorage.getItem('litelearn_theme');
    var dark = t === 'dark';
    var root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      root.style.backgroundColor = '#0B1120';
    } else {
      root.classList.remove('dark');
      root.style.backgroundColor = '#FAFAF8';
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0B1120' : '#FAFAF8');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${notoSc.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-canvas text-ink selection:bg-accent/20 selection:text-ink">
        <AppProviders>
          <AppNavbar />
          <main className="flex-1 flex flex-col min-w-0 overflow-x-clip">
            {children}
          </main>
          <AppFooter />
        </AppProviders>
      </body>
    </html>
  );
}