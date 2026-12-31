import Link from 'next/link'
import { notFound } from 'next/navigation'
import { loadUpcomingTournamentTeams, loadTournamentResults } from '@/entities/match/server'
import { currentUser, session } from '@/entities/session/server'
import type { Team } from '@/entities/tournament'
import { findCatalogTournament, loadApprovedTeams, loadDrawPhase, loadPublishedSchedule } from '@/entities/tournament/server'
import { RenewSession } from '@/features/auth'
import { forbidden } from '@/shared/api/server'
import { catalogHref, pageParam, type CatalogQuery } from '@/shared/lib/catalog-query'
import { EmptyState, ErrorState } from '@/shared/ui'
import sections from '@/shared/styles/section.module.scss'
import { TournamentResults, TournamentStandings } from './TournamentResults'
import styles from './TournamentOverview.module.scss'

function TournamentTeams({ teams, planned }: { teams: Team[]; planned?: number }) {
  const firstTeams = teams.slice(0, 5)
  const remainingTeams = teams.slice(5)

  return (
    <div className={styles.teamPanel}>
      <div className={styles.teamHeading}>
        <h3>{planned ? 'Утверждённые' : 'В опубликованных матчах'}</h3>
        <span>{teams.length}{planned && ' из ' + planned}</span>
      </div>
      {firstTeams.length ? (
        <>
          <ul>{firstTeams.map(team => <li key={team.id}>{team.title}</li>)}</ul>
          {!!remainingTeams.length && (
            <details className={styles.moreTeams}>
              <summary>
                <span>Показать все команды ({teams.length})</span>
                <span>Свернуть список</span>
              </summary>
              <ul>{remainingTeams.map(team => <li key={team.id}>{team.title}</li>)}</ul>
            </details>
          )}
        </>
      ) : <p className={styles.noTeams}>Утверждённых команд пока нет.</p>}
    </div>
  )
}

