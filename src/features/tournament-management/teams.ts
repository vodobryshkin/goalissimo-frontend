'use server'

import { redirect } from 'next/navigation'
import { validId, value } from '@/entities/tournament'
import { isTeam } from '@/entities/tournament/server'
import { invalidResponse } from '@/shared/api/server'
import { change, invalid } from './api'

export async function createTournament(data: FormData) {
  const title = value(data, 'title')
  const format = value(data, 'format')
  const playersPerTeam = Number(value(data, 'playersPerTeam'))
  const plannedTeamCount = Number(value(data, 'plannedTeamCount'))
  const groupCount = format === 'CUP_WITH_GROUP_STAGE' ? Number(value(data, 'groupCount')) : undefined
  if (!title || !['CHAMPIONSHIP', 'CUP', 'CUP_WITH_GROUP_STAGE'].includes(format)
    || !validId(playersPerTeam) || !validId(plannedTeamCount)
    || (groupCount !== undefined && !validId(groupCount))) return invalid
  const response = await change(null, '/tournaments', 'POST', 201, {
    title, format, playersPerTeam, plannedTeamCount, groupCount,
    description: value(data, 'description') || undefined,
    startDate: value(data, 'startDate') || undefined,
  })
  if (response.error) return response.error
  if (!('result' in response) || !isTeam(response.result)) return invalidResponse
  redirect('/tournaments/' + response.result.id + '/teams')
}

export async function createTeam(data: FormData) {
  const title = value(data, 'title')
  if (!title) return invalid
  const result = await change(null, '/teams', 'POST', 201, { title })
  return result.error
}

export async function membership(id: number, team: number, add: boolean) {
  if (!validId(id) || !validId(team) || typeof add !== 'boolean') return invalid
  return (await change(id, '/teams/' + team, add ? 'PUT' : 'DELETE', 200)).error
}

export async function assignCoach(team: number, data: FormData) {
  const coach = Number(value(data, 'coach'))
  if (!validId(team) || !validId(coach)) return invalid
  return (await change(null, '/teams/' + team + '/coaches/' + coach, 'PUT', 204)).error
}
