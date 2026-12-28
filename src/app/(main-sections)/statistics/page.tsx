import type { Metadata } from 'next'
import { Suspense } from 'react'
import { session } from '@/entities/session/server'
import type { SearchParams } from '@/shared/lib/catalog-query'
import { Loader } from '@/shared/ui'
import { StatisticsView } from '@/views/statistics'

export const metadata: Metadata = { title: 'Статистика — Goalissimo' }

export default async function StatisticsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [tokens, params] = await Promise.all([session(), searchParams])
  return (
    <Suspense key={JSON.stringify(params)} fallback={<Loader />}>
      <StatisticsView access={tokens?.access} searchParams={params} />
    </Suspense>
  )
}
