import 'server-only'
import { isCount, isId, readCatalogPage } from '@/shared/api/page'
import { isRecord, loadPrivate } from '@/shared/api/server'
import type { CatalogQuery } from '@/shared/lib/catalog-query'

const formats = new Map([
  ['CHAMPIONSHIP', 'Чемпионат'],
  ['CUP', 'Кубок'],
  ['CUP_WITH_GROUP_STAGE', 'Кубок с групповым этапом'],
])

function readTournament(data: unknown) {
  if (!isRecord(data) || !isId(data.id) || typeof data.title !== 'string' || !data.title.trim()
    || typeof data.format !== 'string' || !isId(data.playersPerTeam) || !isId(data.plannedTeamCount)) return null

  const format = formats.get(data.format)
  const { description, startDate } = data
  if (!format || (description != null && typeof description !== 'string')
    || (startDate != null && (typeof startDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(startDate)))) return null

  return {
    id: data.id,
    title: data.title,
    description: description?.trim() || null,
    format,
    playersPerTeam: data.playersPerTeam,
    plannedTeamCount: data.plannedTeamCount,
    startDate: startDate ?? null,
  }
}

export function loadTournaments(access: string, query: CatalogQuery) {
  const params = new URLSearchParams({ page: String(query.page), size: String(query.size) })
  return loadPrivate('/tournaments?' + params, access, data => {
    if (!isRecord(data) || !isCount(data.totalElements)) return null
    const page = readCatalogPage(data, query, readTournament)
    return page && { ...page, totalElements: data.totalElements }
  })
}
