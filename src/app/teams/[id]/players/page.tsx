import { notFound } from 'next/navigation'
import { positive, search, type Params } from '@/entities/team'
import { Players } from '@/views/team'

export const metadata = { title: 'Выбор футболиста — Goalissimo' }

export default async function Page({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<Params>
}) {
  const { id } = await params
  if (!/^[1-9]\d*$/.test(id) || !positive(Number(id))) notFound()
  return <Players id={Number(id)} filter={search(await searchParams)} />
}
