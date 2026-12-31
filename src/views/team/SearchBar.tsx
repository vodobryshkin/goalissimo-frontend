import Link from 'next/link'
import { Button, SearchField } from '@/shared/ui'
import { withSearch, type Search } from '@/entities/team'
import styles from './Team.module.scss'

export function SearchBar({ path, filter, label }: { path: string; filter: Search; label: string }) {
  return (
    <form action={path} role="search" className={styles.row} key={filter.query}>
      <SearchField name="query" label={label} placeholder={label} defaultValue={filter.query} maxLength={120} />
      <Button type="submit" compact>Найти</Button>
      {(filter.query || filter.page > 0) && <Link href={path}>Сбросить</Link>}
    </form>
  )
}

export function Pages({ path, filter, count }: { path: string; filter: Search; count: number }) {
  const { page } = filter
  if (!page && count <= 1) return null
  const link = (index: number) => withSearch(path, { ...filter, page: index })
  return (
    <nav aria-label="Страницы списка" className={styles.row}>
      {page > 0 && <Link href={link(Math.max(0, Math.min(count - 1, page - 1)))}>Назад</Link>}
      <span>Страница {page + 1}</span>
      {page + 1 < count && <Link href={link(page + 1)}>Далее</Link>}
    </nav>
  )
}
