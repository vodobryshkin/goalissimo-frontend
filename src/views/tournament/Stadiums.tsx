import Link from 'next/link'
import { RenewSession } from '@/features/auth'
import { VenueEditor, WindowEditor } from '@/features/tournament-management'
import { displayTime } from '@/entities/tournament'
import { parseDraw, parseVenues } from '@/entities/tournament/server'
import { authorize, Failure } from './access'
import { readStage } from './read'
import { StageNav } from './StageNav'
import styles from './Tournament.module.scss'

export async function Stadiums({ id }: { id: number }) {
  const root = '/tournaments/' + id
  const path = root + '/stadiums'
  const auth = await authorize(path)
  if (auth.notice) return auth.notice
  const [result, draw] = await Promise.all([
    readStage(path, auth.access, parseVenues),
    readStage(root + '/draw', auth.access, parseDraw, 'DRAW_NOT_FOUND'),
  ])
  if (result.expired || draw.expired) return <RenewSession />
  if (!result.value || draw.error) return <Failure path={path} error={result.error || draw.error || 'Нет данных.'} />
  return (
    <>
      <StageNav id={id} />
      <div className={styles.notice}>
        {draw.value?.phase === 'CONFIRMED' ? 'Жеребьёвка подтверждена.' :
          <Link href={root + '/draw'}>До составления расписания подтвердите жеребьёвку.</Link>}
        {' '}Время указано по Москве (UTC+3).
      </div>
      <section className={styles.panel}>
        <div className={styles.row}>
          <h2>Доступность стадионов</h2>
          <VenueEditor id={id} />
        </div>
        {!result.value.length ? <p>Площадок пока нет. Добавьте стадион и укажите свободное время.</p> :
          <table className={styles.table}>
            <thead><tr><th scope="col">Стадион</th><th scope="col">Свободное время</th></tr></thead>
            <tbody>
              {result.value.map(venue => (
                <tr key={venue.stadiumId}>
                  <th scope="row">
                    <h3>{venue.title}</h3>
                    <p>{venue.city}, {venue.address}</p>
                    {venue.capacity !== null && <p>Вместимость · {venue.capacity}</p>}
                    <VenueEditor id={id} venue={venue} />
                  </th>
                  <td>
                    {!venue.windows.length && <p>Интервалов пока нет.</p>}
                    {venue.windows.map(interval => (
                      <div className={styles.slot} key={interval.start + interval.end}>
                        <strong>{displayTime(interval.start)} — {displayTime(interval.end)}</strong>
                        <div className={styles.row}>
                          <WindowEditor id={id} stadium={venue.stadiumId} interval={interval} />
                        </div>
                      </div>
                    ))}
                    <WindowEditor id={id} stadium={venue.stadiumId} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>}
      </section>
    </>
  )
}
