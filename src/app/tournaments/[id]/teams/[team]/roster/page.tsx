import { notFound } from 'next/navigation'
import { positive, search, type Params } from '@/entities/team'
import { tournamentId } from '@/entities/tournament/server'
import { TournamentRoster } from '@/views/tournament'

export const metadata = { title: 'Состав на турнир — Goalissimo' }

export default async function Page({ params, searchParams }: {
  params: Promise<{ id: string; team: string }>; searchParams: Promise<Params>
}) {
  const { id, team } = await params
  if (!/^[1-9]\d*$/.test(team) || !positive(Number(team))) notFound()
  return <TournamentRoster id={tournamentId(id)} team={Number(team)} filter={search(await searchParams)} />
}
