import Link from 'next/link'
import { RenewSession } from '@/features/auth'
import { GenerateDraft, Publication } from '@/features/tournament-management'
import { parseDraft, parseVenues } from '@/entities/tournament/server'
import { authorize, Failure } from './access'
import { readStage } from './read'
import { Matches } from './Matches'
import { StageNav } from './StageNav'
import styles from './Tournament.module.scss'

export async function Draft({ id }: { id: number }) {
  const root = '/tournaments/' + id
  const path = root + '/schedule/draft'
  const auth = await authorize(path)
  if (auth.notice) return auth.notice
  const [current, stadiums] = await Promise.all([
    readStage(root + '/schedule/drafts', auth.access, parseDraft, 'SCHEDULE_DRAFT_NOT_FOUND'),
    readStage(root + '/stadiums', auth.access, parseVenues),
  ])
  if (current.expired || stadiums.expired) return <RenewSession />
  if (current.error || !stadiums.value) {
    return <Failure path={path} error={current.error || stadiums.error || 'Нет данных.'} />
  }
  const draft = current.value
  const venues = stadiums.value
  return (
    <>
      <StageNav id={id} />
      <section className={styles.panel}>
        <h2>Черновик расписания{draft && ' №' + draft.id}</h2>
        <p>До публикации изменения видны только организатору. Время указано по Москве (UTC+3).</p>
        {draft && (draft.matches.length ?
          <Matches matches={draft.matches} edit={{ id, draft: draft.id, venues }} /> :
          <p>В черновике нет матчей.</p>)}
        {venues.some(venue => venue.windows.length) ? (
          <GenerateDraft key={draft?.id} id={id} replace={!!draft} />
        ) : <Link href={root + '/stadiums'}>Укажите свободное время стадиона</Link>}
        <div className={styles.row}>
          {draft && draft.matches.length > 0 && <Publication id={id} draft={draft.id} />}
          <Link href={root + '/schedule'}>Опубликованное расписание</Link>
        </div>
      </section>
    </>
  )
}
