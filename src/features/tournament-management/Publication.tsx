import { ActionForm } from './ActionForm'
import { publish } from './schedule'

export function Publication({ id, draft }: { id: number; draft: number }) {
  return (
    <ActionForm submit={publish.bind(null, id, draft)} label="Опубликовать расписание"
      confirm="Опубликовать расписание для участников турнира? Черновик будет удалён." />
  )
}
