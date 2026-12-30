import Link from 'next/link'
import { loadStatistics, loadStatisticsCatalog, type Statistics } from '@/entities/statistics/server'
import { RenewSession } from '@/features/auth'
import { forbidden } from '@/shared/api/server'
import { catalogHref, pageParam, parseCatalogQuery, type SearchParams } from '@/shared/lib/catalog-query'
import { EmptyState, ErrorState, PageNavigation, SearchForm } from '@/shared/ui'
import sections from '@/shared/styles/section.module.scss'
import styles from './StatisticsView.module.scss'

const tabs = [
  { id: 'teams', title: 'Команды', search: 'Поиск по названию команды' },
  { id: 'players', title: 'Футболисты', search: 'Поиск по игроку или команде' },
  { id: 'violations', title: 'Нарушения', search: 'Поиск по нарушениям' },
] as const

const percent = new Intl.NumberFormat('ru-RU', { style: 'percent', maximumFractionDigits: 2 })

function StatisticsCard({ name, playerId, data, error, retryHref }: {
  name: string
  playerId?: number
  data?: Statistics
  error?: string
  retryHref: string
}) {
  return (
    <article className={styles.card}>
      <h2>{name}</h2>
      {playerId && <p>ID игрока · {playerId}</p>}
      {data?.kind === 'team' ? (
        <>
          <dl className={styles.metrics}>
            <div><dt>Матчи</dt><dd>{data.played}</dd></div>
            <div><dt>Победы</dt><dd>{data.wins}</dd></div>
          </dl>
          <dl className={styles.percent}>
            <dt>Процент побед</dt>
            <dd>{data.winPercent === null ? '—' : percent.format(data.winPercent / 100)}</dd>
          </dl>
          {data.winPercent !== null && (
            <div className={styles.track} aria-hidden="true">
              <span style={{ inlineSize: data.winPercent + '%' }} />
            </div>
          )}
        </>
      ) : data?.kind === 'player' ? (
        <dl className={styles.metrics}><div><dt>Голы</dt><dd>{data.goals}</dd></div></dl>
      ) : error && <ErrorState message={error} retryHref={error === forbidden ? undefined : retryHref} />}
    </article>
  )
}

export async function StatisticsView({ access, searchParams }: { access?: string; searchParams: SearchParams }) {
  const tab = tabs.find(item => item.id === searchParams.tab) ?? tabs[0]
  const query = parseCatalogQuery(searchParams.query, searchParams.page, 8)
  const tabParam = tab.id === 'teams' ? '' : tab.id
  const href = (page: number) => catalogHref('/statistics', {
    tab: tabParam, query: query.query, page: pageParam(page),
  })
  const retryHref = href(query.page)
  const catalogTab = tab.id === 'violations' ? null : tab.id
  const catalog = access && catalogTab ? await loadStatisticsCatalog(access, catalogTab, query) : null
  const page = catalog?.value
  const rows = access && catalogTab && page ? await Promise.all(page.items.map(async entry => ({
    ...entry,
    result: await loadStatistics(access, catalogTab, entry.id),
  }))) : []

  if (catalog?.expired || rows.some(row => row.result.expired)) return <RenewSession />
  return (
    <div className={sections.page}>
      <h1 className={sections.title}>Статистика</h1>
      <div className={`${sections.toolbar} ${styles.toolbar}`}>
        <nav className={styles.tabs} aria-label="Разделы статистики">
          {tabs.map(({ id, title }) => (
            <Link key={id} href={catalogHref('/statistics', { tab: id === 'teams' ? '' : id })}
              aria-current={tab.id === id ? 'true' : undefined}>
              {title}
            </Link>
          ))}
        </nav>
        <SearchForm action="/statistics" name="query" query={query.query} label={tab.search}
          placeholder={tab.search} preserve={{ tab: tabParam }} disabled={!access || !catalogTab} />
      </div>
      {!catalogTab ? <EmptyState message="Сводка нарушений пока недоступна." />
        : !access ? <EmptyState message="Статистика доступна после входа."><Link href="/login">Войти</Link></EmptyState>
        : catalog?.error ? <ErrorState message={catalog.error} retryHref={catalog.error === forbidden ? undefined : retryHref} />
        : rows.length ? (
          <ul className={tab.id === 'players' ? `${styles.cards} ${styles.players}` : styles.cards}>
            {rows.map(row => (
              <li key={row.id}>
                <StatisticsCard playerId={tab.id === 'players' ? row.id : undefined}
                  name={row.name} data={row.result.value}
                  error={row.result.error} retryHref={retryHref} />
              </li>
            ))}
          </ul>
        ) : <EmptyState message={query.query ? 'По запросу ничего не найдено.' : 'Данных пока нет.'} />}
      {page && <PageNavigation page={page.page} totalPages={page.totalPages}
        label="Страницы статистики" href={href} />}
    </div>
  )
}
