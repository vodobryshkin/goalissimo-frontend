'use server'

import { revalidatePath } from 'next/cache'
import { mutate } from '@/entities/session/mutation'
import { positive } from '@/entities/team'
import { roster } from '@/entities/team/server'
import { apiError, invalidResponse, readJson } from '@/shared/api/server'

export async function editRoster(team: number, player: number, add: boolean) {
  if (!positive(team) || !positive(player) || typeof add !== 'boolean') return 'Проверьте команду и игрока.'
  const path = '/teams/' + team
  const { response, error } = await mutate(path + '/roster/' + player, add ? 'PUT' : 'DELETE')
  if (!response) return error
  if (response.status === 403) return 'Изменить состав может только тренер этой команды.'
  if (response.status === 404) return 'Игрок или команда больше не доступны. Обновите список.'
  if (response.status !== 200) return apiError(response)
  const saved = roster(await readJson(response), team)
  revalidatePath(path)
  revalidatePath(path + '/players')
  revalidatePath('/account')
  if (!saved || saved.players.some(item => item.id === player) !== add) return invalidResponse
  return ''
}
