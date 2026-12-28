import 'server-only'
import { cookies, headers } from 'next/headers'
import { api, apiError, invalidResponse, isRecord, post, readJson } from '@/shared/api/server'
import type { User } from './index'

type Tokens = { access: string; refresh: string }

const accessName = 'goalissimo-access'
const refreshName = 'goalissimo-refresh'

export async function session() {
  const jar = await cookies()
  const access = jar.get(accessName)?.value
  const refresh = jar.get(refreshName)?.value
  return access && refresh ? { access, refresh } : null
}

export async function saveSession(tokens: Tokens | null) {
  const jar = await cookies()
  const options = {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: (await headers()).get('x-forwarded-proto') === 'https',
    path: '/',
    ...(!tokens && { maxAge: 0 }),
  }
  jar.set(accessName, tokens?.access ?? '', options)
  jar.set(refreshName, tokens?.refresh ?? '', options)
}

function parseUser(data: unknown): User | null {
  if (!isRecord(data) || typeof data.id !== 'number' || !Number.isSafeInteger(data.id)
    || data.id < 1 || typeof data.username !== 'string' || !data.username.trim()
    || !Array.isArray(data.roles) || !data.roles.every((role: unknown) => typeof role === 'string')) {
    return null
  }
  return { id: data.id, username: data.username, roles: data.roles }
}

export async function readTokens(response: Response | null): Promise<Tokens | null> {
  if (response?.status !== 200 || !parseUser(await readJson(response))) return null
  const access = response.headers.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  const refresh = response.headers.get('X-Refresh-Token')?.trim()
  return access && refresh ? { access, refresh } : null
}

// Один запрос на ротацию для одновременных обращений одного сеанса в процессе Next.js.
const rotations = new Map<string, Promise<Tokens | null>>()

export async function renew(refresh: string) {
  let pending = rotations.get(refresh)
  if (!pending) {
    pending = post('/auth/refresh', { refreshToken: refresh })
      .then(readTokens)
      .finally(() => rotations.delete(refresh))
    rotations.set(refresh, pending)
  }
  const tokens = await pending
  await saveSession(tokens)
  return tokens
}

export async function currentUser(access: string) {
  const response = await api('/auth/me', { headers: { Authorization: 'Bearer ' + access } })
  if (response?.status === 401) return { expired: true } as const
  if (response?.status !== 200) return { error: await apiError(response) } as const
  const user = parseUser(await readJson(response))
  return user ? { user } : { error: invalidResponse }
}

export async function protectedGet(path: string, access: string) {
  return api(path, { headers: { Authorization: 'Bearer ' + access } })
}

export async function loadPrivate<T>(path: string, access: string, parse: (data: unknown) => T | null) {
  const response = await protectedGet(path, access)
  if (response?.status === 401) return { expired: true } as const
  if (response?.status !== 200) return { error: await apiError(response) } as const
  const value = parse(await readJson(response))
  return value === null ? { error: invalidResponse } : { value }
}
