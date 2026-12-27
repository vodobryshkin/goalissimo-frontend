export type Team = { id: number; title: string }
export type Participants = { participants: Team[]; availableTeams: Team[] }

export function validId(id: unknown): id is number {
  return typeof id === 'number' && Number.isSafeInteger(id) && id > 0
}

export function value(data: FormData, key: string) {
  const field = data.get(key)
  return typeof field === 'string' ? field.trim() : ''
}
export { type Interval, type Venue, displayTime, moscowTime, withOffset } from './time'
export type { Fixture } from './schedule'
