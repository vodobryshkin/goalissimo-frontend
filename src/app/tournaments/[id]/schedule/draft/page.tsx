import { Draft } from '@/views/tournament'
import { tournamentId } from '@/entities/tournament/server'

export const metadata = { title: 'Черновик расписания — Goalissimo' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Draft id={tournamentId((await params).id)} />
}
