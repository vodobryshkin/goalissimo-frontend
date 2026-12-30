export type Team = { id: number; title: string }
export type Membership = Team & { roles: string[] }
export type Player = { id: number; displayName: string }
export type Roster = { team: Team; players: Player[]; availablePlayers: Player[] }
export type Search = { query: string; page: number }
export type Params = Record<string, string | string[] | undefined>

export function positive(id: unknown): id is number {
  return typeof id === 'number' && Number.isSafeInteger(id) && id > 0
}

export function search({ query, page }: Params): Search {
  const index = typeof page === 'string' ? Number(page) - 1 : 0
  return {
    query: typeof query === 'string' ? query.trim().slice(0, 120) : '',
    page: Number.isInteger(index) && index >= 0 && index * 8 <= 2147483647 ? index : 0,
  }
}

export function withSearch(path: string, { query, page }: Search) {
  const params = new URLSearchParams()
  if (query) params.set('query', query)
  if (page) params.set('page', String(page + 1))
  return params.size ? path + '?' + params : path
}