export async function TournamentOverview({ id, catalogPage, resultsQuery }: {
  id: number
  catalogPage: number
  resultsQuery: CatalogQuery
}) {
  const fromPage = pageParam(catalogPage)
  const path = '/tournaments/' + id
  const back = catalogHref('/tournaments', { page: fromPage })
  const retry = catalogHref(path, { fromPage, query: resultsQuery.query, page: pageParam(resultsQuery.page) })
  const tokens = await session()
  if (!tokens) return (
    <div className={sections.page}>
      <h1 className={sections.title}>Турнир №{id}</h1>
      <EmptyState message="Войдите, чтобы посмотреть турнир."><Link href="/login">Войти</Link></EmptyState>
    </div>
  )

  const { access } = tokens
  const [detail, identity] = await Promise.all([findCatalogTournament(access, id, catalogPage), currentUser(access)])
  if (detail.expired || identity.expired) return <RenewSession />
  if (detail.missing) notFound()
  if (!detail.value) return <ErrorState message={detail.error} retryHref={detail.error === forbidden ? undefined : retry} />

  const tournament = detail.value
  const roles = identity.user?.roles ?? []
  const now = new Date()
  const timestamp = now.getTime()
  const reachedStartDate = tournament.startDate !== null && tournament.startDate <= now.toISOString().slice(0, 10)
  const [teams, schedule, results, upcoming] = await Promise.all([
    roles.includes('ROLE_ORGANIZER') ? loadApprovedTeams(access, id) : null,
    roles.some(role => role === 'ROLE_ORGANIZER' || role === 'ROLE_COACH' || role === 'ROLE_PLAYER')
      ? loadPublishedSchedule(access, id) : null,
    loadTournamentResults(access, id, tournament.title),
    loadUpcomingTournamentTeams(access, id, tournament.title),
  ])
  if (teams?.expired || schedule?.expired || results.expired || upcoming.expired) return <RenewSession />

  const fixtures = schedule?.value ?? []
  const approved = teams?.value
  const matches = results.value ?? []
  const started = reachedStartDate || !!matches.length || fixtures.some(match => Date.parse(match.start) <= timestamp)
  const hasUpcoming = !!upcoming.value?.length
  const inProgress = started && (hasUpcoming || fixtures.some(match => Date.parse(match.end) > timestamp))
  const published = !!fixtures.length || hasUpcoming
  const draw = !started && !published && approved ? await loadDrawPhase(access, id) : null
  if (draw?.expired) return <RenewSession />

  const recruiting = !!draw?.value && draw.value !== 'CONFIRMED' && !!approved
    && approved.length < tournament.plannedTeamCount
  let status = 'До начала турнира'
  if (inProgress) status = 'Турнир идёт'
  else if (started) status = 'Турнир начался'
  else if (published) status = 'Расписание опубликовано'
  else if (draw?.value === 'CONFIRMED') status = 'Набор завершён'
  else if (approved && approved.length >= tournament.plannedTeamCount) status = 'Команды набраны'
  else if (recruiting) status = 'Набор команд'
  const isLeague = tournament.formatCode === 'CHAMPIONSHIP'
  const teamError = teams?.error ?? identity.error
  const matchTeams = new Map<number, Team>(upcoming.value?.map(team => [team.id, team]))
  for (const match of fixtures) {
    matchTeams.set(match.firstTeam.id, match.firstTeam)
    matchTeams.set(match.secondTeam.id, match.secondTeam)
  }
  for (const match of matches) {
    matchTeams.set(match.firstTeamId, { id: match.firstTeamId, title: match.firstTeam })
    matchTeams.set(match.secondTeamId, { id: match.secondTeamId, title: match.secondTeam })
  }

  return (
    <div className={sections.page}>
      <header className={styles.heading}>
        <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
          <Link href={back}>Турниры</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{tournament.title}</span>
        </nav>
        <div className={styles.title}>
          <h1 className={sections.title}>{tournament.title}</h1>
          <span className={styles.status} data-recruiting={recruiting ? true : undefined}>{status}</span>
        </div>
      </header>

      <section className={styles.summary} aria-label="О турнире">
        {tournament.description && <p>{tournament.description}</p>}
        <dl>
          <div><dt>Формат турнира</dt><dd>{tournament.format}</dd></div>
          <div><dt>Игроков в команде на поле</dt><dd>{tournament.playersPerTeam}</dd></div>
          <div>
            <dt>Дата начала</dt>
            <dd>{tournament.startDate
              ? <time dateTime={tournament.startDate}>{tournament.startDate.split('-').reverse().join('.')}</time>
              : 'Не назначена'}</dd>
          </div>
          <div>
            <dt>{approved ? 'Занято мест' : 'Команд по плану'}</dt>
            <dd>{approved ? (
              <>
                {approved.length} из {tournament.plannedTeamCount}
                <progress aria-label="Занято мест" max={tournament.plannedTeamCount} value={approved.length} />
              </>
            ) : tournament.plannedTeamCount}</dd>
          </div>
        </dl>
      </section>

      {!started && (
        <section className={styles.block}>
          <h2 className={sections.subtitle}>Команды</h2>
          {approved ? <TournamentTeams teams={approved} planned={tournament.plannedTeamCount} />
            : matchTeams.size ? <TournamentTeams teams={[...matchTeams.values()]} />
              : teamError && teamError !== forbidden ? <ErrorState message={teamError} retryHref={retry} />
                : <EmptyState message="Список утверждённых команд доступен организатору турнира." />}
        </section>
      )}
      {started && (
        results.error ? <ErrorState message={results.error} retryHref={results.error === forbidden ? undefined : retry} />
          : <>
            {isLeague && <TournamentStandings teams={approved ?? [...matchTeams.values()]}
              matches={matches} />}
            <TournamentResults path={path} fromPage={fromPage} query={resultsQuery} matches={matches} isLeague={isLeague} />
          </>
      )}
      {started && !isLeague && (approved || matchTeams.size > 0) && (
        <section className={styles.block}>
          <h2 className={sections.subtitle}>Команды</h2>
          <TournamentTeams teams={approved ?? [...matchTeams.values()]}
            planned={approved ? tournament.plannedTeamCount : undefined} />
        </section>
      )}
    </div>
  )
}
