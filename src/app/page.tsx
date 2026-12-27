import { session } from '@/entities/session/server'
import { HomeView } from '@/views/home'

export default async function HomePage() {
  return <HomeView signedIn={!!await session()} matches={null} />
}
