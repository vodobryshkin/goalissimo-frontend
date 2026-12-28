import { Teams } from '@/views/tournament'
import { tournamentId } from '@/entities/tournament/server'

export const metadata = { title: 'Команды турнира — Goalissimo' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Teams id={tournamentId((await params).id)} />
}
