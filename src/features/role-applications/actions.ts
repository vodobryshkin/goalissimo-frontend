'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { field, profileData } from '@/entities/profile'
import { requestedRoles } from '@/entities/role-application'
import { application } from '@/entities/role-application/server'
import { renew, session } from '@/entities/session/server'
import { apiError, forbidden, invalidResponse, isRecord, post, readJson, trustedOrigin } from '@/shared/api/server'

const messages = new Map([
  ['ROLE_PROFILE_REQUIRED', 'Сохранённого профиля нет. Заполните данные для этой роли.'],
  ['ROLE_PROFILE_MISMATCH', 'Проверьте, что профиль соответствует роли.'],
  ['ROLE_NOT_REQUESTABLE', 'Эту роль нельзя запросить.'],
  ['TEAM_NOT_FOUND', 'Команда не найдена. Проверьте ID.'],
  ['ROLE_ALREADY_GRANTED', 'Роль уже назначена. Обновите кабинет.'],
  ['ROLE_APPLICATION_ALREADY_PENDING', 'Заявка на эту роль уже рассматривается.'],
  ['ROLE_APPLICATION_ALREADY_REVIEWED', 'По заявке уже принято решение.'],
  ['ROLE_APPLICATION_NOT_FOUND', 'Заявка не найдена.'],
  ['ROLE_APPLICATION_APPLICANT_NOT_FOUND', 'Пользователь не найден.'],
  ['SELF_REVIEW_FORBIDDEN', 'Нельзя рассматривать собственную заявку.'],
])

async function send(path: string, body: object, expected: number) {
  if (!await trustedOrigin()) return forbidden
  const tokens = await session()
  if (!tokens) redirect('/login')
  const response = await post('/users/role-applications' + path, body, tokens.access)
  if (!response) return apiError(response)
  if (response.status === 401) {
    if (!await renew(tokens.refresh)) redirect('/login')
    return 'Сеанс обновлён. Повторите действие.'
  }
  const result = await readJson(response)
  if (response.status !== expected) {
    const code = isRecord(result) && typeof result.detail === 'string' ? result.detail : ''
    if (response.status === 409 || (path && response.status === 404)) revalidatePath('/account')
    return messages.get(code) ?? apiError(response)
  }
  revalidatePath('/account')
  const saved = application(result)
  if (!saved) return invalidResponse
  if (expected === 201 && saved.status !== 'PENDING') return invalidResponse
  if ('approved' in body && saved.status !== (body.approved ? 'APPROVED' : 'REJECTED')) {
    return invalidResponse
  }
  return ''
}

export async function submitApplication(data: FormData) {
  const role = requestedRoles.find(value => value === field(data, 'role'))
  if (!role) return 'Выберите роль.'
  const profile = data.get('reuse') === 'on' ? {} : profileData(data, role)
  if (!profile) return 'Проверьте данные профиля.'
  return send('', { role: 'ROLE_' + role, ...profile }, 201)
}

export async function reviewApplication(id: number, approved: boolean) {
  if (!Number.isSafeInteger(id) || id < 1 || typeof approved !== 'boolean') return 'Проверьте заявку.'
  return send('/' + id + '/decision', { approved }, 200)
}
