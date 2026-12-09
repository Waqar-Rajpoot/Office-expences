import type { Metadata } from 'next';
import { IBM_Plex_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import { APP_CONFIG } from '@/lib/config';
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: APP_CONFIG.appTitle,
  description: 'Record money received for office use, what was spent, and what is left.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={plexSans.className}>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}