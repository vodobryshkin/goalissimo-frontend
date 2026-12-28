import { Published } from '@/views/tournament'
import { tournamentId } from '@/entities/tournament/server'

export const metadata = { title: 'Расписание турнира — Goalissimo' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Published id={tournamentId((await params).id)} />
}
