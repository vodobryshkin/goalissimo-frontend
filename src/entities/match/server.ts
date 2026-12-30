import 'server-only'
import { isCount, isId, readCatalogPage } from '@/shared/api/page'
import { apiError, invalidResponse, isRecord, loadPrivate, protectedGet, readJson } from '@/shared/api/server'
import { catalogApiQuery, type CatalogQuery } from '@/shared/lib/catalog-query'
import { isEventType, type MatchEvent } from './model/event'
import type { MatchResult, ScheduledMatch } from './model/match'

function referenceTitle(value: unknown) {
  return isRecord(value) && typeof value.title === 'string' ? value.title : null
}

function isInstant(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

function readScheduledMatch(value: unknown): ScheduledMatch | null {
  if (!isRecord(value) || !isId(value.id) || !isInstant(value.start) || !isInstant(value.end)) return null

  const firstTeam = referenceTitle(value.firstTeam)
  const secondTeam = referenceTitle(value.secondTeam)
  const competition = referenceTitle(value.tournament)
  const venue = referenceTitle(value.stadium)
  if (!firstTeam || !secondTeam || !competition || !venue) return null

  return { id: value.id, firstTeam, secondTeam, competition, start: value.start, end: value.end, venue }
}

function readMatchResult(value: unknown): MatchResult | null {
  const match = readScheduledMatch(value)
  if (!match || !isRecord(value) || !isRecord(value.score)) return null
  const { firstTeamScore, secondTeamScore } = value.score
  if (!isCount(firstTeamScore) || !isCount(secondTeamScore)) return null

  return { ...match, firstTeamScore, secondTeamScore }
}

export function loadUpcomingMatches(access: string, query: CatalogQuery) {
  return loadPrivate('/matches/upcoming?' + catalogApiQuery(query), access, data =>
    readCatalogPage(data, query, readScheduledMatch))
}

export function loadMatchResults(access: string, query: CatalogQuery) {
  return loadPrivate('/matches/results?' + catalogApiQuery(query), access, data =>
    readCatalogPage(data, query, readMatchResult))
}

function readDetails(data: unknown, id: number) {
  const match = readScheduledMatch(data)
  if (!match || match.id !== id || !isRecord(data) || !isRecord(data.tournament)
    || !isId(data.tournament.id) || (data.refereeId !== null && !isId(data.refereeId))) return null
  const score = data.score == null ? null : readMatchResult(data)
  if (data.score != null && !score) return null
  return { ...match, tournamentId: data.tournament.id, refereeId: data.refereeId,
    score: score && { first: score.firstTeamScore, second: score.secondTeamScore } }
}

export async function loadMatch(access: string, id: number) {
  const response = await protectedGet('/matches/' + id, access)
  if (response?.status === 401) return { expired: true } as const
  if (response?.status === 404) return { missing: true } as const
  if (response?.status !== 200) return { error: await apiError(response) }
  const value = readDetails(await readJson(response), id)
  const serverTime = Date.parse(response.headers.get('date') ?? '')
  const now = Number.isFinite(serverTime) ? serverTime : Date.now()
  return value ? { value, now } : { error: invalidResponse }
}

export function readMatchEvent(data: unknown): MatchEvent | null {
  if (!isRecord(data) || !isId(data.id) || !isEventType(data.type)
    || (data.playerId !== null && !isId(data.playerId))
    || typeof data.description !== 'string' || !data.description.trim()) return null
  return { id: data.id, type: data.type, playerId: data.playerId, description: data.description }
}

export function loadEvents(access: string, id: number) {
  return loadPrivate('/matches/' + id + '/events', access, data => {
    if (!Array.isArray(data)) return null
    const events: MatchEvent[] = []
    for (const item of data) {
      const event = readMatchEvent(item)
      if (!event) return null
      events.push(event)
    }
    return events
  })
}
