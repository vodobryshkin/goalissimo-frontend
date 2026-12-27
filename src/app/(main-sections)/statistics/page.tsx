import type { Metadata } from 'next'
import { session } from '@/entities/session/server'
import { StatisticsView } from '@/views/statistics'

export const metadata: Metadata = { title: 'Статистика — Goalissimo' }

export default async function StatisticsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>
}) {
  const { tab } = await searchParams
  return <StatisticsView signedIn={!!await session()} tab={typeof tab === 'string' ? tab : undefined} />
}
