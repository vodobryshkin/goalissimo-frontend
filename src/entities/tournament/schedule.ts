import { isRecord } from '@/shared/api/server'
import { validId, type Team } from './index'
import { isInterval } from './stadiums'
import { isTeam } from './team'
import type { Interval } from './time'

export type Fixture = Interval & {
  id: number
  firstTeam: Team
  secondTeam: Team
  stadium: Team & { city: string; address: string }
}

export function parseFixtures(data: unknown): Fixture[] | null {
  if (!Array.isArray(data)) return null
  const matches: Fixture[] = []
  for (const item of data) {
    if (!isRecord(item)) return null
    const { id, firstTeam, secondTeam, stadium } = item
    if (!validId(id) || !isTeam(firstTeam) || !isTeam(secondTeam)
      || !isRecord(stadium) || !isInterval(item)) return null
    const { city, address } = stadium
    if (!isTeam(stadium) || typeof city !== 'string' || typeof address !== 'string') return null
    matches.push({
      id, firstTeam, secondTeam,
      stadium: { id: stadium.id, title: stadium.title, city, address },
      start: item.start, end: item.end,
    })
  }
  return matches.sort((a, b) => Date.parse(a.start) - Date.parse(b.start))
}

export function parseDraft(data: unknown) {
  if (!isRecord(data) || !validId(data.id)) return null
  const matches = parseFixtures(data.matches)
  return matches ? { id: data.id, matches } : null
}
