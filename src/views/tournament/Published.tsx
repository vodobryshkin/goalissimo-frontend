import Link from 'next/link'
import { RenewSession } from '@/features/auth'
import { parseFixtures, parseParticipants } from '@/entities/tournament/server'
import { authorize, Failure } from './access'
import { readStage } from './read'
import { Matches } from './Matches'
import styles from './Tournament.module.scss'

export async function Published({ id }: { id: number }) {
  const path = '/tournaments/' + id + '/schedule'
  const auth = await authorize(path, ['ROLE_ORGANIZER', 'ROLE_COACH', 'ROLE_PLAYER'])
  if (auth.notice) return auth.notice
  const result = await readStage(path, auth.access, parseFixtures)
  if (result.expired) return <RenewSession />
  if (!result.value) return <Failure path={path} error={result.error ?? 'Нет данных.'} />
  const management = auth.user.roles.includes('ROLE_ORGANIZER')
    ? await readStage('/tournaments/' + id + '/teams', auth.access, parseParticipants)
    : null
  if (management?.expired) return <RenewSession />
  return (
    <section className={styles.panel}>
      <div className={styles.row}>
        <h2>Опубликованное расписание</h2>
        {management?.value && <Link href={path + '/draft'}>К черновику</Link>}
      </div>
      {result.value.length ? <Matches matches={result.value} /> :
        <p>Расписание пока не опубликовано.</p>}
    </section>
  )
}
