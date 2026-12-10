import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { APP_CONFIG } from '@/lib/config';
import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-500.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import './globals.css';

export const metadata: Metadata = {
  title: APP_CONFIG.appTitle,
  description: 'Record money received for office use, what was spent, and what is left.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}