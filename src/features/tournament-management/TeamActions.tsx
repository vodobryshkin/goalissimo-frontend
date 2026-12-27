import { Input } from '@/shared/ui'
import type { Team } from '@/entities/tournament'
import { ActionForm } from './ActionForm'
import { assignCoach, createTeam, membership } from './teams'

export function NewTeam() {
  return (
    <ActionForm submit={createTeam} label="Создать команду" success="Команда создана." reset>
      <Input name="title" label="Название команды" required maxLength={255} />
    </ActionForm>
  )
}

export function TeamActions({ id, team, member }: { id: number; team: Team; member: boolean }) {
  return (
    <>
      <ActionForm submit={membership.bind(null, id, team.id, !member)}
        label={member ? 'Исключить' : 'Добавить'} secondary={member}
        confirm={member ? 'Исключить «' + team.title + '» из турнира?' : undefined} />
      <details>
        <summary>Назначить тренера</summary>
        <ActionForm submit={assignCoach.bind(null, team.id)} label="Назначить"
          success="Тренер назначен." secondary reset>
          <Input label="ID пользователя" name="coach" type="number" min="1" required />
        </ActionForm>
      </details>
    </>
  )
}
