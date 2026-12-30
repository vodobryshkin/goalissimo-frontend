import { matchDay, type MatchResult } from '../model/match'
import styles from './ResultCard.module.scss'

export function ResultCard({ match, showDate }: { match: MatchResult; showDate?: boolean }) {
  return (
    <div className={styles.card}>
      <small className={styles.details}>
        {match.competition}
        {showDate && <> · <time dateTime={match.end}>{matchDay(match.end)}</time></>}
      </small>
      <p>{match.firstTeam} <strong>{match.firstTeamScore}</strong></p>
      <p>{match.secondTeam} <strong>{match.secondTeamScore}</strong></p>
    </div>
  )
}
