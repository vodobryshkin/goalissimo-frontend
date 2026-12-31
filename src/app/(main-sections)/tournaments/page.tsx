import type { Metadata } from 'next'
import { Suspense } from 'react'
import { session } from '@/entities/session/server'
import { tournamentPageSize } from '@/entities/tournament/server'
import { parseCatalogQuery } from '@/shared/lib/catalog-query'
import { Loader } from '@/shared/ui'
import { TournamentsView } from '@/views/tournaments'

export const metadata: Metadata = { title: 'Турниры — Goalissimo' }

export default async function TournamentsPage({ searchParams }: PageProps<'/tournaments'>) {
  const [tokens, params] = await Promise.all([session(), searchParams])
  const query = parseCatalogQuery(undefined, params.page, tournamentPageSize)

  return (
    <Suspense key={query.page} fallback={<Loader />}>
      <TournamentsView access={tokens?.access} query={query} />
    </Suspense>
  )
}
