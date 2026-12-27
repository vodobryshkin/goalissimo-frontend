import type { ReactNode } from 'react'
import { TournamentLayout } from '@/views/tournament'
import { tournamentId } from '@/entities/tournament/server'

export default async function Layout({ children, params }: {
  children: ReactNode; params: Promise<{ id: string }>
}) {
  return <TournamentLayout id={tournamentId((await params).id)}>{children}</TournamentLayout>
}
