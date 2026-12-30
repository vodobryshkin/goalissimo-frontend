import 'server-only'
import { applications } from '@/entities/role-application/server'
import { loadPrivate } from '@/entities/session/server'
import { isRecord } from '@/shared/api/server'
import { memberships as teams } from '@/entities/team/server'
import { privateImage } from '@/entities/session/image'

type Tournament = { id: number; title: string; format: string; startDate?: string | null }

function hasTitle(item: unknown): item is Record<string, unknown> & { id: number; title: string } {
  return isRecord(item) && typeof item.id === 'number' && Number.isSafeInteger(item.id)
    && item.id > 0 && typeof item.title === 'string' && !!item.title.trim()
}

const formats = new Map([
  ['CHAMPIONSHIP', 'Чемпионат'],
  ['CUP', 'Кубок'],
  ['CUP_WITH_GROUP_STAGE', 'Кубок с групповым этапом'],
])

function tournaments(data: unknown) {
  if (!isRecord(data) || !Array.isArray(data.items)
    || typeof data.page !== 'number' || !Number.isSafeInteger(data.page) || data.page < 0
    || typeof data.totalPages !== 'number' || !Number.isSafeInteger(data.totalPages)
    || data.totalPages < 0) return null
  const items: Tournament[] = []
  for (const item of data.items) {
    if (!hasTitle(item) || typeof item.format !== 'string') return null
    const format = formats.get(item.format)
    const startDate = item.startDate
    if (!format || (startDate != null && (typeof startDate !== 'string'
      || !/^\d{4}-\d{2}-\d{2}$/.test(startDate)))) return null
    items.push({ id: item.id, title: item.title, format, startDate })
  }
  return { items, page: data.page, totalPages: data.totalPages }
}

export async function accountData(access: string, page: number, organizer: boolean) {
  const [memberships, competitions, picture, mine, queue] = await Promise.all([
    loadPrivate('/teams/mine', access, teams),
    loadPrivate('/tournaments/mine?page=' + page, access, tournaments),
    privateImage('/auth/me/avatar', access),
    loadPrivate('/users/role-applications/mine', access, applications),
    organizer ? loadPrivate('/users/role-applications/pending', access, applications) : null,
  ])
  return { memberships, competitions, picture, mine, queue }
}
