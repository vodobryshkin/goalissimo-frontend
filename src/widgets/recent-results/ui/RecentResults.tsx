import { ResultCard } from '@/entities/match'
import type { MatchResult } from '@/entities/match'
import { EmptyState } from '@/shared/ui'
import styles from './RecentResults.module.scss'

type RecentResultsProps = {
  results: readonly MatchResult[]
  caption?: string
  guest: boolean
}

export function RecentResults({ results, caption, guest }: RecentResultsProps) {
  return (
    <section>
      <div className={styles.heading}>
        <h2>Последние результаты</h2>
        {!guest && results.length > 0 && caption && <p>{caption}</p>}
      </div>
      {guest || !results.length ? (
        <EmptyState message={guest ? 'Результаты доступны после входа.' : 'Результаты пока недоступны.'} />
      ) : (
        <ul className={styles.results}>
          {results.slice(0, 3).map(match => (
            <li key={match.id}><ResultCard match={match} /></li>
          ))}
        </ul>
      )}
    </section>
  )
}
