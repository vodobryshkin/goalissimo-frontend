import type { Metadata } from 'next'
import { MatchView } from '@/views/match'

export const metadata: Metadata = { title: 'Протокол матча — Goalissimo' }

export default async function ProtocolPage({ params, searchParams }: PageProps<'/matches/[id]/protocol'>) {
  const { id } = await params
  return <MatchView id={id} search={await searchParams} protocol />
}
