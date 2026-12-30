import 'server-only'
import { redirect } from 'next/navigation'
import { api, forbidden, trustedOrigin, unavailable } from '@/shared/api/server'
import { renew, session } from './server'

export async function mutate(path: string, method: 'PUT' | 'DELETE' | 'POST' | 'PATCH', body?: object) {
  if (!await trustedOrigin()) return { error: forbidden }
  const tokens = await session()
  if (!tokens) redirect('/login')
  const response = await api(path, {
    method,
    headers: { Authorization: 'Bearer ' + tokens.access, ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
  })
  if (!response) return { error: unavailable }
  if (response.status === 401) {
    if (!await renew(tokens.refresh)) redirect('/login')
    return { error: 'Сеанс обновлён. Повторите действие.' }
  }
  return { response }
}
