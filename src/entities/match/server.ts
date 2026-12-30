import 'server-only'
import { isCount, isId, readCatalogPage } from '@/shared/api/page'
import { isRecord, loadPrivate } from '@/shared/api/server'
import { catalogApiQuery, type CatalogQuery } from '@/shared/lib/catalog-query'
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
