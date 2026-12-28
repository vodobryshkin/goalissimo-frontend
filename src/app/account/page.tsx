import { redirect } from 'next/navigation'
import { currentUser, session } from '@/entities/session/server'
import { RenewSession } from '@/features/auth'
import { AccountView } from '@/views/account'

export const metadata = { title: 'Личный кабинет — Goalissimo' }

export default async function AccountPage() {
  const tokens = await session()
  if (!tokens) redirect('/login')
  const result = await currentUser(tokens.access)
  if ('expired' in result) return <RenewSession />
  if (!result.user) {
    return <p role="alert">{result.error} <a href="/account">Повторить</a></p>
  }
  return <AccountView user={result.user} />
}
