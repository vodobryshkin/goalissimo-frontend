import Link from 'next/link'
import { RenewSession } from '@/features/auth'
import { DrawActions } from '@/features/tournament-management'
import { parseDraw, parseParticipants } from '@/entities/tournament/server'
import { authorize, Failure } from './access'
import { readStage } from './read'
import { StageNav } from './StageNav'
import styles from './Tournament.module.scss'

export async function Draw({ id }: { id: number }) {
  const root = '/tournaments/' + id
  const path = root + '/draw'
  const auth = await authorize(path)
  if (auth.notice) return auth.notice
  const [selection, current] = await Promise.all([
    readStage(root + '/teams', auth.access, parseParticipants),
    readStage(path, auth.access, parseDraw, 'DRAW_NOT_FOUND'),
  ])
  if (selection.expired || current.expired) return <RenewSession />
  if (!selection.value || current.error || (current.value && current.value.tournamentId !== id)) {
    return <Failure path={path} error={selection.error || current.error || 'Проверьте данные турнира.'} />
  }
  const teams = selection.value.participants
  const names = new Map(teams.map(team => [team.id, team.title]))
  const draw = current.value
  const drawn = new Set(draw?.rows.flat())
  const stale = draw && (drawn.size !== names.size || teams.some(team => !drawn.has(team.id)))
  const confirmed = draw?.phase === 'CONFIRMED'
  const pots = draw?.phase === 'POTS_READY'
  return (
    <>
      <StageNav id={id} />
      <section className={styles.panel}>
        <h2>Жеребьёвка{draw && ' №' + draw.id}</h2>
        {!draw && <p>В турнире команд — {teams.length}. Жеребьёвка ещё не проводилась.</p>}
        {stale && <p role="alert">Состав изменился. Проведите жеребьёвку заново.</p>}
        {draw && !stale && (
          <>
            <p>{confirmed ? 'Жеребьёвка подтверждена.' : pots ? 'Проверьте корзины.' : 'Проверьте результат перед подтверждением.'}</p>
            <div className={styles.columns}>
              {draw.rows.map((row, index) => (
                <div key={index} className={styles.panel}>
                  <h3>{draw.label} {draw.label !== 'Порядок команд' && index + 1}</h3>
                  <ol>{row.map(team => <li key={team}>{names.get(team)}</li>)}</ol>
                  {draw.label === 'Пара' && row.length === 1 && <p>Проход без игры</p>}
                </div>
              ))}
            </div>
          </>
        )}
        {teams.length < 2 ? <Link href={root + '/teams'}>Добавьте хотя бы две команды</Link> :
          !confirmed && <DrawActions key={draw?.id} id={id} teams={teams}
            previous={stale ? null : draw?.id ?? null} pots={pots} />}
      </section>
    </>
  )
}
