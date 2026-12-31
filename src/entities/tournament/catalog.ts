import 'server-only'
import { isCount, isId, readCatalogPage } from '@/shared/api/page'
import { isRecord, loadPrivate } from '@/shared/api/server'
import type { CatalogQuery } from '@/shared/lib/catalog-query'

const formats = {
  CHAMPIONSHIP: 'Чемпионат',
  CUP: 'Кубок',
  CUP_WITH_GROUP_STAGE: 'Кубок с групповым этапом',
}

function isFormat(value: unknown): value is keyof typeof formats {
  return value === 'CHAMPIONSHIP' || value === 'CUP' || value === 'CUP_WITH_GROUP_STAGE'
}

export const tournamentPageSize = 12

function readTournament(data: unknown) {
  if (!isRecord(data) || !isId(data.id) || typeof data.title !== 'string' || !data.title.trim()
    || !isFormat(data.format) || !isId(data.playersPerTeam) || !isId(data.plannedTeamCount)) return null

  const { description, startDate } = data
  if ((description != null && typeof description !== 'string')
    || (startDate != null && (typeof startDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(startDate)))) return null

  return {
    id: data.id,
    title: data.title,
    description: description?.trim() || null,
    format: formats[data.format],
    formatCode: data.format,
    playersPerTeam: data.playersPerTeam,
    plannedTeamCount: data.plannedTeamCount,
    startDate: startDate ?? null,
  }
}

export type CatalogTournament = NonNullable<ReturnType<typeof readTournament>>

export function loadTournaments(access: string, query: CatalogQuery) {
  const params = new URLSearchParams({ page: String(query.page), size: String(query.size) })
  return loadPrivate('/tournaments?' + params, access, data => {
    if (!isRecord(data) || !isCount(data.totalElements)) return null
    const page = readCatalogPage(data, query, readTournament)
    return page && { ...page, totalElements: data.totalElements }
  })
}

export async function findCatalogTournament(access: string, id: number, catalogPage: number) {
  if (catalogPage > 0) {
    const origin = await loadTournaments(access, { query: '', page: catalogPage, size: tournamentPageSize })
    if (origin.expired) return { expired: true } as const
    if (!origin.value) return { error: origin.error }
    const value = origin.value.items.find(item => item.id === id)
    if (value) return { value }
  }

  // Каталог пока не поддерживает поиск по ID. Проверяем ID и при прямом открытии ссылки.
  let totalPages = 1
  for (let page = 0; page < totalPages; page++) {
    const result = await loadTournaments(access, { query: '', page, size: 100 })
    if (result.expired) return { expired: true } as const
    if (!result.value) return { error: result.error }
    const value = result.value.items.find(item => item.id === id)
    if (value) return { value }
    totalPages = result.value.totalPages
  }
  return { missing: true } as const
}
