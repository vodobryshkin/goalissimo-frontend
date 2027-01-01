import type { SearchParams } from '@/shared/lib/catalog-query'

export function matchListParams(search: SearchParams) {
  const params: Record<string, string> = {}
  for (const key of ['upcomingQuery', 'upcomingPage', 'resultsQuery', 'resultsPage', 'pendingQuery', 'pendingPage']) {
    const value = search[key]
    if (typeof value === 'string') params[key] = value
  }
  return params
}
