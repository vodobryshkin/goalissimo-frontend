import Link from 'next/link'
import { loadTournaments } from '@/entities/tournament/server'
import { RenewSession } from '@/features/auth'
import { forbidden } from '@/shared/api/server'
import { catalogHref, pageParam, type CatalogQuery } from '@/shared/lib/catalog-query'
import { EmptyState, ErrorState, PageNavigation } from '@/shared/ui'
import sections from '@/shared/styles/section.module.scss'
import styles from './TournamentsView.module.scss'

const pageHref = (page: number) => catalogHref('/tournaments', { page: pageParam(page) })
const countFormat = new Intl.NumberFormat('ru-RU')
const countForms = new Intl.PluralRules('ru-RU')
const countLabels = { zero: 'турниров', one: 'турнир', two: 'турнира', few: 'турнира', many: 'турниров', other: 'турнира' }

export async function TournamentsView({ access, query }: { access?: string; query: CatalogQuery }) {
  const result = access ? await loadTournaments(access, query) : null
  if (result?.expired) return <RenewSession />
  const tournaments = result?.value

  return (
    <div className={sections.page}>
      <h1 className={sections.title}>Турниры</h1>
      {!access && <EmptyState message="Войдите, чтобы посмотреть каталог турниров.">
        <Link href="/login">Войти</Link>
      </EmptyState>}
      {result?.error && <ErrorState message={result.error}
        retryHref={result.error === forbidden ? undefined : pageHref(query.page)} />}
      {tournaments && (
        <div className={styles.catalog}>
          {tournaments.items.length ? (
            <>
              <p className={styles.count}>
                Найдено {countFormat.format(tournaments.totalElements)} {countLabels[countForms.select(tournaments.totalElements)]}
              </p>
              <ul className={styles.cards}>
                {tournaments.items.map(tournament => (
                  <li key={tournament.id}>
                    <article className={styles.card}>
                      <h2>{tournament.title}</h2>
                      <dl className={styles.details}>
                        <div><dt>Формат турнира</dt><dd>{tournament.format}</dd></div>
                        <div><dt>Игроков в команде</dt><dd>{tournament.playersPerTeam}</dd></div>
                        <div>
                          <dt>Дата начала</dt>
                          <dd>{tournament.startDate
                            ? <time dateTime={tournament.startDate}>{tournament.startDate.split('-').reverse().join('.')}</time>
                            : 'Не назначена'}</dd>
                        </div>
                        <div><dt>Команд по плану</dt><dd>{tournament.plannedTeamCount}</dd></div>
                      </dl>
                      <Link className={styles.more} prefetch={false}
                        href={catalogHref('/tournaments/' + tournament.id, { fromPage: pageParam(query.page) })}
                        aria-label={'Подробнее о турнире «' + tournament.title + '»'}>
                        Подробнее
                      </Link>
                    </article>
                  </li>
                ))}
              </ul>
            </>
          ) : <EmptyState message={tournaments.totalPages ? 'На этой странице турниров нет.' : 'Турниров пока нет.'} />}
          <PageNavigation page={tournaments.page} totalPages={tournaments.totalPages}
            href={pageHref} label="Страницы каталога турниров" />
        </div>
      )}
    </div>
  )
}
