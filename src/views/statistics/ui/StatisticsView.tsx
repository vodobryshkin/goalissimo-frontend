import Link from 'next/link'
import { EmptyState, SearchField } from '@/shared/ui'
import sections from '@/shared/styles/section.module.scss'
import styles from './StatisticsView.module.scss'

const tabs = [
  {
    id: 'teams',
    title: 'Команды',
    href: '/statistics',
    search: 'Поиск по названию команды',
    message: 'Статистика команд доступна после входа.',
  },
  {
    id: 'players',
    title: 'Футболисты',
    href: '/statistics?tab=players',
    search: 'Поиск по имени футболиста',
    message: 'Статистика футболистов доступна после входа.',
  },
  {
    id: 'violations',
    title: 'Нарушения',
    href: '/statistics?tab=violations',
    search: 'Поиск по нарушениям',
    message: 'Данные о нарушениях пока недоступны.',
  },
]

export function StatisticsView({ tab, signedIn }: { tab?: string; signedIn: boolean }) {
  const currentTab = tabs.find(({ id }) => id === tab) ?? tabs[0]

  return (
    <div className={sections.page}>
      <h1 className={sections.title}>Статистика</h1>
      <div className={`${sections.toolbar} ${styles.toolbar}`}>
        <nav className={styles.tabs} aria-label="Разделы статистики">
          {tabs.map(({ id, title, href }) => (
            <Link key={id} href={href} aria-current={currentTab.id === id ? 'true' : undefined}>
              {title}
            </Link>
          ))}
        </nav>
        <SearchField label={currentTab.search} placeholder={currentTab.search} disabled />
      </div>
      <EmptyState message={signedIn && currentTab.id !== 'violations' ? 'Статистика пока недоступна.' : currentTab.message} />
    </div>
  )
}
