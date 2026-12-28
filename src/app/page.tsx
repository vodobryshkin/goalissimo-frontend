import { Suspense } from 'react'
import { session } from '@/entities/session/server'
import { Loader } from '@/shared/ui'
import { HomeView } from '@/views/home'

export default async function HomePage() {
  const tokens = await session()
  return <Suspense fallback={<Loader />}><HomeView access={tokens?.access} /></Suspense>
}
