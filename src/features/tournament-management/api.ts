import 'server-only'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { session, renew } from '@/entities/session/server'
import { validId } from '@/entities/tournament'
import { problem } from '@/entities/tournament/server'
import { api, forbidden, invalidResponse, readJson, trustedOrigin } from '@/shared/api/server'

export const invalid = 'Проверьте введённые данные.'

export async function change(
  id: number | null, path: string, method: 'POST' | 'PUT' | 'DELETE', status: number, body?: object,
) {
  if (!await trustedOrigin()) return { error: forbidden }
  if (id !== null && !validId(id)) return { error: invalid }
  const tokens = await session()
  if (!tokens) redirect('/login')
  const response = await api(id === null ? path : '/tournaments/' + id + path, {
    method,
    headers: { Authorization: 'Bearer ' + tokens.access, ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
  })
  if (response?.status === 401) {
    if (!await renew(tokens.refresh)) redirect('/login')
    return { error: 'Сеанс обновлён. Повторите действие.' }
  }
  if (response?.status !== status) return problem(response)
  revalidatePath('/account')
  revalidatePath('/tournaments/[id]', 'layout')
  if (status === 204) return { error: '' }
  const result = await readJson(response)
  return result == null ? { error: invalidResponse } : { error: '', result }
}
