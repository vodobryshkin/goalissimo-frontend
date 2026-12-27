import { EmptyState, SearchField } from '@/shared/ui'
import sections from '@/shared/styles/section.module.scss'
import styles from './MatchesView.module.scss'

export function MatchesView({ signedIn }: { signedIn: boolean }) {
  return (
    <div className={sections.page}>
      <h1 className={sections.title}>Матчи</h1>
      <section className={styles.list} aria-labelledby="upcoming-matches">
        <div className={sections.toolbar}>
          <h2 className={sections.subtitle} id="upcoming-matches">Расписание на ближайшие дни</h2>
          <SearchField
            label="Поиск по расписанию"
            placeholder="Поиск по турниру или команде"
            disabled
          />
        </div>
        <EmptyState message={signedIn ? 'Расписание пока недоступно.' : 'Расписание доступно после входа.'} />
      </section>
      <section className={styles.list} aria-labelledby="match-results">
        <div className={sections.toolbar}>
          <h2 className={sections.subtitle} id="match-results">Результаты</h2>
          <SearchField
            label="Поиск по результатам"
            placeholder="Поиск по турниру или команде"
            disabled
          />
        </div>
        <EmptyState message={signedIn ? 'Результаты пока недоступны.' : 'Результаты доступны после входа.'} />
      </section>
    </div>
  )
}
