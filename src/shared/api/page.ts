import { isRecord } from './server'
import type { CatalogQuery } from '../lib/catalog-query'

export type CatalogPage<T> = {
  items: T[]
  page: number
  totalPages: number
}

export function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

export function isId(value: unknown): value is number {
  return isCount(value) && value > 0
}

export function readCatalogPage<T>(
  data: unknown, query: CatalogQuery, readItem: (item: unknown) => T | null,
): CatalogPage<T> | null {
  if (!isRecord(data) || !Array.isArray(data.items) || data.items.length > query.size
    || data.page !== query.page || !isCount(data.totalPages)) return null

  const items = []
  for (const entry of data.items) {
    const item = readItem(entry)
    if (item === null) return null
    items.push(item)
  }
  return { items, page: data.page, totalPages: data.totalPages }
}
