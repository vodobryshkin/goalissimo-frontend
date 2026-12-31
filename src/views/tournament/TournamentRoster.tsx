import Link from 'next/link'
import { RenewSession } from '@/features/auth'
import { ConfirmRoster } from '@/features/confirm-roster'
import { loadPrivate } from '@/entities/session/server'
import { withSearch, type Search } from '@/entities/team'
import { roster } from '@/entities/team/server'
import { Button, SearchField } from '@/shared/ui'
import { authorize, Failure } from './access'
import styles from './TournamentRoster.module.scss'

export async function TournamentRoster({ id, team, filter }: { id: number; team: number; filter: Search }) {
  const path = '/tournaments/' + id + '/teams/' + team + '/roster'
  const auth = await authorize(path, ['ROLE_COACH'])
  if (auth.notice) return auth.notice
  const result = await loadPrivate('/teams/' + team + '/roster', auth.access, data => roster(data, team))
  if (result.expired) return <RenewSession />
  if (!result.value) return <Failure error={result.error} path={withSearch(path, filter)} />
  const squad = result.value
  const matches = squad.players.filter(player =>
    player.displayName.toLocaleLowerCase('ru').includes(filter.query.toLocaleLowerCase('ru')))
    .sort((a, b) => a.displayName.localeCompare(b.displayName, 'ru'))
  const start = filter.page * 8
  const shown = matches.slice(start, start + 8)
  return (
    <section className={styles.section}>
      <header><h2>Состав на турнир</h2><p>{squad.team.title} · Команда №{team}</p></header>
      <div className={styles.note}>
        <strong>Состав на турнир фиксируется один раз</strong>
        <p>Сначала организатор включает команду в турнир. Затем тренер утверждает состав. Повторная отправка покажет сохранённый список.</p>
      </div>
      <div className={styles.summary}>
        <div><p>Игроков в команде</p><strong>{squad.players.length}</strong></div>
        <Link href={'/teams/' + team}>Изменить основной состав</Link>
      </div>
      <ConfirmRoster id={id} team={{ id: team, title: squad.team.title }} players={squad.players} />
      <h3>Основной состав команды</h3>
      <form key={filter.query} action={path} className={styles.row} role="search">
        <SearchField name="query" label="Поиск футболиста" placeholder="Поиск по имени или фамилии"
          maxLength={120} defaultValue={filter.query} />
        <Button type="submit" variant="secondary" compact>Найти</Button>
        {(filter.query || filter.page > 0) && <Link href={path}>Сбросить</Link>}
      </form>
      {shown.length ? (
        <table className={styles.table}>
          <thead><tr><th>ID</th><th>Футболист</th></tr></thead>
          <tbody>{shown.map(item => <tr key={item.id}><td>{item.id}</td><td>{item.displayName}</td></tr>)}</tbody>
        </table>
      ) : <p>{squad.players.length ? 'Футболисты не найдены.' : 'В команде пока нет игроков.'}</p>}
      <nav className={styles.row} aria-label="Страницы состава">
        {filter.page > 0 && <Link href={withSearch(path, { ...filter, page: filter.page - 1 })}>Назад</Link>}
        <span>Показано {shown.length} из {matches.length}</span>
        {start + 8 < matches.length && <Link href={withSearch(path, { ...filter, page: filter.page + 1 })}>Далее</Link>}
      </nav>
    </section>
  )
}
