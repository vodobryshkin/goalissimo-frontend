import { eventNames, type MatchEvent } from '@/entities/match'
import { Editor } from '@/shared/ui'
import { deleteEvent, saveEvent } from './events'
import { EventFields } from './EventFields'

export function EventEditor({ id, event = null }: { id: number; event?: MatchEvent | null }) {
  return (
    <>
      <Editor title={event ? 'Изменить' : 'Добавить событие'} label="Сохранить"
        submit={saveEvent.bind(null, id, event)}>
        <EventFields event={event} />
      </Editor>
      {event && (
        <Editor title="Удалить" label="Подтвердить удаление" submit={deleteEvent.bind(null, id, event)}>
          <p>Удалить событие «{eventNames[event.type]}»? {event.description}</p>
        </Editor>
      )}
    </>
  )
}
