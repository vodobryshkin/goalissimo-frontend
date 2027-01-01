import Image from 'next/image'
import Link from 'next/link'
import { RenewSession } from '@/features/auth'
import { TournamentNumber } from '@/features/team-application'
import { ChangeImage } from '@/features/change-image'
import { roleName, type User } from '@/entities/session'
import { RequestRole, ReviewQueue } from '@/features/role-applications'
import { profiles } from '@/entities/profile'
import { requestedRoles, statusLabels } from '@/entities/role-application'
import { accountData } from './data'
import styles from './Account.module.scss'

function pageLink(page: number) {
  return page ? '/account?page=' + (page + 1) : '/account'
}

export async function AccountView({ user, access, page }: {
  user: User
  access: string
  page: number
}) {
  const organizer = user.roles.includes('ROLE_ORGANIZER')
  const canViewSchedule = organizer || user.roles.includes('ROLE_PLAYER') || user.roles.includes('ROLE_COACH')
  const { memberships, competitions, picture, mine, queue } = await accountData(access, page, organizer)
  const needsRefresh = mine.value?.some(item =>
    item.status === 'APPROVED' && !user.roles.includes('ROLE_' + item.role))
  if (memberships.expired || competitions.expired || picture.expired
    || mine.expired || queue?.expired || needsRefresh) return <RenewSession />
  const choices = requestedRoles.filter(role =>
    !user.roles.includes('ROLE_' + role)
    && !mine.value?.some(item => item.role === role && item.status === 'PENDING'))
  const teams = memberships.value
  const tournaments = competitions.value
  const retry = <a href={pageLink(page)}>Повторить</a>

  return (
    <div className={styles.page}>
      <h1>Личный кабинет</h1>
      <div className={styles.overview}>
        <section className={styles.profile}>
          <div className={styles.identity}>
            {picture.value && <Image unoptimized src={picture.value} width={72} height={72} alt="Аватар" />}
            <div>
              <h2>{user.username}</h2>
              <p>{user.roles.map(roleName).join(' · ')}</p>
            </div>
          </div>
          {picture.error && <p role="alert">Аватар. {picture.error} {retry}</p>}
          <ChangeImage />
        </section>
        <section className={styles.teams}>
          <h2>Мои команды</h2>
          <Link href="/teams">Каталог команд</Link>
          {memberships.error && <p role="alert">{memberships.error} {retry}</p>}
          {teams && (teams.length ? (
            <ul>
              {teams.map(team => (
                <li key={team.id}>
                  <strong><Link href={'/teams/' + team.id}>{team.title}</Link></strong>
                  <span>{team.roles.map(roleName).join(' · ')}</span>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <h3>Команда пока не привязана</h3>
              <p>Здесь появятся команды, в которых вы играете или работаете тренером.</p>
              <Link href="/tournaments">Посмотреть турниры</Link>
            </>
          ))}
        </section>
      </div>
      <section>
        <h2>Мои турниры</h2>
        {user.roles.includes('ROLE_COACH') && <div className={styles.panel}>
          <h3>Заявить команду на турнир</h3>
          <TournamentNumber />
        </div>}
        {organizer && <div className={styles.organizerLinks}>
          <Link href="/tournaments/new">Создать турнир</Link>
          <Link href="/matches">Матчи и расписание</Link>
        </div>}
        <div className={styles.panel}>
          {competitions.error && <p role="alert">{competitions.error} {retry}</p>}
          {tournaments && (
            <>
              {tournaments.items.length ? (
                <ul>
                  {tournaments.items.map(item => (
                    <li key={item.id}>
                      <strong>{item.title}</strong>
                      {organizer && <Link href={'/tournaments/' + item.id + '/teams'}>Управление</Link>}
                      {canViewSchedule && <Link href={'/tournaments/' + item.id + '/schedule'}>Расписание</Link>}
                      <span>{item.format}</span>
                      {item.startDate && <time dateTime={item.startDate}>
                        {item.startDate.split('-').reverse().join('.')}
                      </time>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{page ? 'На этой странице турниров нет.' : 'У вас пока нет турниров.'}</p>
              )}
              {(page > 0 || tournaments.totalPages > 1) && (
                <nav aria-label="Страницы турниров">
                  {page > 0 && <Link href={pageLink(page - 1)}>Назад</Link>}
                  <span>Страница {page + 1}</span>
                  {page + 1 < tournaments.totalPages && <Link href={pageLink(page + 1)}>Далее</Link>}
                </nav>
              )}
            </>
          )}
        </div>
      </section>
      <section>
        <h2>Мои заявки на роли</h2>
        <div className={styles.panel}>
          {mine.error && <p role="alert">{mine.error} {retry}</p>}
          {mine.value && (
            <>
              {mine.value.length ? (
                <ul aria-live="polite">
                  {mine.value.map(item => (
                    <li key={item.id}>
                      <strong>№{item.id} · {profiles[item.role]}</strong>
                      <span>{statusLabels[item.status]}</span>
                    </li>
                  ))}
                </ul>
              ) : <p>Вы пока не подавали заявок.</p>}
              <RequestRole choices={choices} />
            </>
          )}
        </div>
      </section>
      {queue && (
        <section>
          <h2>Заявки на рассмотрении</h2>
          <div className={styles.panel}>
            {queue.error && <p role="alert">{queue.error} {retry}</p>}
            {queue.value && <ReviewQueue items={queue.value} userId={user.id} />}
          </div>
        </section>
      )}
    </div>
  )
}
