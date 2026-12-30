import 'server-only'
import { isCount, isId, readCatalogPage } from '@/shared/api/page'
import { isRecord, loadPrivate } from '@/shared/api/server'
import { catalogApiQuery, type CatalogQuery } from '@/shared/lib/catalog-query'

export type StatisticsTab = 'teams' | 'players'

type CatalogEntry = {
  id: number
  name: string
}

function readTeam(value: unknown): CatalogEntry | null {
  return isRecord(value) && isId(value.id) && typeof value.title === 'string' && value.title
    ? { id: value.id, name: value.title } : null
}

function readPlayer(value: unknown): CatalogEntry | null {
  return isRecord(value) && isId(value.playerId) && typeof value.displayName === 'string' && value.displayName
    ? { id: value.playerId, name: value.displayName } : null
}

function readTeamStatistics(data: unknown, id: number) {
  if (!isRecord(data) || data.teamId !== id || !isCount(data.played) || !isCount(data.wins)) return null
  const { played, wins, winPercent } = data
  if (winPercent !== null && (typeof winPercent !== 'number' || !Number.isFinite(winPercent)
    || winPercent < 0 || winPercent > 100)) return null

  return { kind: 'team' as const, played, wins, winPercent }
}

function readPlayerStatistics(data: unknown, id: number) {
  if (!isRecord(data) || data.playerId !== id || !isCount(data.goals)) return null
  return { kind: 'player' as const, goals: data.goals }
}

export type Statistics = NonNullable<ReturnType<typeof readTeamStatistics> | ReturnType<typeof readPlayerStatistics>>

export function loadStatisticsCatalog(access: string, tab: StatisticsTab, query: CatalogQuery) {
  return loadPrivate('/' + tab + '?' + catalogApiQuery(query), access, data =>
    readCatalogPage(data, query, tab === 'teams' ? readTeam : readPlayer))
}

export function loadStatistics(access: string, tab: StatisticsTab, id: number) {
  return loadPrivate<Statistics>('/statistics/' + tab + '/' + id, access, data =>
    tab === 'teams' ? readTeamStatistics(data, id) : readPlayerStatistics(data, id))
}
