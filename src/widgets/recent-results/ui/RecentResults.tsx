import Link from 'next/link'
import { ResultCard, type MatchResult } from '@/entities/match'
import { EmptyState, ErrorState } from '@/shared/ui'
import styles from './RecentResults.module.scss'

type RecentResultsProps = {
  results: readonly MatchResult[]
  guest: boolean
  error?: string
  retryHref?: string
}

export function RecentResults({ results, guest, error, retryHref }: RecentResultsProps) {
  return (
    <section>
      <div className={styles.heading}>
        <h2>Последние результаты</h2>
      </div>
      {guest ? <EmptyState message="Результаты доступны после входа." />
        : error ? <ErrorState message={error} retryHref={retryHref} />
        : results.length ? (
          <>
            <ul className={styles.results}>
              {results.map(match => (
                <li key={match.id}>
                  <Link className={styles.link} href={'/matches/' + match.id + '?from=home'}>
                    <ResultCard match={match} showDate />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/matches#match-results" className={styles.more}>Все результаты →</Link>
          </>
        ) : <EmptyState message="Подтверждённых результатов пока нет." />}
    </section>
  )
}
