import Link from 'next/link'
import type { ReactNode } from 'react'
import { matchDay, matchTime, ResultCard, type ScheduledMatch } from '@/entities/match'
import { loadMatchResults, loadPendingResults, loadUpcomingMatches } from '@/entities/match/server'
import { currentUser } from '@/entities/session/server'
import { RenewSession } from '@/features/auth'
import { forbidden } from '@/shared/api/server'
import type { CatalogPage } from '@/shared/api/page'
import { catalogHref, pageParam, parseCatalogQuery, type SearchParams } from '@/shared/lib/catalog-query'
import { EmptyState, ErrorState, PageNavigation, SearchForm } from '@/shared/ui'
import sections from '@/shared/styles/section.module.scss'
import styles from './MatchesView.module.scss'

const pageSize = 6
const placeholder = 'Поиск по турниру или команде'

function MatchGroups<T extends ScheduledMatch>({ matches, date, render, results }: {
  matches: readonly T[]
  date: (match: T) => string
  render: (match: T) => ReactNode
  results?: boolean
}) {
  const groups = new Map<string, T[]>()
  for (const match of matches) {
    const day = matchDay(date(match))
    const group = groups.get(day)
    if (group) group.push(match)
    else groups.set(day, [match])
  }

  return (
    <div className={styles.groups}>
      {Array.from(groups, ([day, items]) => (
        <div key={day} className={results ? styles.resultsDay : styles.day}>
          <h3>{day}</h3>
          <ul className={styles.cards}>
            {items.map(match => <li key={match.id}>{render(match)}</li>)}
          </ul>
        </div>
      ))}
    </div>
  )
}

function ScheduledCard({ match, pending = false }: { match: ScheduledMatch; pending?: boolean }) {
  const time = pending ? match.end : match.start
  return (
    <article className={styles.card}>
      <time dateTime={time}>{matchTime(time)} МСК</time>
      <p className={styles.teams}>{match.firstTeam}<br />{match.secondTeam}</p>
      <p className={styles.venue}>{match.competition} · {match.venue}</p>
      {pending && <p className={styles.protocolLink}>Заполнить протокол</p>}
    </article>
  )
}

function MatchSection({ id, title, access, search, guestMessage = 'Матчи доступны после входа.', emptyMessage, error, pagination, children }: {
  id: string
  title: string
  access?: string
  search: { action?: string; name: string; label: string; query: string; preserve: Record<string, string> }
  guestMessage?: string
  emptyMessage: string
  error?: string
  pagination: {
    data?: CatalogPage<ScheduledMatch>
    requestedPage: number
    label: string
    href: (page: number) => string
  }
  children: ReactNode
}) {
  const { data, label, href } = pagination

  return (
    <section className={styles.list} id={id} aria-labelledby={id + '-title'}>
      <div className={sections.toolbar}>
        <h2 className={sections.subtitle} id={id + '-title'}>{title}</h2>
        <SearchForm action="/matches" {...search} placeholder={placeholder} disabled={!access} />
      </div>
      {!access ? <EmptyState message={guestMessage}><Link href="/login">Войти</Link></EmptyState>
        : error ? <ErrorState message={error}
          retryHref={error === forbidden ? undefined : href(pagination.requestedPage).split('#')[0]} />
        : data?.items.length ? children : <EmptyState message={emptyMessage} />}
      {data && <PageNavigation page={data.page} totalPages={data.totalPages} label={label} href={href} />}
    </section>
  )
}

