import 'server-only'
import { apiError, invalidResponse, isRecord, loadPrivate, protectedGet, readJson } from '@/shared/api/server'
import { parseFixtures } from './schedule'
import { isTeam } from './team'

export function loadApprovedTeams(access: string, id: number) {
  return loadPrivate('/tournaments/' + id + '/teams', access, data => (
    isRecord(data) && Array.isArray(data.participants) && data.participants.every(isTeam)
      ? data.participants
      : null
  ))
}

export function loadPublishedSchedule(access: string, id: number) {
  return loadPrivate('/tournaments/' + id + '/schedule', access, parseFixtures)
}

type DrawPhase = 'NOT_PREPARED' | 'POTS_READY' | 'DRAFT' | 'CONFIRMED'

export async function loadDrawPhase(access: string, id: number): ReturnType<typeof loadPrivate<DrawPhase>> {
  const response = await protectedGet('/tournaments/' + id + '/draw', access)
  if (response?.status === 401) return { expired: true } as const
  if (response?.status === 404) return { value: 'NOT_PREPARED' } as const
  if (response?.status !== 200) return { error: await apiError(response) }
  const data = await readJson(response)
  if (isRecord(data) && data.tournamentId === id
    && (data.phase === 'CONFIRMED' || data.phase === 'DRAFT' || data.phase === 'POTS_READY')) {
    return { value: data.phase }
  }
  return { error: invalidResponse }
}
