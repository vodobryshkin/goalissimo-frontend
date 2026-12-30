import { NewTeam, TeamActions } from '@/features/tournament-management'
import { RenewSession } from '@/features/auth'
import { loadPrivate } from '@/entities/session/server'
import { parseParticipants } from '@/entities/tournament/server'
import { authorize, Failure } from './access'
import { StageNav } from './StageNav'
import styles from './Tournament.module.scss'

export async function Teams({ id }: { id: number }) {
  const path = '/tournaments/' + id + '/teams'
  const auth = await authorize(path)
  if (auth.notice) return auth.notice
  const result = await loadPrivate(path, auth.access, parseParticipants)
  if (result.expired) return <RenewSession />
  if (!result.value) return <Failure error={result.error} path={path} />
  const { participants, availableTeams } = result.value
  return (
    <>
      <StageNav id={id} />
      <p>Передайте тренеру номер турнира №{id} или скопируйте <a href={'/tournaments/' + id + '/apply'}>
        ссылку на подачу заявки</a>.</p>
      <div className={styles.columns}>
        {[participants, availableTeams].map((teams, index) => (
          <section key={index} className={styles.panel}>
            <h2>{index ? 'Доступные команды' : 'Участники'} · {teams.length}</h2>
            {!teams.length && <p>{index ? 'Нет доступных команд.' : 'Добавьте команды из списка доступных.'}</p>}
            <ul className={styles.list}>
              {teams.map(team => (
                <li key={team.id}>
                  <strong>{team.title} · №{team.id}</strong>
                  <TeamActions id={id} team={team} member={index === 0} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <section className={styles.panel}>
        <h2>Новая команда</h2>
        <NewTeam />
      </section>
    </>
  )
}
