import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { RenewSession } from '@/features/auth'
import { TournamentNumber } from '@/features/team-application'
import { RosterRows } from '@/features/edit-roster'
import { ChangeImage } from '@/features/change-image'
import { privateImage } from '@/entities/session/image'
import { currentUser, loadPrivate, session } from '@/entities/session/server'
import { withSearch, type Search } from '@/entities/team'
import { catalogPath, directory, memberships, roster } from '@/entities/team/server'
import styles from './Team.module.scss'

export async function TeamCard({ id, filter }: { id: number; filter: Search }) {
  const tokens = await session()
  if (!tokens) redirect('/login')
  const { access } = tokens
  const path = '/teams/' + id
  const back = <Link href={withSearch('/teams', filter)}>Все команды</Link>
  const retry = <a href={withSearch(path, filter)}>Повторить</a>
  const failure = (message: string) => (
    <div className={styles.page}>{back}<p role="alert">{message} {retry}</p></div>
  )
  const [auth, mine] = await Promise.all([
    currentUser(access), loadPrivate('/teams/mine', access, memberships),
  ])
  if (auth.expired || mine.expired) return <RenewSession />
  if (!auth.user || !mine.value) return failure(auth.error || mine.error || 'Команды недоступны.')
  const own = mine.value.find(team => team.id === id)
  const coach = auth.user.roles.includes('ROLE_COACH') && own?.roles.includes('ROLE_COACH')
  // Отдельного GET по ID нет. Для чужой команды доступны только сведения со страницы каталога.
  const catalog = !own ? await loadPrivate(catalogPath(filter), access, directory) : null
  if (catalog?.expired) return <RenewSession />
  const item = own ?? catalog?.value?.items.find(team => team.id === id)
  if (!item) return failure(catalog?.error || 'На этой странице команда не найдена. Откройте её из каталога.')
  const [squad, picture] = coach ? await Promise.all([
    loadPrivate(path + '/roster', access, data => roster(data, id)),
    privateImage(path + '/logo', access),
  ]) : [null, null]
  if (squad?.expired || picture?.expired) return <RenewSession />
  return (
    <div className={styles.page}>
      <header>
        <nav className={styles.trail}><Link href="/account">Личный кабинет</Link> / {back}</nav>
        <div className={styles.identity}>
          {picture?.value
            ? <Image className={styles.logo} unoptimized src={picture.value} width={72} height={72} alt="Логотип" />
            : <span className={styles.logo} aria-hidden>{item.title.slice(0, 2).toUpperCase()}</span>}
          <div><h1>{item.title}</h1><p>Команда №{id}</p></div>
        </div>
      </header>
      {!coach && <p className={styles.panel}>Основной состав доступен только тренеру этой команды.</p>}
      {coach && <section className={styles.panel}>
        <div className={styles.row}>
          <div><p>Тренер</p><strong>{auth.user.username}</strong></div>
          {squad?.value && <div><p>Игроков в составе</p><strong>{squad.value.players.length}</strong></div>}
          <details>
            <summary>Изменить логотип</summary>
            <ChangeImage teamId={id} />
          </details>
        </div>
        {picture?.error && <p role="alert">Логотип. {picture.error} {retry}</p>}
      </section>}
      {squad?.error && <p role="alert">{squad.error} {retry}</p>}
      {squad?.value && <section className={styles.section}>
        <div className={styles.row}>
          <h2>Основной состав</h2>
          <Link className={styles.action} href={path + '/players'}>Добавить футболиста</Link>
        </div>
        {!squad.value.players.length && <p>В составе пока нет футболистов.</p>}
        <RosterRows team={id} players={squad.value.players} />
        <details>
          <summary>Состав на турнир</summary>
          <TournamentNumber team={id} />
        </details>
      </section>}
    </div>
  )
}
