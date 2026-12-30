import { apiError, isRecord, readJson } from '@/shared/api/server'

const errors = new Map([
  ['MATCH_EVENT_NOT_FOUND', 'Событие не найдено. Обновите протокол.'],
  ['MATCH_EVENT_FORBIDDEN', 'Изменять события могут владелец турнира и назначенный судья.'],
  ['MATCH_NOT_STARTED', 'Матч ещё не начался.'],
  ['INVALID_MATCH_EVENT', 'Проверьте тип и описание события.'],
  ['GOAL_PLAYER_REQUIRED', 'Укажите автора гола.'],
  ['PLAYER_NOT_IN_MATCH_ROSTER', 'Игрока нет в утверждённых составах этого матча.'],
  ['MATCH_RESULT_FORBIDDEN', 'Подтвердить результат могут владелец турнира и назначенный судья.'],
  ['INVALID_MATCH_SCORE', 'Укажите целое неотрицательное число голов каждой команды.'],
  ['MATCH_SCORE_OUTCOME_MISMATCH', 'Исход не соответствует счёту.'],
  ['MATCH_NOT_ENDED', 'Матч ещё не закончился.'],
  ['MATCH_GOAL_TEAM_UNRESOLVED', 'Не удалось определить команду для гола. Проверьте авторов голов и автоголов.'],
  ['MATCH_RESULT_SCORE_MISMATCH', 'Счёт расходится с голами в протоколе. Проверьте события и счёт.'],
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
