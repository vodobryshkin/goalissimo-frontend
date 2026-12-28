import Link from 'next/link'
import styles from './Catalog.module.scss'

export function PageNavigation({ page, totalPages, label, href }: {
  page: number
  totalPages: number
  label: string
  href: (page: number) => string
}) {
  if (page > 0 && page >= totalPages) {
    return <p><Link href={href(0)}>К первой странице</Link></p>
  }
  if (totalPages <= 1) return null

  return (
    <nav className={styles.pagination} aria-label={label}>
      {page > 0 && <Link href={href(page - 1)}>Назад</Link>}
      <span>Страница {page + 1} из {totalPages}</span>
      {page + 1 < totalPages && <Link href={href(page + 1)}>Дальше</Link>}
    </nav>
  )
}
