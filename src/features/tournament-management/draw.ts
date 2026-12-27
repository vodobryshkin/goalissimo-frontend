'use server'

import { validId } from '@/entities/tournament'
import { change, invalid } from './api'

export async function draw(id: number, previous: number | null, data: FormData) {
  if (!validId(id) || (previous !== null && !validId(previous))) return invalid
  const ratings: Record<string, number> = {}
  for (const [key, value] of data) {
    if (!key.startsWith('rating-') || !value) continue
    const team = key.slice(7)
    if (!/^\d+$/.test(team) || !Number.isInteger(Number(value))) return invalid
    ratings[team] = Number(value)
  }
  const path = previous ? '/draw/' + previous + '/redraw' : '/draw'
  return (await change(id, path, 'POST', 200, { ratings })).error
}

export async function confirmDraw(id: number, drawId: number, pots: boolean) {
  if (!validId(id) || !validId(drawId)) return invalid
  return (await change(id, '/draw/' + drawId + (pots ? '/pots' : '/confirmation'), 'PUT', 200)).error
}
