import 'server-only'
import { headers } from 'next/headers'

export async function trustedOrigin() {
  const request = await headers()
  const protocol = request.get('x-forwarded-proto') ?? 'http'
  const host = request.get('x-forwarded-host') ?? request.get('host')
  return !!host && request.get('origin') === `${protocol}://${host}`
}

export async function api(path: string, options: RequestInit = {}) {
  const base = process.env.GOALISSIMO_API_URL
  if (!base) return null
  try {
    return await fetch(`${base.replace(/\/$/, '')}/api/v1${path}`, {
      ...options,
      cache: 'no-store',
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
    })
  } catch {
    return null
  }
}

export function post(path: string, data: object, access?: string) {
  return api(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(access && { Authorization: 'Bearer ' + access }),
    },
    body: JSON.stringify(data),
  })
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export async function readJson(response: Response): Promise<unknown> {
  return response.json().catch(() => null)
}

export const unavailable = 'Сервис недоступен. Попробуйте ещё раз.'
export const forbidden = 'Доступ запрещён.'
export const invalidResponse = 'Не удалось прочитать ответ сервера. Попробуйте ещё раз.'

export async function apiError(response: Response | null) {
  if (!response) return unavailable
  if (response.status === 403) return forbidden
  if (response.status === 404) return 'Запрошенные данные не найдены.'
  if (response.status === 400) return 'Проверьте введённые данные.'
  if (response.status === 409) return 'Данные уже изменились. Обновите страницу.'
  return unavailable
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
