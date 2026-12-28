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
  ['STADIUM_IDENTITY_CONFLICT', 'Стадион с такими данными уже существует.'],
  ['STADIUM_OWNER_REQUIRED', 'Изменить данные может только владелец стадиона.'],
  ['STADIUM_WINDOW_NOT_FOUND', 'Интервал изменился. Обновите страницу.'],
  ['STADIUM_NOT_LINKED', 'Стадион не привязан к турниру.'],
  ['INVALID_STADIUM_WINDOW', 'Проверьте границы интервала.'],
  ['PUBLISHED_MATCH_OUTSIDE_WINDOW', 'Интервал нужен для уже опубликованного матча.'],
  ['DRAW_INSUFFICIENT_TEAMS', 'Нужно минимум две команды на каждую группу.'],
  ['DRAW_POTS_UNSUPPORTED', 'Корзины доступны только для кубка с группами.'],
  ['DRAW_INVALID_RATINGS', 'Укажите рейтинги всех участников или оставьте все поля пустыми.'],
  ['DRAW_ALREADY_CONFIRMED', 'Жеребьёвка уже подтверждена. Состав менять нельзя.'],
  ['DRAW_STALE', 'Состав или жеребьёвка изменились. Обновите страницу.'],
  ['DRAW_POTS_CONFIRMATION_REQUIRED', 'Сначала подтвердите корзины.'],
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
export { parseDraw } from './draw'
export { isInterval, parseVenues } from './stadiums'
