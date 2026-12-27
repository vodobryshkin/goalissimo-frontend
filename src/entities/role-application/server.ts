import 'server-only'
import { isRecord } from '@/shared/api/server'
import { requestedRoles, type Application } from './index'

function profileDetails(profile: unknown) {
  const details: string[] = []
  if (profile == null) return details
  if (!isRecord(profile)) return null
  if (typeof profile.teamId === 'number') details.push('Команда №' + profile.teamId)
  if (typeof profile.qualificationLevel === 'string') details.push(profile.qualificationLevel)
  if (typeof profile.activeSince === 'string') details.push('С ' + profile.activeSince.split('-').reverse().join('.'))
  if (typeof profile.heightMeters === 'number') details.push(profile.heightMeters + ' м')
  if (typeof profile.weightKilograms === 'number') details.push(profile.weightKilograms + ' кг')
  if (profile.handedness === 'LEFT') details.push('Левая сторона')
  if (profile.handedness === 'RIGHT') details.push('Правая сторона')
  if (profile.handedness === 'BOTH') details.push('Обе стороны')
  return details
}

export function application(data: unknown): Application | null {
  if (!isRecord(data)) return null
  const { id, applicantId, status } = data
  const role = requestedRoles.find(value => 'ROLE_' + value === data.role)
  const details = profileDetails(data.profile)
  if (!role || !details || typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1
    || typeof applicantId !== 'number' || !Number.isSafeInteger(applicantId) || applicantId < 1
    || (status !== 'PENDING' && status !== 'APPROVED' && status !== 'REJECTED')) return null
  return { id, applicantId, role, status, details }
}

export function applications(data: unknown) {
  if (!Array.isArray(data)) return null
  const result: Application[] = []
  for (const item of data) {
    const parsed = application(item)
    if (!parsed) return null
    result.push(parsed)
  }
  return result
}
