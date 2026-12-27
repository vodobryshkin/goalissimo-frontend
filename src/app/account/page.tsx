import { redirect } from 'next/navigation'
import { currentUser, session } from '@/entities/session/server'
import { RenewSession } from '@/features/auth'
import { AccountView } from '@/views/account'

export const metadata = { title: 'Личный кабинет — Goalissimo' }

export default async function AccountPage({ searchParams }: {
  searchParams: Promise<{ page?: string | string[] }>
}) {
  const tokens = await session()
  if (!tokens) redirect('/login')
  const result = await currentUser(tokens.access)
  if ('expired' in result) return <RenewSession />
  if (!result.user) {
    return <p role="alert">{result.error} <a href="/account">Повторить</a></p>
  }
  const { page } = await searchParams
  const number = typeof page === 'string' ? Number(page) : 1
  const index = Number.isInteger(number) && number > 0 && (number - 1) * 20 <= 2147483647 ? number - 1 : 0
  return <AccountView user={result.user} access={tokens.access} page={index} />
}
