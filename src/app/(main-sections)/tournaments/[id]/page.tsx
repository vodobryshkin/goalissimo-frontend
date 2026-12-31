import type { Metadata } from 'next'
import { Suspense } from 'react'
import { tournamentId, tournamentPageSize } from '@/entities/tournament/server'
import { parseCatalogQuery } from '@/shared/lib/catalog-query'
import { Loader } from '@/shared/ui'
import { TournamentOverview } from '@/views/tournaments'

export const metadata: Metadata = { title: 'Карточка турнира — Goalissimo' }

export default async function TournamentPage({ params, searchParams }: PageProps<'/tournaments/[id]'>) {
  const [{ id: raw }, search] = await Promise.all([params, searchParams])
  const id = tournamentId(raw)
  const catalogPage = parseCatalogQuery(undefined, search.fromPage, tournamentPageSize).page
  const resultsQuery = parseCatalogQuery(search.query, search.page, 6)

  return (
    <Suspense fallback={<Loader />}>
      <TournamentOverview id={id} catalogPage={catalogPage} resultsQuery={resultsQuery} />
    </Suspense>
  )
}
