import { UpcomingMatch } from '@/widgets/upcoming-match'
import { RecentResults } from '@/widgets/recent-results'
import type { MatchResult, ScheduledMatch } from '@/entities/match'
import { Button } from '@/shared/ui'
import styles from './HomeView.module.scss'

type HomeViewProps = {
  signedIn: boolean
  matches: {
    upcoming: ScheduledMatch | null
    results: readonly MatchResult[]
    resultsCaption?: string
  } | null
}

export function HomeView({ matches, signedIn }: HomeViewProps) {
  return (
    <>
      <div className={styles.overview}>
        <div className={styles.intro}>
          <h1>Футбольные турниры</h1>
          <p>Выберите турнир и узнайте, как подать заявку.</p>
          <Button disabled title="Каталог турниров пока недоступен">Найти турнир</Button>
        </div>
        <UpcomingMatch match={matches?.upcoming ?? null} guest={!signedIn} />
      </div>
      <RecentResults
        results={matches?.results ?? []}
        caption={matches?.resultsCaption}
        guest={!signedIn}
      />
    </>
  )
}
