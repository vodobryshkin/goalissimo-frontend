import { notFound } from 'next/navigation'
import { positive, search, type Params } from '@/entities/team'
import { TeamCard } from '@/views/team'

export const metadata = { title: 'Карточка команды — Goalissimo' }

export default async function Page({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<Params>
}) {
  const { id } = await params
  if (!/^[1-9]\d*$/.test(id) || !positive(Number(id))) notFound()
  return <TeamCard id={Number(id)} filter={search(await searchParams)} />
}
