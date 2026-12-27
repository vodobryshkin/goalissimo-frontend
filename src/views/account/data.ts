import 'server-only'
import { applications } from '@/entities/role-application/server'
import { loadPrivate, protectedGet } from '@/entities/session/server'
import { apiError, invalidResponse, isRecord, unavailable } from '@/shared/api/server'

type Team = { id: number; title: string; roles: string[] }
type Tournament = { id: number; title: string; format: string; startDate?: string | null }

function hasTitle(item: unknown): item is Record<string, unknown> & { id: number; title: string } {
  return isRecord(item) && typeof item.id === 'number' && Number.isSafeInteger(item.id)
    && item.id > 0 && typeof item.title === 'string' && !!item.title.trim()
}

function teams(data: unknown): Team[] | null {
  if (!Array.isArray(data)) return null
  const list: Team[] = []
  for (const item of data) {
    if (!hasTitle(item) || !Array.isArray(item.roles)
      || !item.roles.every((role: unknown) => typeof role === 'string')) return null
    list.push({ id: item.id, title: item.title, roles: item.roles })
  }
  return list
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

async function avatar(access: string) {
  const response = await protectedGet('/auth/me/avatar', access)
  if (response?.status === 401) return { expired: true } as const
  if (response?.status === 404) return { value: null }
  if (response?.status !== 200) return { error: await apiError(response) }
  const type = response.headers.get('content-type')
  if (type !== 'image/png' && type !== 'image/jpeg') return { error: invalidResponse }
  const bytes = await response.arrayBuffer().catch(() => null)
  if (!bytes?.byteLength || bytes.byteLength > 1048576) return { error: unavailable }
  return { value: `data:${type};base64,${Buffer.from(bytes).toString('base64')}` }
}

export async function accountData(access: string, page: number, organizer: boolean) {
  const [memberships, competitions, picture, mine, queue] = await Promise.all([
    loadPrivate('/teams/mine', access, teams),
    loadPrivate('/tournaments/mine?page=' + page, access, tournaments),
    avatar(access),
    loadPrivate('/users/role-applications/mine', access, applications),
    organizer ? loadPrivate('/users/role-applications/pending', access, applications) : null,
  ])
  return { memberships, competitions, picture, mine, queue }
}
