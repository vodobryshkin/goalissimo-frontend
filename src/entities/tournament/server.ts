import 'server-only'
import { notFound } from 'next/navigation'
import { apiError, isRecord, readJson } from '@/shared/api/server'
import { validId } from './index'

export function tournamentId(raw: string) {
  const id = Number(raw)
  if (!/^[1-9]\d*$/.test(raw) || !validId(id)) notFound()
  return id
}

export { isTeam, parseParticipants } from './team'
export { parseFixtures, parseDraft } from './schedule'

const errors = new Map([
  ['SCHEDULE_DRAW_REQUIRED', 'Сначала подтвердите жеребьёвку.'],
  ['SCHEDULE_CONFLICT', 'Не хватает свободного времени. Добавьте интервалы или уменьшите длительность.'],
  ['SCHEDULE_SEARCH_LIMIT', 'Не удалось подобрать расписание. Добавьте свободные интервалы.'],
  ['SCHEDULE_DRAFT_STALE', 'Черновик изменён. Обновите страницу.'],
  ['SCHEDULE_DRAFT_MATCH_NOT_FOUND', 'В черновике больше нет этого матча.'],
  ['SCHEDULE_DRAFT_STADIUM_NOT_LINKED', 'Выберите стадион этого турнира.'],
  ['SCHEDULE_STADIUM_BUSY', 'Стадион занят. Выберите другое время или площадку.'],
  ['SCHEDULE_TEAM_BUSY', 'Одна из команд уже играет в это время.'],
  ['SCHEDULE_OUTSIDE_STADIUM_WINDOW', 'Матч не помещается в свободный интервал стадиона.'],
  ['INVALID_MATCH_DURATION', 'Проверьте длительность матча.'],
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
export { findCatalogTournament, loadTournaments, tournamentPageSize, type CatalogTournament } from './catalog'
export { loadApprovedTeams, loadPublishedSchedule, loadDrawPhase } from './overview'
