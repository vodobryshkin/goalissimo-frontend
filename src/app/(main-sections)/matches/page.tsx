import type { Metadata } from 'next'
import { Suspense } from 'react'
import { session } from '@/entities/session/server'
import type { SearchParams } from '@/shared/lib/catalog-query'
import { Loader } from '@/shared/ui'
import { MatchesView } from '@/views/matches'

export const metadata: Metadata = { title: 'Матчи — Goalissimo' }

export default async function MatchesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [tokens, params] = await Promise.all([session(), searchParams])
  return (
    <Suspense key={JSON.stringify(params)} fallback={<Loader />}>
      <MatchesView access={tokens?.access} searchParams={params} />
    </Suspense>
  )
}
