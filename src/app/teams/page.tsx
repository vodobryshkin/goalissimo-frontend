import { search, type Params } from '@/entities/team'
import { Directory } from '@/views/team'

export const metadata = { title: 'Команды — Goalissimo' }

export default async function Page({ searchParams }: { searchParams: Promise<Params> }) {
  return <Directory filter={search(await searchParams)} />
}