export async function MatchesView({ access, searchParams }: { access?: string; searchParams: SearchParams }) {
  const upcoming = parseCatalogQuery(searchParams.upcomingQuery, searchParams.upcomingPage, pageSize)
  const results = parseCatalogQuery(searchParams.resultsQuery, searchParams.resultsPage, pageSize)
  const pending = parseCatalogQuery(searchParams.pendingQuery, searchParams.pendingPage, pageSize)
  const upcomingParams = { upcomingQuery: upcoming.query, upcomingPage: pageParam(upcoming.page) }
  const resultsParams = { resultsQuery: results.query, resultsPage: pageParam(results.page) }
  const pendingParams = { pendingQuery: pending.query, pendingPage: pageParam(pending.page) }
  const listParams = { ...upcomingParams, ...resultsParams, ...pendingParams }
  const link = (id: number, from: string) => catalogHref('/matches/' + id, { ...listParams, from })
  const [schedule, completed, account] = access ? await Promise.all([
    loadUpcomingMatches(access, upcoming),
    loadMatchResults(access, results),
    currentUser(access),
  ]) : [null, null, null]

  if (schedule?.expired || completed?.expired || account?.expired) return <RenewSession />
  const roles = account?.user?.roles
  const pendingAccess = roles?.some(role => role === 'ROLE_ORGANIZER' || role === 'ROLE_REFEREE') ? access : undefined
  const awaiting = pendingAccess ? await loadPendingResults(pendingAccess, pending) : null
  if (awaiting?.expired) return <RenewSession />

  return (
    <div className={sections.page}>
      <h1 className={sections.title}>Матчи</h1>
      <MatchSection id="upcoming-matches" title="Расписание на ближайшие дни" access={access}
        search={{ name: 'upcomingQuery', label: 'Поиск по расписанию', query: upcoming.query, preserve: { ...resultsParams, ...pendingParams } }}
        guestMessage="Расписание доступно после входа."
        emptyMessage={upcoming.query ? 'По запросу матчи не найдены.' : 'Ближайших матчей пока нет.'}
        error={schedule?.error}
        pagination={{
          data: schedule?.value,
          requestedPage: upcoming.page,
          label: 'Страницы расписания',
          href: page => catalogHref('/matches', { ...listParams, upcomingPage: pageParam(page) }),
        }}>
        {schedule?.value && <MatchGroups matches={schedule.value.items} date={match => match.start}
          render={match => (
            <Link className={styles.link} href={link(match.id, 'upcoming')}>
              <ScheduledCard match={match} />
            </Link>
          )} />}
      </MatchSection>
      <MatchSection id="match-results" title="Результаты" access={access}
        search={{ name: 'resultsQuery', label: 'Поиск по результатам', query: results.query, preserve: { ...upcomingParams, ...pendingParams } }}
        guestMessage="Результаты доступны после входа."
        emptyMessage={results.query ? 'По запросу результаты не найдены.' : 'Подтверждённых результатов пока нет.'}
        error={completed?.error}
        pagination={{
          data: completed?.value,
          requestedPage: results.page,
          label: 'Страницы результатов',
          href: page => catalogHref('/matches', { ...listParams, resultsPage: pageParam(page) }),
        }}>
        {completed?.value && <MatchGroups results matches={completed.value.items} date={match => match.end}
          render={match => (
            <Link className={styles.link} href={link(match.id, 'results')}>
              <ResultCard match={match} />
            </Link>
          )} />}
      </MatchSection>
      {awaiting && <MatchSection id="pending-results" title="Ожидают результата" access={pendingAccess}
        search={{
          action: '/matches#pending-results', name: 'pendingQuery', label: 'Поиск по матчам, ожидающим результата',
          query: pending.query, preserve: { ...upcomingParams, ...resultsParams },
        }}
        emptyMessage={pending.query ? 'По запросу матчи не найдены.' : 'Матчей, ожидающих результата, пока нет.'}
        error={awaiting.error}
        pagination={{
          data: awaiting.value,
          requestedPage: pending.page,
          label: 'Страницы матчей, ожидающих результата',
          href: page => catalogHref('/matches', { ...listParams, pendingPage: pageParam(page) }) + '#pending-results',
        }}>
        {awaiting.value && <MatchGroups matches={awaiting.value.items} date={match => match.end}
          render={match => (
            <Link className={styles.link} href={link(match.id, 'pending') + '#protocol'}>
              <ScheduledCard match={match} pending />
            </Link>
          )} />}
      </MatchSection>}
    </div>
  )
}
