import { Stadiums } from '@/views/tournament'
import { tournamentId } from '@/entities/tournament/server'

export const metadata = { title: 'Стадионы — Goalissimo' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Stadiums id={tournamentId((await params).id)} />
}
