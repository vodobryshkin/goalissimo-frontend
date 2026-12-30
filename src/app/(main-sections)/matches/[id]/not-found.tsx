import Link from 'next/link'
import sections from '@/shared/styles/section.module.scss'

export default function MatchNotFound() {
  return (
    <div className={sections.page}>
      <h1 className={sections.title}>404 · Матч не найден</h1>
      <Link href="/matches">К списку матчей</Link>
    </div>
  )
}
