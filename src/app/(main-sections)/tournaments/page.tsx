import type { Metadata } from 'next'
import { TournamentsView } from '@/views/tournaments'

export const metadata: Metadata = { title: 'Турниры — Goalissimo' }

export default function TournamentsPage() {
  return <TournamentsView />
}
