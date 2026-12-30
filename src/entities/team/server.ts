import 'server-only'
import { isRecord } from '@/shared/api/server'
import { positive, type Membership, type Player, type Roster, type Search, type Team } from './index'

function team(value: unknown): value is Team & Record<string, unknown> {
  return isRecord(value) && positive(value.id) && typeof value.title === 'string' && !!value.title.trim()
}

export function memberships(data: unknown): Membership[] | null {
  if (!Array.isArray(data)) return null
  const list: Membership[] = []
  for (const item of data) {
    if (!isRecord(item) || !team(item) || !Array.isArray(item.roles)
      || !item.roles.every((role: unknown) => typeof role === 'string')) return null
    list.push({ id: item.id, title: item.title, roles: item.roles })
  }
  return list
}

export function catalogPath({ query, page }: Search, resource: 'teams' | 'players' = 'teams') {
  return '/' + resource + '?' + new URLSearchParams({ query, page: String(page), size: '8' })
}

export function directory(data: unknown) {
  if (!isRecord(data) || !Array.isArray(data.items) || !data.items.every(team)
    || typeof data.totalPages !== 'number' || !Number.isSafeInteger(data.totalPages)
    || data.totalPages < 0) return null
  return { items: data.items, totalPages: data.totalPages }
}

function player(data: unknown): data is Player {
  return isRecord(data) && positive(data.id)
    && typeof data.displayName === 'string' && !!data.displayName.trim()
}

export function roster(data: unknown, id: number): Roster | null {
  if (!isRecord(data) || !team(data.team) || data.team.id !== id
    || !Array.isArray(data.players) || !data.players.every(player)
    || !Array.isArray(data.availablePlayers) || !data.availablePlayers.every(player)) return null
  return { team: data.team, players: data.players, availablePlayers: data.availablePlayers }
}

export function playerDirectory(data: unknown) {
  if (!isRecord(data) || !Array.isArray(data.items) || typeof data.totalPages !== 'number'
    || !Number.isSafeInteger(data.totalPages) || data.totalPages < 0) return null
  const items: Player[] = []
  for (const item of data.items) {
    if (!isRecord(item)) return null
    const entry = { id: item.playerId, displayName: item.displayName }
    if (!player(entry)) return null
    items.push(entry)
  }
  return { items, totalPages: data.totalPages }
}
