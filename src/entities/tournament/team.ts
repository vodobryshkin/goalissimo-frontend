import { isRecord } from '@/shared/api/server'
import { validId, type Team, type Participants } from './index'

export function isTeam(data: unknown): data is Team {
  return isRecord(data) && validId(data.id) && typeof data.title === 'string' && !!data.title.trim()
}

export function parseParticipants(data: unknown): Participants | null {
  if (!isRecord(data) || !Array.isArray(data.participants) || !data.participants.every(isTeam)
    || !Array.isArray(data.availableTeams) || !data.availableTeams.every(isTeam)) return null
  return { participants: data.participants, availableTeams: data.availableTeams }
}
