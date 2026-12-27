import { Draw } from '@/views/tournament'
import { tournamentId } from '@/entities/tournament/server'

export const metadata = { title: 'Жеребьёвка — Goalissimo' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Draw id={tournamentId((await params).id)} />
}
