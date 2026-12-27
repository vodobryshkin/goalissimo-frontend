import { Button, EmptyState } from '@/shared/ui'
import sections from '@/shared/styles/section.module.scss'
import styles from './TournamentsView.module.scss'

export function TournamentsView() {
  return (
    <div className={`${sections.page} ${styles.page}`}>
      <h1 className={sections.title}>Турниры</h1>
      <div className={styles.catalog}>
        <div className={styles.filters} role="group" aria-label="Фильтры турниров">
          <div className={styles.filter}>
            <span>Город</span>
            <Button className={styles.choice} aria-label="Все города" aria-pressed disabled>Все</Button>
          </div>
          <div className={styles.filter}>
            <span>Игроков на поле</span>
            <Button className={styles.choice} aria-label="Любое число игроков на поле" aria-pressed disabled>
              Любое
            </Button>
          </div>
        </div>
        <EmptyState message="Каталог турниров пока недоступен." />
      </div>
    </div>
  )
}
