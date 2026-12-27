import { moscowTime, type Interval, type Venue } from '@/entities/tournament'
import { Input } from '@/shared/ui'
import { Editor } from './Editor'
import { ActionForm } from './ActionForm'
import { saveVenue, saveWindow } from './stadiums'

export function VenueEditor({ id, venue }: { id: number; venue?: Venue }) {
  return (
    <Editor submit={saveVenue.bind(null, id, venue?.stadiumId ?? null)}
      title={venue ? 'Изменить стадион' : 'Добавить стадион'} label="Сохранить">
      <Input name="title" label="Название" required maxLength={255} defaultValue={venue?.title} />
      <Input name="city" label="Город" required maxLength={255} defaultValue={venue?.city} />
      <Input name="address" label="Адрес" required maxLength={255} defaultValue={venue?.address} />
      <Input name="capacity" type="number" min="0" label="Вместимость" defaultValue={venue?.capacity ?? ''} />
    </Editor>
  )
}

export function WindowEditor({ id, stadium, interval }: { id: number; stadium: number; interval?: Interval }) {
  return (
    <>
      <Editor title={interval ? 'Изменить интервал' : 'Добавить интервал'} label="Сохранить"
        submit={saveWindow.bind(null, id, stadium, interval ?? null, false)}>
        <Input name="start" label="Начало, МСК" type="datetime-local" required
          defaultValue={interval && moscowTime(interval.start)} />
        <Input name="end" label="Конец, МСК" type="datetime-local" required
          defaultValue={interval && moscowTime(interval.end)} />
      </Editor>
      {interval && <ActionForm submit={saveWindow.bind(null, id, stadium, interval, true)}
        label="Удалить" confirm="Удалить этот интервал?" secondary />}
    </>
  )
}
