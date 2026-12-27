'use server'

import { redirect } from 'next/navigation'
import { readTokens, renew, saveSession, session } from '@/entities/session/server'
import { apiError, forbidden, invalidResponse, post, trustedOrigin } from '@/shared/api/server'

export async function login(data: FormData) {
  if (!await trustedOrigin()) return forbidden
  const username = data.get('username')
  const password = data.get('password')
  if (typeof username !== 'string' || !username.trim() || username.length > 255
    || typeof password !== 'string' || !password.trim()) return 'Введите имя пользователя и пароль.'

  const response = await post('/auth/login', { username, password })
  if (response?.status === 401) return 'Неверное имя пользователя или пароль.'
  if (response?.status !== 200) return apiError(response)
  const tokens = await readTokens(response)
  if (!tokens) return invalidResponse
  await saveSession(tokens)
  redirect('/account')
}

export async function logout() {
  if (!await trustedOrigin()) return forbidden
  const tokens = await session()
  if (tokens) {
    const response = await post('/auth/logout', { refreshToken: tokens.refresh })
    if (response?.status !== 204 && response?.status !== 401) return apiError(response)
  }
  await saveSession(null)
  redirect('/login')
}

export async function refreshSession() {
  if (!await trustedOrigin()) return forbidden
  const tokens = await session()
  if (!tokens || !await renew(tokens.refresh)) redirect('/login')
}
