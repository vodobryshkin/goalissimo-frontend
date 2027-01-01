import { matchTime, type ScheduledMatch } from '../model/match'
import styles from './MatchCard.module.scss'

export function ScheduledCard({ match, pending = false }: { match: ScheduledMatch; pending?: boolean }) {
  const time = pending ? match.end : match.start
  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <time className={styles.time} dateTime={time}>{matchTime(time)} МСК</time>
        {pending && <span className={styles.protocol}>Заполнить протокол</span>}
      </div>
      <div className={styles.teams}>
        <p>{match.firstTeam}</p>
        <p>{match.secondTeam}</p>
      </div>
      <p className={styles.details}>{match.competition} · {match.venue}</p>
    </article>
  )
}
