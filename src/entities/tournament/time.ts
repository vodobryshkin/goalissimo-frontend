export type Interval = { start: string; end: string }
export type Venue = {
  stadiumId: number
  title: string
  city: string
  address: string
  capacity: number | null
  windows: Interval[]
}

// Один часовой пояс для полей ввода, таблиц и запросов независимо от браузера.
export function moscowTime(instant: string) {
  return new Date(Date.parse(instant) + 3 * 3600000).toISOString().slice(0, 16)
}

export function withOffset(local: string) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(local)) return null
  const instant = local + ':00+03:00'
  return Number.isFinite(Date.parse(instant)) && moscowTime(instant) === local ? instant : null
}

export function displayTime(instant: string) {
  const [date, time] = moscowTime(instant).split('T')
  return date.split('-').reverse().join('.') + ', ' + time
}
