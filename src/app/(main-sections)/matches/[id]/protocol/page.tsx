import { redirect } from 'next/navigation'
import { matchListParams } from '@/entities/match'
import { catalogHref } from '@/shared/lib/catalog-query'

export default async function ProtocolPage({ params, searchParams }: PageProps<'/matches/[id]/protocol'>) {
  const [{ id }, search] = await Promise.all([params, searchParams])
  const from = typeof search.from === 'string' ? search.from : ''
  redirect(catalogHref('/matches/' + encodeURIComponent(id), { ...matchListParams(search), from }) + '#protocol')
}
