import { Input } from '@/shared/ui'
import { moscowTime, type Fixture, type Venue } from '@/entities/tournament'
import { generate, moveMatch } from './schedule'
import { ActionForm } from './ActionForm'
import { Editor } from './Editor'

export function GenerateDraft({ id, replace }: { id: number; replace: boolean }) {
  const duration = <Input name="durationMinutes" label="Длительность матча, мин" type="number" min="1" required />
  return replace ? (
    <Editor title="Пересоздать черновик" label="Заменить черновик" submit={generate.bind(null, id)}>
      <p>Текущий черновик и все переносы в нём будут заменены.</p>
      {duration}
    </Editor>
  ) : (
    <ActionForm label="Сформировать черновик" submit={generate.bind(null, id)}>{duration}</ActionForm>
  )
}

export function MoveMatch({ id, draft, match, venues }: {
  id: number; draft: number; match: Fixture; venues: Venue[]
}) {
  return (
    <Editor title="Перенести матч" label="Сохранить" submit={moveMatch.bind(null, id, draft, match.id)}>
      <label>Стадион
        <select name="stadiumId" defaultValue={match.stadium.id} required>
          {venues.map(venue => <option key={venue.stadiumId} value={venue.stadiumId}>
            {venue.title} · {venue.city}, {venue.address}
          </option>)}
        </select>
      </label>
      <Input type="datetime-local" label="Новое начало, МСК" name="start"
        defaultValue={moscowTime(match.start)} required />
    </Editor>
  )
}
