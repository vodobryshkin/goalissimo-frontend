'use server'

import { validId, value, withOffset } from '@/entities/tournament'
import { change, invalid } from './api'

export async function generate(id: number, data: FormData) {
  const durationMinutes = Number(value(data, 'durationMinutes'))
  if (!validId(id) || !validId(durationMinutes)) return invalid
  return (await change(id, '/schedule/drafts', 'POST', 200, { durationMinutes })).error
}

export async function moveMatch(id: number, draft: number, match: number, data: FormData) {
  const stadiumId = Number(value(data, 'stadiumId'))
  const start = withOffset(value(data, 'start'))
  if (!validId(id) || !validId(draft) || !validId(match) || !validId(stadiumId) || !start) return invalid
  return (await change(id, '/schedule/drafts/' + draft + '/matches/' + match, 'PUT', 200,
    { stadiumId, start })).error
}
