import Link from 'next/link'
import { redirect } from 'next/navigation'
import { RenewSession } from '@/features/auth'
import { loadPrivate, session } from '@/entities/session/server'
import { withSearch, type Search } from '@/entities/team'
import { directory, catalogPath } from '@/entities/team/server'
import { Pages, SearchBar } from './SearchBar'
import styles from './Team.module.scss'

export async function Directory({ filter }: { filter: Search }) {
  const tokens = await session()
  if (!tokens) redirect('/login')
  const result = await loadPrivate(catalogPath(filter), tokens.access, directory)
  if (result.expired) return <RenewSession />
  return (
    <div className={styles.page}>
      <Link href="/account">← Личный кабинет</Link>
      <h1>Команды</h1>
      <SearchBar path="/teams" filter={filter} label="Поиск по названию команды" />
      {result.error && <p role="alert">{result.error} <a href={withSearch('/teams', filter)}>Повторить</a></p>}
      {result.value && <>
        {result.value.items.length ? (
          <ul className={styles.list}>
            {result.value.items.map(item => (
              <li key={item.id}>
                <Link href={withSearch('/teams/' + item.id, filter)}>{item.title}</Link>
                <span>№{item.id}</span>
              </li>
            ))}
          </ul>
        ) : <p>Команды не найдены.</p>}
        <Pages path="/teams" filter={filter} count={result.value.totalPages} />
      </>}
    </div>
  )
}
