import Link from 'next/link'
import { matchDay, matchTime, type ScheduledMatch } from '@/entities/match'
import { ErrorState } from '@/shared/ui'
import styles from './UpcomingMatch.module.scss'

type UpcomingMatchProps = {
  match: ScheduledMatch | null
  guest: boolean
  error?: string
  retryHref?: string
}

export function UpcomingMatch({ match, guest, error, retryHref }: UpcomingMatchProps) {
  return (
    <section className={styles.panel}>
      <div className={styles.heading}>
        <h2>Ближайший матч</h2>
        {match && <time dateTime={match.start}>{matchDay(match.start)} · {matchTime(match.start)} МСК</time>}
      </div>
      {guest ? <p className={styles.notice}>Расписание матчей доступно после входа. <Link href="/login">Войти</Link></p>
        : error ? <ErrorState message={error} retryHref={retryHref} />
        : match ? (
          <>
            <div>
              <p className={styles.teams}>
                <Link href={'/matches/' + match.id + '?from=home'}>{match.firstTeam} — {match.secondTeam}</Link>
              </p>
              <p>{match.competition}</p>
            </div>
            <div className={styles.venue}>
              <span>{match.venue}</span>
              <Link href="/matches#upcoming-matches">Расписание →</Link>
            </div>
          </>
        ) : <p className={styles.notice}>Ближайших матчей пока нет.</p>}
    </section>
  )
}
