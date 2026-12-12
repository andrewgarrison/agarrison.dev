import type { Metadata } from 'next';
import { Libre_Franklin, Playfair_Display } from 'next/font/google';
import './globals.css';
import { Dock } from '@/components/layout/Dock';
import { WindowFrame } from '@/components/layout/WindowFrame';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { ThemeProvider } from '@/context/ThemeContext';

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
});

const libreFranklin = Libre_Franklin({
  variable: '--font-libre',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Andrew Garrison',
  description: 'Portfolio',
};

const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches))document.documentElement.classList.add('dark')}catch(e){}})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Sets the theme class before first paint, so a dark-mode visitor never sees a light flash. */}
        {/* oxlint-disable-next-line react/no-danger -- A fixed string from this file, not user input. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${playfair.variable} ${libreFranklin.variable} font-sans antialiased`}>
        <ThemeProvider>
          <WindowFrame>{children}</WindowFrame>
          <ThemeToggle />
          <Dock />
        </ThemeProvider>
      </body>
    </html>
  );
}
