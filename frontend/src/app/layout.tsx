import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Transcrição & Análise - Sistema Inteligente',
  description: 'Sistema completo para transcrição automática e análise inteligente de reuniões usando IA avançada.',
  keywords: 'transcrição, análise, IA, reuniões, FURPS, DeepSeek, automação',
  authors: [{ name: 'Enterprise' }],
  viewport: 'width=device-width, initial-scale=1',
  robots: 'index, follow',
  openGraph: {
    title: 'Transcrição & Análise - Sistema Inteligente',
    description: 'Transforme suas reuniões em insights acionáveis com IA',
    type: 'website',
    locale: 'pt_BR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Transcrição & Análise - Sistema Inteligente',
    description: 'Transforme suas reuniões em insights acionáveis com IA',
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={inter.className}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-gray-50 antialiased">
        {children}
      </body>
    </html>
  );
}
