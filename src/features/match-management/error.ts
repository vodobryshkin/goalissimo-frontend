import { apiError, isRecord, readJson } from '@/shared/api/server'

const errors = new Map([
  ['MATCH_NOT_FOUND', 'Матч не найден.'],
  ['MATCH_REFEREE_FORBIDDEN', 'Назначить судью может только владелец турнира.'],
  ['REFEREE_NOT_FOUND', 'Профиль судьи не найден. Проверьте ID.'],
  ['REFEREE_ROLE_REQUIRED', 'У пользователя нет подтверждённой роли судьи.'],
])

export async function matchError(response: Response) {
  const data = await readJson(response)
  const code = isRecord(data) && typeof data.detail === 'string' ? data.detail : ''
  return errors.get(code) ?? await apiError(response)
}
