import { RenewSession } from '@/features/auth'
import { Apply } from '@/features/team-application'
import { loadPrivate } from '@/entities/session/server'
import { memberships } from '@/entities/team/server'
import { authorize, Failure } from './access'
import styles from './Tournament.module.scss'

export async function Application({ id }: { id: number }) {
  const path = '/tournaments/' + id + '/apply'
  const auth = await authorize(path, ['ROLE_COACH'])
  if (auth.notice) return auth.notice
  const mine = await loadPrivate('/teams/mine', auth.access, memberships)
  if (mine.expired) return <RenewSession />
  if (!mine.value) return <Failure error={mine.error} path={path} />
  const teams = mine.value.filter(item => item.roles.includes('ROLE_COACH'))
    .map(({ id, title }) => ({ id, title }))
  return (
    <section className={styles.panel}>
      <h2>Заявка на участие в турнире</h2>
      {teams.length ? <Apply key={id} id={id} teams={teams} /> :
        <p>Нет команд, в которых вы назначены тренером. Обратитесь к организатору.</p>}
    </section>
  )
}
