import type { Metadata } from 'next'
import { MatchesView } from '@/views/matches'

export const metadata: Metadata = { title: 'Матчи — Goalissimo' }

export default function MatchesPage() {
  return <MatchesView />
}
