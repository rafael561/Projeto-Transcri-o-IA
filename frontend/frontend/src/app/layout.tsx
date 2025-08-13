import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Transcrição e Análise',
  description: 'Sistema inteligente de transcrição e análise',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
