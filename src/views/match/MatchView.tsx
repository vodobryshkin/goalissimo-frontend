import Link from 'next/link'
import { notFound } from 'next/navigation'
import { eventNames, matchDay, matchListParams, matchTime } from '@/entities/match'
import { loadEvents, loadMatch } from '@/entities/match/server'
import { session } from '@/entities/session/server'
import { AssignReferee, EventEditor, ResultEditor } from '@/features/match-management'
import { RenewSession } from '@/features/auth'
import { isId } from '@/shared/api/page'
import { forbidden } from '@/shared/api/server'
import { catalogHref, type SearchParams } from '@/shared/lib/catalog-query'
import { EmptyState, ErrorState } from '@/shared/ui'
import sections from '@/shared/styles/section.module.scss'
import { matchAccess } from './access'
import styles from './MatchView.module.scss'

export async function MatchView({ id: raw, search }: {
  id: string
  search: SearchParams
}) {
  const id = Number(raw)
  if (!/^[1-9]\d*$/.test(raw) || !isId(id)) notFound()
  const tokens = await session()
  if (!tokens) return (
    <EmptyState message="Войдите, чтобы открыть матч."><Link href="/login">Войти</Link></EmptyState>
  )

  const params = matchListParams(search)
  const from = typeof search.from === 'string' ? search.from : ''
  const retry = catalogHref('/matches/' + id, { ...params, from })
  const listAnchor = from === 'results' ? '#match-results' : from === 'pending' ? '#pending-results' : ''
  const list = catalogHref('/matches', params) + listAnchor
  const result = await loadMatch(tokens.access, id)
  if (result.expired) return <RenewSession />
  if (result.missing) notFound()
  if (!result.value) return <ErrorState message={result.error} retryHref={result.error === forbidden ? undefined : retry} />
  const match = result.value
  const [events, access] = await Promise.all([
    loadEvents(tokens.access, id),
    matchAccess(tokens.access, match.tournamentId),
  ])
  if (events.expired || access.expired) return <RenewSession />
  const editor = access.owner || (access.referee && match.refereeId !== null)
  const started = result.now >= Date.parse(match.start)
  const ended = result.now >= Date.parse(match.end)
  const editable = editor && started && !!events.value
  const day = matchDay(match.start)
  const endDay = matchDay(match.end)

  return (
    <div className={sections.page}>
      <div className={sections.toolbar}>
        <h1 className={sections.title}>Матч №{id}</h1>
        {from === 'home' ? <Link href="/">На главную</Link>
          : from === 'schedule' ? <Link href={'/tournaments/' + match.tournamentId + '/schedule'}>К расписанию турнира</Link>
          : <Link href={list}>К списку матчей</Link>}
      </div>
      <section className={styles.summary}>
        <h2>{match.competition}</h2>
        <div className={styles.score}>
          <span>{match.firstTeam}</span>
          <strong>{match.score ? match.score.first + ':' + match.score.second : '—'}</strong>
          <span>{match.secondTeam}</span>
        </div>
        {!match.score && <p>Результат пока не подтверждён</p>}
        <p>
          <time dateTime={match.start}>{day} · {matchTime(match.start)}</time> —{' '}
          <time dateTime={match.end}>{day !== endDay && endDay + ' · '}{matchTime(match.end)}</time> МСК
        </p>
        <p>{match.venue}</p>
        <p><Link href="#protocol">Открыть протокол</Link></p>
      </section>
      <div className={sections.toolbar}>
        <strong>{match.refereeId ? 'Судья №' + match.refereeId : 'Судья не назначен'}</strong>
        {access.owner && <AssignReferee id={id} refereeId={match.refereeId} />}
        {access.error && <ErrorState message={access.error} retryHref={retry} />}
      </div>
      <section id="protocol" className={styles.events} aria-labelledby="match-events-title">
        <div className={sections.toolbar}>
          <h2 id="match-events-title" className={sections.subtitle}>События матча</h2>
          {editable && <EventEditor id={id} />}
        </div>
        {!access.owner && (
          <p>Изменять протокол могут владелец турнира и назначенный судья.
            {editor && ' Сервер проверит назначение при сохранении.'}</p>
        )}
        {editor && !started && (
          <p>События можно добавлять с начала матча. <a href={retry}>Обновить протокол</a></p>
        )}
        {events.error ? <ErrorState message={events.error} retryHref={events.error === forbidden ? undefined : retry} />
          : events.value?.length ? (
            <ol className={styles.list}>
              {events.value.map(event => (
                <li key={event.id}>
                  <strong>{eventNames[event.type]}</strong>
                  <div>
                    <p>{event.description}</p>
                    {event.playerId && <span>Игрок №{event.playerId}</span>}
                  </div>
                  {editable && <div className={styles.actions}><EventEditor id={id} event={event} /></div>}
                </li>
              ))}
            </ol>
          ) : <EmptyState message="Событий пока нет." />}
      </section>
      {editable && (
        <section className={styles.events}>
          <h2 className={sections.subtitle}>Результат</h2>
          {ended ? (
            <div className={sections.toolbar}>
              <p>{match.score ? 'После изменения голов подтвердите счёт повторно.' : 'Проверьте голы перед подтверждением.'}</p>
              <ResultEditor match={match} />
            </div>
          ) : <p>Итог можно подтвердить после окончания матча. <a href={retry}>Обновить протокол</a></p>}
        </section>
      )}
      {match.score && (
        <nav className={sections.toolbar} aria-label="Итоги матча">
          <Link href={catalogHref('/matches', { resultsQuery: match.competition }) + '#match-results'}>
            Результаты турнира
          </Link>
          <Link href={catalogHref('/statistics', { query: match.firstTeam })}>Статистика · {match.firstTeam}</Link>
          <Link href={catalogHref('/statistics', { query: match.secondTeam })}>Статистика · {match.secondTeam}</Link>
          <Link href="/statistics?tab=players">Статистика футболистов</Link>
        </nav>
      )}
    </div>
  )
}
