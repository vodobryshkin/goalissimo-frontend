'use server'

import { revalidatePath } from 'next/cache'
import { mutate } from '@/entities/session/mutation'
import { isId } from '@/shared/api/page'
import { invalidResponse } from '@/shared/api/server'
import { matchError } from './error'

export async function assignReferee(id: number, data: FormData) {
  const refereeId = Number(data.get('refereeId'))
  if (!isId(id) || !isId(refereeId) || refereeId > 2147483647) return 'Проверьте ID профиля судьи.'
  const { response, error } = await mutate('/matches/' + id + '/referee', 'PUT', { refereeId })
  if (!response) return error
  if (!response.ok) return matchError(response)
  if (response.status !== 204) return invalidResponse
  revalidatePath('/matches/' + id)
  return ''
}
