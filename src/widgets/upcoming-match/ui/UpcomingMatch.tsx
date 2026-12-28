import type { ScheduledMatch } from '@/entities/match'
import styles from './UpcomingMatch.module.scss'

type UpcomingMatchProps = {
  match: ScheduledMatch | null
  guest: boolean
}

export function UpcomingMatch({ match, guest }: UpcomingMatchProps) {
  return (
    <section className={styles.panel}>
      <div className={styles.heading}>
        <h2>Ближайший матч</h2>
        {!guest && match && <time dateTime={match.dateTime}>{match.dateLabel}</time>}
      </div>
      {guest || !match ? (
        <p className={styles.notice}>
          {guest ? 'Расписание матчей доступно после входа.' : 'Расписание пока недоступно.'}
        </p>
      ) : (
        <>
          <div>
            <p className={styles.teams}>{match.firstTeam} — {match.secondTeam}</p>
            <p>{match.competition}</p>
          </div>
          <div className={styles.venue}>
            <span>{match.venue}</span>
            <span aria-disabled="true" title="Раздел пока недоступен">Расписание →</span>
          </div>
        </>
      )}
    </section>
  )
}
