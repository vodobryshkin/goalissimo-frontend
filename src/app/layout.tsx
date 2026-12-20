import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import '@fontsource-variable/inter'
import '@/shared/styles/globals.scss'

export const metadata: Metadata = {
  title: 'Goalissimo — Футбольные турниры',
  description: 'Футбольные турниры, расписание матчей и результаты команд.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}
