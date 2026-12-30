import { Application } from '@/views/tournament'
import { tournamentId } from '@/entities/tournament/server'

export const metadata = { title: 'Заявка на участие — Goalissimo' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Application id={tournamentId((await params).id)} />
}
