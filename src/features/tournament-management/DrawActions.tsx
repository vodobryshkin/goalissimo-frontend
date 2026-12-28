import { Input } from '@/shared/ui'
import type { Team } from '@/entities/tournament'
import { draw, confirmDraw } from './draw'
import { ActionForm } from './ActionForm'
import styles from './Forms.module.scss'

export function DrawActions({ id, teams, previous, pots }: {
  id: number; teams: Team[]; previous: number | null; pots: boolean
}) {
  return (
    <>
      {previous && (
        <ActionForm submit={confirmDraw.bind(null, id, previous, pots)}
          label={pots ? 'Подтвердить корзины' : 'Подтвердить жеребьёвку'}
          confirm={pots ? undefined : 'После подтверждения состав турнира и жеребьёвку нельзя изменить. Продолжить?'} />
      )}
      {previous && <ActionForm submit={draw.bind(null, id, null)} label="Обновить состав"
        secondary success="Состав проверен." />}
      <ActionForm submit={draw.bind(null, id, previous)}
        label={previous ? 'Повторить жеребьёвку' : 'Провести жеребьёвку'} secondary={!!previous}>
        <details className={styles.wide}>
          <summary>Рейтинги для кубка с группами</summary>
          <p>Укажите рейтинг каждой команды для распределения по корзинам. Без рейтингов команды распределятся сразу.</p>
          {teams.map(team => <Input key={team.id} name={'rating-' + team.id} label={team.title} type="number" />)}
        </details>
      </ActionForm>
    </>
  )
}
