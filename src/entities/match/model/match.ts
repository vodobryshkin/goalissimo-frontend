export type ScheduledMatch = {
  id: number
  firstTeam: string
  secondTeam: string
  competition: string
  start: string
  end: string
  venue: string
}

export type MatchResult = ScheduledMatch & {
  firstTeamScore: number
  secondTeamScore: number
}

const moscow = { timeZone: 'Europe/Moscow' }
const dayFormat = new Intl.DateTimeFormat('ru-RU', { ...moscow, day: 'numeric', month: 'long', year: 'numeric' })
const timeFormat = new Intl.DateTimeFormat('ru-RU', { ...moscow, hour: '2-digit', minute: '2-digit' })

export function matchDay(instant: string) {
  return dayFormat.format(new Date(instant))
}

export function matchTime(instant: string) {
  return timeFormat.format(new Date(instant))
}
