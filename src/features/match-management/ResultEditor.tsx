import { outcomeNames, type ScheduledMatch } from '@/entities/match'
import { Editor, Input, Select } from '@/shared/ui'
import { confirmResult } from './result'
import styles from './ResultEditor.module.scss'

type Props = {
  match: ScheduledMatch & { score: { first: number; second: number } | null }
}

export function ResultEditor({ match }: Props) {
  const { id, firstTeam, secondTeam, score } = match
  return (
    <Editor title={score ? 'Изменить результат' : 'Подтвердить результат'} label="Подтвердить"
      submit={confirmResult.bind(null, id)}>
      <div className={styles.fields}>
        <p>1. {firstTeam}</p>
        <Input name="firstTeamScore" type="number" min="0" max="2147483647" required
          label="Голы первой команды" defaultValue={score?.first} />
        <p>2. {secondTeam}</p>
        <Input name="secondTeamScore" type="number" min="0" max="2147483647" required
          label="Голы второй команды" defaultValue={score?.second} />
        <Select name="result" label="Победитель или ничья" required defaultValue=""
          hint="Счёт должен совпасть с голами в протоколе. Удары в серии пенальти в него не входят.">
          <option value="" disabled></option>
          {Object.entries(outcomeNames).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </Select>
      </div>
    </Editor>
  )
}
