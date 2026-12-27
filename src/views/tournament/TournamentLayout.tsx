import { StageNav } from './StageNav'
import Link from 'next/link'
import type { ReactNode } from 'react'
import styles from './Tournament.module.scss'

export function TournamentLayout({ children, id }: { children: ReactNode; id: number }) {
  return (
    <div className={styles.page}>
      <Link href="/account">← Личный кабинет</Link>
      <h1>Турнир №{id}</h1>
      <StageNav id={id} />
      {children}
    </div>
  )
}
