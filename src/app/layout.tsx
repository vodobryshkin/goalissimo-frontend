import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { SiteFooter } from '@/widgets/site-footer'
import { SiteHeader } from '@/widgets/site-header'
import { Container } from '@/shared/ui'
import styles from './layout.module.scss'
import '@fontsource-variable/inter'
import '@/shared/styles/globals.scss'

export const metadata: Metadata = {
  title: 'Goalissimo — Футбольные турниры',
  description: 'Футбольные турниры, расписание матчей и результаты команд.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body className={styles.page}>
        <SiteHeader />
        <main className={styles.content}>
          <Container>{children}</Container>
        </main>
        <SiteFooter />
      </body>
    </html>
  )
}
