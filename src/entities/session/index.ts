export type User = { id: number; username: string; roles: string[] }

const names = new Map([
  ['ROLE_USER', 'Участник'],
  ['ROLE_PLAYER', 'Футболист'],
  ['ROLE_COACH', 'Тренер'],
  ['ROLE_REFEREE', 'Судья'],
  ['ROLE_ORGANIZER', 'Организатор'],
])

export function roleName(role: string) {
  return names.get(role) ?? 'Другая роль'
}
