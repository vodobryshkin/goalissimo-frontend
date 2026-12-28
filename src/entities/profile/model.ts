export const profiles = {
  PLAYER: 'Футболист',
  COACH: 'Тренер',
  REFEREE: 'Судья',
  ORGANIZER: 'Организатор',
}
export type Profile = keyof typeof profiles

export function isProfile(value: unknown): value is Profile {
  return typeof value === 'string' && Object.hasOwn(profiles, value)
}

export function field(data: FormData, name: string) {
  const value = data.get(name)
  return typeof value === 'string' ? value.trim() : ''
}

export function profileData(data: FormData, role: Profile) {
  const value = (name: string) => field(data, name) || undefined
  if (role === 'PLAYER') {
    const height = value('heightMeters')
    const weight = value('weightKilograms')
    const handedness = value('handedness')
    if ((height && !(Number(height) > 0)) || (weight && !(Number(weight) > 0))
      || (handedness && !['LEFT', 'RIGHT', 'BOTH'].includes(handedness))) return null
    return { player: {
      heightMeters: height ? Number(height) : undefined,
      weightKilograms: weight ? Number(weight) : undefined,
      handedness,
    } }
  }
  if (role === 'ORGANIZER') {
    return { organizer: { contactEmail: value('contactEmail'), contactPhone: value('contactPhone') } }
  }
  const qualificationLevel = value('qualificationLevel')
  if (!qualificationLevel) return null
  if (role === 'REFEREE') return { referee: { qualificationLevel, refereeSince: value('refereeSince') } }
  const teamId = Number(value('teamId'))
  if (!Number.isSafeInteger(teamId) || teamId < 1) return null
  return { coach: { teamId, qualificationLevel, coachesSince: value('coachesSince') } }
}
