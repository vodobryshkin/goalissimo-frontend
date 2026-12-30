import { Editor, Input } from '@/shared/ui'
import { assignReferee } from './referee'

export function AssignReferee({ id, refereeId }: { id: number; refereeId: number | null }) {
  return (
    <Editor title={refereeId ? 'Заменить судью' : 'Назначить судью'} label="Сохранить"
      submit={assignReferee.bind(null, id)}>
      <Input name="refereeId" label="ID профиля судьи" type="number" min="1" max="2147483647"
        defaultValue={refereeId ?? ''} hint="Укажите номер профиля судьи. ID учётной записи может отличаться." required />
    </Editor>
  )
}
