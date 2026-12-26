import type { Metadata } from 'next'
import { StatisticsView } from '@/views/statistics'

export const metadata: Metadata = { title: 'Статистика — Goalissimo' }

export default async function StatisticsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>
}) {
  const { tab } = await searchParams
  return <StatisticsView tab={typeof tab === 'string' ? tab : undefined} />
}
