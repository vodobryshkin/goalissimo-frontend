'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { loadPrivate, session, renew } from '@/entities/session/server'
import { mutate } from '@/entities/session/mutation'
import { positive } from '@/entities/team'
import { roster } from '@/entities/team/server'
import { apiError, forbidden, invalidResponse, isRecord, readJson, trustedOrigin } from '@/shared/api/server'

export async function confirmRoster(tournament: number, team: number, expected: number[]) {
  if (!positive(team) || !positive(tournament) || !Array.isArray(expected)
    || !expected.every(positive)) return 'Проверьте турнир и состав.'
  if (!await trustedOrigin()) return forbidden
  const tokens = await session()
  if (!tokens) redirect('/login')
  const current = await loadPrivate('/teams/' + team + '/roster', tokens.access, data => roster(data, team))
  if (current.expired) {
    if (!await renew(tokens.refresh)) redirect('/login')
    return 'Сеанс обновлён. Повторите действие.'
  }
  if (!current.value) return current.error
  const path = '/tournaments/' + tournament + '/teams/' + team + '/roster'
  const ids = new Set(expected)
  if (ids.size !== current.value.players.length || current.value.players.some(item => !ids.has(item.id))) {
    return 'Основной состав изменился. Обновите страницу и проверьте список заново.'
  }
  const { response, error } = await mutate(path, 'PUT')
  if (!response) return error
  if (response.status !== 200) {
    const problem = await readJson(response)
    if (isRecord(problem)) {
      if (problem.detail === 'TEAM_ROSTER_TOO_SMALL') return 'В составе недостаточно футболистов. Добавьте игроков в команду.'
      if (problem.detail === 'TOURNAMENT_TEAM_NOT_PARTICIPATING') return 'Команда не включена в этот турнир. Уточните участие у организатора.'
      if (problem.detail === 'TEAM_COACH_REQUIRED') return 'Утвердить состав может только тренер команды.'
    }
    return apiError(response)
  }
  const saved = await readJson(response)
  if (!isRecord(saved) || saved.tournamentId !== tournament || saved.teamId !== team
    || !Array.isArray(saved.playerIds) || !saved.playerIds.length || !saved.playerIds.every(positive)
    || new Set(saved.playerIds).size !== saved.playerIds.length) return invalidResponse
  // Сервер возвращает первоначальный снимок и при повторном PUT.
  const names = new Map([...current.value.players, ...current.value.availablePlayers]
    .map(player => [player.id, player.displayName]))
  revalidatePath(path)
  return saved.playerIds.map(id => ({ id, displayName: names.get(id) ?? 'Футболист №' + id }))
}
