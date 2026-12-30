import type { Metadata } from 'next'
import { MatchView } from '@/views/match'

export const metadata: Metadata = { title: 'Карточка матча — Goalissimo' }

export default async function MatchPage({ params, searchParams }: PageProps<'/matches/[id]'>) {
  const { id } = await params
  return <MatchView id={id} search={await searchParams} />
}
