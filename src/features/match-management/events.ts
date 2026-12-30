'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { isEventType, type MatchEvent } from '@/entities/match'
import { readMatchEvent } from '@/entities/match/server'
import { mutate } from '@/entities/session/mutation'
import { protectedGet, renew, session } from '@/entities/session/server'
import { isId } from '@/shared/api/page'
import { forbidden, invalidResponse, readJson, trustedOrigin, unavailable } from '@/shared/api/server'
import { matchError } from './error'

async function checkCurrent(path: string, previous: MatchEvent) {
  if (!await trustedOrigin()) return forbidden
  const tokens = await session()
  if (!tokens) redirect('/login')
  const response = await protectedGet(path, tokens.access)
  if (!response) return unavailable
  if (response.status === 401) {
    if (!await renew(tokens.refresh)) redirect('/login')
    return 'Сеанс обновлён. Повторите действие.'
  }
  if (!response.ok) return matchError(response)
  const current = readMatchEvent(await readJson(response))
  if (!current || current.id !== previous.id) return invalidResponse
  if (current.playerId !== previous.playerId || current.description !== previous.description
    || current.type !== previous.type) return 'Событие уже изменено. Обновите протокол.'
  return ''
}

function refresh(id: number) {
  revalidatePath('/matches/' + id)
  revalidatePath('/matches/' + id + '/protocol')
  revalidatePath('/statistics')
}

export async function saveEvent(id: number, previous: MatchEvent | null, data: FormData) {
  const type = data.get('type')
  const text = data.get('description')
  const player = data.get('playerId')
  const playerId = player ? Number(player) : null
  if (!isId(id) || (previous !== null && !isId(previous.id)) || !isEventType(type)
    || typeof text !== 'string' || !text.trim()) return 'Выберите тип и введите описание события.'
  if (playerId !== null && !isId(playerId)) return 'Проверьте ID игрока.'
  if (type === 'GOAL' && !playerId) return 'Для гола укажите игрока из утверждённого состава.'

  const path = '/matches/' + id + '/events' + (previous ? '/' + previous.id : '')
  if (previous) {
    const conflict = await checkCurrent(path, previous)
    if (conflict) return conflict
  }
  const description = text.trim()
  const body = {
    ...(previous?.type !== type && { type }),
    ...(previous?.description !== description && { description }),
    ...(previous?.playerId !== playerId && { playerId }),
  }
  if (!Object.keys(body).length) return ''
  const { response, error } = await mutate(path, previous ? 'PATCH' : 'POST', body)
  if (!response) return error
  if (!response.ok) return matchError(response)
  const saved = readMatchEvent(await readJson(response))
  if (response.status !== (previous ? 200 : 201) || !saved || (previous && saved.id !== previous.id)
    || saved.type !== type || saved.description !== description || saved.playerId !== playerId) return invalidResponse
  refresh(id)
  return ''
}

export async function deleteEvent(id: number, event: MatchEvent) {
  if (!isId(id) || !isId(event.id)) return 'Проверьте номер события.'
  const path = '/matches/' + id + '/events/' + event.id
  const conflict = await checkCurrent(path, event)
  if (conflict) return conflict
  const { response, error } = await mutate(path, 'DELETE')
  if (!response) return error
  if (!response.ok) return matchError(response)
  if (response.status !== 204) return invalidResponse
  refresh(id)
  return ''
}
