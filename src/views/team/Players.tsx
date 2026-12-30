import Link from 'next/link'
import { redirect } from 'next/navigation'
import { RenewSession } from '@/features/auth'
import { RosterRows } from '@/features/edit-roster'
import { loadPrivate, session } from '@/entities/session/server'
import { withSearch, type Search } from '@/entities/team'
import { catalogPath, playerDirectory, roster } from '@/entities/team/server'
import { Pages, SearchBar } from './SearchBar'
import styles from './Team.module.scss'

export async function Players({ id, filter }: { id: number; filter: Search }) {
  const tokens = await session()
  if (!tokens) redirect('/login')
  const team = '/teams/' + id
  const path = team + '/players'
  const squad = await loadPrivate(team + '/roster', tokens.access, data => roster(data, id))
  if (squad.expired) return <RenewSession />
  const back = <Link href={team}>← К команде</Link>
  const retry = <a href={withSearch(path, filter)}>Повторить</a>
  if (!squad.value) return <div className={styles.page}>{back}<p role="alert">{squad.error} {retry}</p></div>
  const result = await loadPrivate(catalogPath(filter, 'players'), tokens.access, playerDirectory)
  if (result.expired) return <RenewSession />
  const current = new Set(squad.value.players.map(player => player.id))
  const available = new Set(squad.value.availablePlayers.map(player => player.id))
  const players = result.value?.items.map(player => ({
    ...player, unavailable: current.has(player.id) ? 'В составе' : !available.has(player.id) ? 'Недоступен' : undefined,
  }))
  return (
    <div className={styles.page}>
      {back}
      <header>
        <h1>Добавить футболиста</h1>
        <p>{squad.value.team.title} · Основной состав</p>
      </header>
      <SearchBar path={path} filter={filter} label="Поиск по имени или фамилии" />
      {result.error && <p role="alert">{result.error} {retry}</p>}
      {players && result.value && <section className={styles.section}>
        {!players.length && <p>Футболисты не найдены.</p>}
        <RosterRows team={id} players={players} adding />
        <Pages path={path} filter={filter} count={result.value.totalPages} />
      </section>}
    </div>
  )
}
