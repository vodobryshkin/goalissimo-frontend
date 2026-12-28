import { redirect } from 'next/navigation'
import Link from 'next/link'
import { RenewSession } from '@/features/auth'
import { currentUser, session } from '@/entities/session/server'

export function Failure({ error, path }: { error: string; path: string }) {
  return (
    <div>
      <p role="alert">{error}</p>
      <a href={path}>Повторить</a> · <Link href="/account">Личный кабинет</Link>
    </div>
  )
}

export async function authorize(path: string, roles = ['ROLE_ORGANIZER']) {
  const tokens = await session()
  if (!tokens) redirect('/login')
  const result = await currentUser(tokens.access)
  if (result.expired) return { notice: <RenewSession /> }
  if (result.error) return { notice: <Failure error={result.error} path={path} /> }
  if (!result.user?.roles.some(role => roles.includes(role))) {
    return { notice: <Failure error="Доступ запрещён." path={path} /> }
  }
  return { access: tokens.access, user: result.user }
}
