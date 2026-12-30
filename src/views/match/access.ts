import { currentUser } from '@/entities/session/server'
import { parseParticipants } from '@/entities/tournament/server'
import { forbidden, loadPrivate } from '@/shared/api/server'

export async function matchAccess(access: string, tournamentId: number) {
  const account = await currentUser(access)
  if (account.expired || !account.user) return { expired: account.expired, error: account.error }

  const roles = account.user.roles
  const teams = roles.includes('ROLE_ORGANIZER')
    ? await loadPrivate('/tournaments/' + tournamentId + '/teams', access, parseParticipants)
    : null
  return {
    expired: teams?.expired,
    owner: !!teams?.value,
    referee: roles.includes('ROLE_REFEREE'),
    error: teams?.error === forbidden ? undefined : teams?.error,
  }
}
