export type SearchParams = Record<string, string | string[] | undefined>

export type CatalogQuery = {
  query: string
  page: number
  size: number
}

export function parseCatalogQuery(query: SearchParams[string], page: SearchParams[string], size: number): CatalogQuery {
  const number = typeof page === 'string' && /^[1-9]\d*$/.test(page) ? Number(page) : 1
  const index = number - 1
  return {
    query: typeof query === 'string' ? query.trim() : '',
    page: Number.isSafeInteger(index) && index * size <= 2147483647 ? index : 0,
    size,
  }
}

export function catalogApiQuery({ query, page, size }: CatalogQuery) {
  return new URLSearchParams({ query, page: String(page), size: String(size) })
}

export function catalogHref(path: string, values: Record<string, string>) {
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(values)) {
    if (value) params.set(name, value)
  }
  return params.size ? path + '?' + params : path
}

export function pageParam(index: number) {
  return index > 0 ? String(index + 1) : ''
}
