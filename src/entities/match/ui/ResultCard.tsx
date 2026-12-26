import type { MatchResult } from '../model/match'
import styles from './ResultCard.module.scss'

export function ResultCard({ match }: { match: MatchResult }) {
  return (
    <div className={styles.card}>
      <p>{match.firstTeam} <strong>{match.firstTeamScore}</strong></p>
      <p>{match.secondTeam} <strong>{match.secondTeamScore}</strong></p>
    </div>
  )
}
