import Link from 'next/link'
import { NewTournament } from '@/features/tournament-management'
import { authorize } from './access'
import styles from './Tournament.module.scss'

export async function Create() {
  const auth = await authorize('/tournaments/new')
  if (auth.notice) return auth.notice
  return (
    <div className={styles.page}>
      <Link href="/account">← Личный кабинет</Link>
      <h1>Создание турнира</h1>
      <section className={styles.panel}>
        <NewTournament />
      </section>
    </div>
  )
}
