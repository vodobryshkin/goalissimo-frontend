'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import styles from './Tournament.module.scss'

const steps = [
  ['teams', 'Команды'],
  ['draw', 'Жеребьёвка'],
  ['stadiums', 'Стадионы'],
  ['schedule/draft', 'Расписание'],
]

export function StageNav({ id }: { id: number }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Подготовка турнира" className={styles.steps}>
      {steps.map(([slug, title], index) => {
        const href = '/tournaments/' + id + '/' + slug
        return <Link key={slug} href={href} aria-current={pathname === href ? 'step' : undefined}>
          {index + 1}. {title}
        </Link>
      })}
    </nav>
  )
}
