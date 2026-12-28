'use server'

import { redirect } from 'next/navigation'
import { isProfile, field, profileData } from '@/entities/profile'
import { apiError, forbidden, isRecord, post, readJson, trustedOrigin } from '@/shared/api/server'

export async function register(data: FormData) {
  if (!await trustedOrigin()) return forbidden
  const username = data.get('username')
  const password = data.get('password')
  if (typeof username !== 'string' || !username.trim() || username.length > 255
    || typeof password !== 'string' || !password.trim()) return 'Введите имя пользователя и пароль.'

  const requestedRole = field(data, 'requestedRole')
  const credentials = { username, password }
  let profile
  if (requestedRole) {
    if (!isProfile(requestedRole)) return 'Выберите профиль.'
    const fullName = field(data, 'fullName')
    const email = field(data, 'email')
    const gender = field(data, 'gender')
    const details = profileData(data, requestedRole)
    if (!details || !fullName || !email || !['MALE', 'FEMALE'].includes(gender)) {
      return 'Проверьте данные профиля.'
    }
    profile = { fullName, email, gender, requestedRole, ...details }
  }
  const response = await post('/users/register', { ...credentials, ...profile })
  if (response?.status === 201) redirect('/login')
  if (response?.status === 409) {
    const body = await readJson(response)
    if (isRecord(body) && body.detail === 'EMAIL_ALREADY_EXISTS') return 'Эта почта уже используется.'
    return 'Это имя пользователя уже занято.'
  }
  if (response?.status === 404 && requestedRole === 'COACH') return 'Команда не найдена. Проверьте ID.'
  return apiError(response)
}
