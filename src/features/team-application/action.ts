'use server'

import { mutate } from '@/entities/session/mutation'
import { positive } from '@/entities/team'
import { apiError, invalidResponse, isRecord, readJson } from '@/shared/api/server'

export async function apply(tournament: number, team: number) {
  if (!positive(tournament) || !positive(team)) return 'Проверьте номер турнира и команду.'
  const { response, error } = await mutate('/tournaments/' + tournament + '/team-applications',
    'POST', { teamId: team })
  if (!response) return error
  if (response.status === 403) return 'Заявку может подать только тренер выбранной команды.'
  if (response.status === 404) return 'Турнир не найден. Уточните номер у организатора.'
  if (response.status !== 200) return apiError(response)
  const saved = await readJson(response)
  if (!isRecord(saved) || !positive(saved.id) || saved.teamId !== team
    || saved.tournamentId !== tournament) return invalidResponse
  return saved.id
}
