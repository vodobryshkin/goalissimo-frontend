import 'server-only'
import { notFound } from 'next/navigation'
import { apiError, isRecord, readJson } from '@/shared/api/server'
import { validId, type Team, type Participants } from './index'

export function tournamentId(raw: string) {
  const id = Number(raw)
  if (!/^[1-9]\d*$/.test(raw) || !validId(id)) notFound()
  return id
}

export function isTeam(data: unknown): data is Team {
  return isRecord(data) && validId(data.id) && typeof data.title === 'string' && !!data.title.trim()
}

export function parseParticipants(data: unknown): Participants | null {
  if (!isRecord(data) || !Array.isArray(data.participants) || !data.participants.every(isTeam)
    || !Array.isArray(data.availableTeams) || !data.availableTeams.every(isTeam)) return null
  return { participants: data.participants, availableTeams: data.availableTeams }
}

const errors = new Map([
  ['TOURNAMENT_ALREADY_STARTED', 'Турнир уже начался. Менять участников нельзя.'],
  ['TOURNAMENT_NOT_FOUND', 'Турнир не найден.'],
  ['TOURNAMENT_ORGANIZER_MISMATCH', 'Управлять турниром может только его организатор.'],
  ['ORGANIZER_PROFILE_NOT_FOUND', 'Профиль организатора не найден.'],
  ['TEAM_NOT_FOUND', 'Команда не найдена.'],
  ['TEAM_NOT_IN_TOURNAMENT', 'Команда больше не участвует в турнире.'],
  ['COACH_NOT_FOUND', 'Тренер с таким ID не найден.'],
  ['INVALID_GROUP_COUNT', 'Проверьте количество групп.'],
  ['TOURNAMENT_TITLE_REQUIRED', 'Введите название турнира.'],
])

export async function problem(response: Response | null) {
  const body = response && await readJson(response)
  const code = isRecord(body) && typeof body.detail === 'string' ? body.detail : ''
  return { code, error: errors.get(code) ?? await apiError(response) }
}
