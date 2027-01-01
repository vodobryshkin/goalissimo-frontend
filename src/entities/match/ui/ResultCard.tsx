import { matchDay, type MatchResult } from '../model/match'
import styles from './MatchCard.module.scss'

export function ResultCard({ match, showDate }: { match: MatchResult; showDate?: boolean }) {
  return (
    <article className={styles.card}>
      <div className={`${styles.teams} ${styles.result}`}>
        <p>{match.firstTeam} <strong className={styles.score}>{match.firstTeamScore}</strong></p>
        <p>{match.secondTeam} <strong className={styles.score}>{match.secondTeamScore}</strong></p>
      </div>
      <p className={styles.details}>
        {match.competition}
        {showDate && <> · <time dateTime={match.end}>{matchDay(match.end)}</time></>}
      </p>
    </article>
  )
}
