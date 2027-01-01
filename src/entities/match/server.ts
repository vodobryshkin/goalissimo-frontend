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

export function loadPendingResults(access: string, query: CatalogQuery) {
  return loadPrivate('/matches/pending-results?' + catalogApiQuery(query), access, data =>
    readCatalogPage(data, query, readScheduledMatch))
}

function readTeamReference(value: unknown) {
  if (!isRecord(value) || !isId(value.id) || typeof value.title !== 'string' || !value.title.trim()) return null
  return { id: value.id, title: value.title }
}

function readTournamentPair(value: unknown) {
  if (!isRecord(value) || !isRecord(value.tournament) || !isId(value.tournament.id)) return null
  const firstTeam = readTeamReference(value.firstTeam)
  const secondTeam = readTeamReference(value.secondTeam)
  if (!firstTeam || !secondTeam || firstTeam.id === secondTeam.id) return null
  return { tournamentId: value.tournament.id, firstTeam, secondTeam }
}

function readTournamentResult(value: unknown) {
  const match = readMatchResult(value)
  const pair = readTournamentPair(value)
  if (!match || !pair) return null

  return {
    ...match,
    tournamentId: pair.tournamentId,
    firstTeamId: pair.firstTeam.id,
    secondTeamId: pair.secondTeam.id,
  }
}

type MatchTeamReference = NonNullable<ReturnType<typeof readTeamReference>>

export async function loadUpcomingTournamentTeams(
  access: string, id: number, title: string,
): ReturnType<typeof loadPrivate<MatchTeamReference[]>> {
  const teams = new Map<number, MatchTeamReference>()
  let totalPages = 1
  for (let page = 0; page < totalPages; page++) {
    const query = { query: title, page, size: 100 }
    const result = await loadPrivate('/matches/upcoming?' + catalogApiQuery(query), access, data =>
      readCatalogPage(data, query, readTournamentPair))
    if (!result.value) return result
    for (const match of result.value.items) {
      if (match.tournamentId !== id) continue
      teams.set(match.firstTeam.id, match.firstTeam)
      teams.set(match.secondTeam.id, match.secondTeam)
    }
    totalPages = result.value.totalPages
  }
  return { value: [...teams.values()] }
}

export type TournamentMatchResult = NonNullable<ReturnType<typeof readTournamentResult>>

export async function loadTournamentResults(access: string, id: number, title: string): ReturnType<typeof loadPrivate<TournamentMatchResult[]>> {
  const matches = new Map<number, TournamentMatchResult>()
  let totalPages = 1
  for (let page = 0; page < totalPages; page++) {
    const query = { query: title, page, size: 100 }
    const result = await loadPrivate('/matches/results?' + catalogApiQuery(query), access, data =>
      readCatalogPage(data, query, readTournamentResult))
    if (!result.value) return result
    for (const match of result.value.items) {
      if (match.tournamentId === id) matches.set(match.id, match)
    }
    totalPages = result.value.totalPages
  }
  return { value: [...matches.values()] }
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
