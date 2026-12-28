'use server'

import { validId, value, withOffset, type Interval } from '@/entities/tournament'
import { isInterval } from '@/entities/tournament/server'
import { change, invalid } from './api'

export async function saveVenue(id: number, stadium: number | null, data: FormData) {
  if (!validId(id) || (stadium !== null && !validId(stadium))) return invalid
  const title = value(data, 'title')
  const city = value(data, 'city')
  const address = value(data, 'address')
  const capacity = value(data, 'capacity') ? Number(value(data, 'capacity')) : null
  if (!title || !city || !address || (capacity !== null && (!Number.isInteger(capacity) || capacity < 0))) {
    return invalid
  }
  const path = stadium ? '/stadiums/' + stadium : '/stadiums'
  return (await change(id, path, stadium ? 'PUT' : 'POST', 200, { title, city, address, capacity })).error
}

export async function saveWindow(
  id: number, stadium: number, original: Interval | null, remove: boolean, data: FormData,
) {
  if (!validId(id) || !validId(stadium) || (original !== null && !isInterval(original))) return invalid
  let path = '/stadiums/' + stadium + '/windows'
  if (original) path += '/' + encodeURIComponent(original.start) + '/' + encodeURIComponent(original.end)
  if (remove && original) return (await change(id, path, 'DELETE', 200)).error
  const start = withOffset(value(data, 'start'))
  const end = withOffset(value(data, 'end'))
  if (!start || !end || Date.parse(start) >= Date.parse(end)) return 'Конец интервала должен быть позже начала.'
  return (await change(id, path, original ? 'PUT' : 'POST', 200, { start, end })).error
}
