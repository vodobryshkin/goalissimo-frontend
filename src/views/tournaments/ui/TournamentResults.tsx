import Link from 'next/link'
import type { TournamentMatchResult } from '@/entities/match/server'
import type { Team } from '@/entities/tournament'
import { catalogHref, pageParam, type CatalogQuery } from '@/shared/lib/catalog-query'
import { EmptyState, PageNavigation, SearchForm } from '@/shared/ui'
import sections from '@/shared/styles/section.module.scss'
import { leagueStandings } from '../model/standings'
import styles from './TournamentOverview.module.scss'

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Moscow', day: '2-digit', month: '2-digit', year: 'numeric',
})

export function TournamentStandings({ teams, matches }: { teams: Team[]; matches: TournamentMatchResult[] }) {
  const rows = leagueStandings(teams, matches)

  return (
    <section className={styles.block}>
      <h2 className={sections.subtitle} id="tournament-standings">Турнирная таблица</h2>
      {rows.length ? (
        <>
          <div className={styles.tableFrame} role="region" aria-labelledby="tournament-standings" tabIndex={0}>
            <table className={styles.standings} aria-labelledby="tournament-standings">
              <thead>
                <tr>
                  <th scope="col">Место</th>
                  <th scope="col">Команда</th>
                  <th scope="col" aria-label="Игры">И</th>
                  <th scope="col" aria-label="Победы">В</th>
                  <th scope="col" aria-label="Ничьи">Н</th>
                  <th scope="col" aria-label="Поражения">П</th>
                  <th scope="col">Мячи</th>
                  <th scope="col">Разница</th>
                  <th scope="col" aria-label="Очки">О</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(team => {
                  const difference = team.scored - team.conceded
                  return (
                    <tr key={team.id}>
                      <td>{team.place}</td>
                      <th scope="row">{team.title}</th>
                      <td>{team.played}</td>
                      <td>{team.wins}</td>
                      <td>{team.draws}</td>
                      <td>{team.losses}</td>
                      <td>{team.scored}:{team.conceded}</td>
                      <td>{difference > 0 && '+'}{difference}</td>
                      <td><strong>{team.points}</strong></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className={styles.hint}>По игровому счёту подтверждённых матчей. За победу — 3 очка, за ничью — 1.</p>
        </>
      ) : <EmptyState message="Таблица появится, когда будут известны команды или результаты матчей." />}
    </section>
  )
}

export function TournamentResults({ path, fromPage, query, matches, isLeague }: {
  path: string
  fromPage: string
  query: CatalogQuery
  matches: TournamentMatchResult[]
  isLeague: boolean
}) {
  const search = query.query.toLocaleLowerCase('ru')
  const filtered = search
    ? matches.filter(match => [match.firstTeam, match.secondTeam].some(team => team.toLocaleLowerCase('ru').includes(search)))
    : matches
  const start = query.page * query.size
  const visible = filtered.slice(start, start + query.size)
  const totalPages = Math.ceil(filtered.length / query.size)
  const emptyMessage = !matches.length ? 'Подтверждённых результатов пока нет.'
    : !filtered.length ? 'По запросу матчи не найдены.' : 'На этой странице матчи не найдены.'
  const pageHref = (page: number) => catalogHref(path, {
    fromPage, query: query.query, page: pageParam(page),
  }) + '#tournament-results'

  return (
    <section className={styles.block}>
      <div className={sections.toolbar}>
        <h2 className={sections.subtitle} id="tournament-results">{isLeague ? 'Результаты матчей' : 'Результаты кубка'}</h2>
        {!!matches.length && (
          <SearchForm action={path + '#tournament-results'} name="query" label="Поиск по команде" placeholder="Поиск по команде"
            query={query.query} preserve={{ fromPage }} />
        )}
      </div>
      {visible.length ? (
        <div className={styles.tableFrame}>
          <table className={styles.results} aria-labelledby="tournament-results">
            <thead>
              <tr><th scope="col">Матч</th><th scope="col">Счёт</th><th scope="col">Дата</th></tr>
            </thead>
            <tbody>
              {visible.map(match => (
                <tr key={match.id}>
                  <th scope="row">
                    <Link href={'/matches/' + match.id}>{match.firstTeam} — {match.secondTeam}</Link>
                  </th>
                  <td><strong>{match.firstTeamScore}:{match.secondTeamScore}</strong></td>
                  <td><time dateTime={match.start}>{dateFormat.format(new Date(match.start))}</time></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState message={emptyMessage} />}
      <div className={sections.toolbar}>
        {!!visible.length && <p className={styles.hint}>Показано {start + 1}–{start + visible.length} из {filtered.length} матчей</p>}
        <PageNavigation page={query.page} totalPages={totalPages} href={pageHref} label="Страницы результатов турнира" />
      </div>
    </section>
  )
}
