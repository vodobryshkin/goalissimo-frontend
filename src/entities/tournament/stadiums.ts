import { isRecord } from '@/shared/api/server'
import { validId } from './index'
import type { Interval, Venue } from './time'

export function isInterval(value: unknown): value is Interval {
  if (!isRecord(value) || typeof value.start !== 'string' || typeof value.end !== 'string') return false
  const instant = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
  return instant.test(value.start) && instant.test(value.end) && Date.parse(value.start) < Date.parse(value.end)
}

export function parseVenues(data: unknown) {
  if (!Array.isArray(data)) return null
  const venues: Venue[] = []
  for (const item of data) {
    if (!isRecord(item) || !validId(item.stadiumId) || typeof item.title !== 'string'
      || typeof item.city !== 'string' || typeof item.address !== 'string'
      || (item.capacity != null && typeof item.capacity !== 'number')
      || !Array.isArray(item.windows) || !item.windows.every(isInterval)) return null
    venues.push({
      stadiumId: item.stadiumId, title: item.title, city: item.city, address: item.address,
      capacity: item.capacity ?? null, windows: item.windows,
    })
  }
  return venues
}
