'use server'

import { revalidatePath } from 'next/cache'
import { redirect, RedirectType } from 'next/navigation'
import { matchesScore } from '@/entities/match'
import { mutate } from '@/entities/session/mutation'
import { isCount, isId } from '@/shared/api/page'
import { invalidResponse } from '@/shared/api/server'
import { matchError } from './error'

function score(data: FormData, name: string) {
  const value = data.get(name)
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null
  const count = Number(value)
  return isCount(count) && count <= 2147483647 ? count : null
}

export async function confirmResult(id: number, data: FormData) {
  const firstTeamScore = score(data, 'firstTeamScore')
  const secondTeamScore = score(data, 'secondTeamScore')
  const result = data.get('result')
  if (!isId(id) || firstTeamScore === null || secondTeamScore === null) {
    return 'Укажите число голов каждой команды.'
  }
  if (typeof result !== 'string' || !matchesScore(result, firstTeamScore, secondTeamScore)) {
    return 'Исход не соответствует счёту. Для победы по пенальти укажите равный счёт до серии.'
  }
  const { response, error } = await mutate('/matches/' + id + '/result', 'PUT', {
    firstTeamScore, secondTeamScore, result,
  })
  if (!response) return error
  if (!response.ok) return matchError(response)
  if (response.status !== 204) return invalidResponse
  for (const path of ['/', '/matches', '/matches/' + id, '/statistics']) {
    revalidatePath(path)
  }
  redirect('/matches#match-results', RedirectType.replace)
}
