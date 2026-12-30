import { loadMatchResults, loadUpcomingMatches } from '@/entities/match/server'
import { RenewSession } from '@/features/auth'
import { forbidden } from '@/shared/api/server'
import { Button } from '@/shared/ui'
import { RecentResults } from '@/widgets/recent-results'
import { UpcomingMatch } from '@/widgets/upcoming-match'
import styles from './HomeView.module.scss'

export async function HomeView({ access }: { access?: string }) {
  const [upcoming, results] = access ? await Promise.all([
    loadUpcomingMatches(access, { query: '', page: 0, size: 1 }),
    loadMatchResults(access, { query: '', page: 0, size: 3 }),
  ]) : [null, null]

  if (upcoming?.expired || results?.expired) return <RenewSession />
  return (
    <>
      <div className={styles.overview}>
        <div className={styles.intro}>
          <h1>Футбольные турниры</h1>
          <p>Выберите турнир и узнайте, как подать заявку.</p>
          <Button disabled title="Каталог турниров пока недоступен">Найти турнир</Button>
        </div>
        <UpcomingMatch match={upcoming?.value?.items[0] ?? null} guest={!access}
          error={upcoming?.error} retryHref={upcoming?.error === forbidden ? undefined : '/'} />
      </div>
      <RecentResults results={results?.value?.items ?? []} guest={!access}
        error={results?.error} retryHref={results?.error === forbidden ? undefined : '/'} />
    </>
  )
}
