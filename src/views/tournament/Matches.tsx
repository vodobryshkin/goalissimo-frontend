import { MoveMatch } from '@/features/tournament-management'
import { displayTime, type Fixture, type Venue } from '@/entities/tournament'
import styles from './Tournament.module.scss'

export function Matches({ matches, edit }: {
  matches: Fixture[]
  edit?: { id: number; draft: number; venues: Venue[] }
}) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Команды</th>
          <th scope="col">Время, МСК</th>
          <th scope="col">Стадион</th>
          {edit && <th scope="col">Действие</th>}
        </tr>
      </thead>
      <tbody>
        {matches.map(match => (
          <tr key={match.id}>
            <th scope="row"><strong>{match.firstTeam.title} — {match.secondTeam.title}</strong></th>
            <td>
              <time dateTime={match.start}>{displayTime(match.start)}</time> —{' '}
              <time dateTime={match.end}>{displayTime(match.end)}</time>
            </td>
            <td><strong>{match.stadium.title}</strong><p>{match.stadium.city}, {match.stadium.address}</p></td>
            {edit && <td><MoveMatch {...edit} match={match} /></td>}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
