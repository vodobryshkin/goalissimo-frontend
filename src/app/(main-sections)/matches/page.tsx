import type { Metadata } from 'next'
import { session } from '@/entities/session/server'
import { MatchesView } from '@/views/matches'

export const metadata: Metadata = { title: 'Матчи — Goalissimo' }

export default async function MatchesPage() {
  return <MatchesView signedIn={!!await session()} />
}
