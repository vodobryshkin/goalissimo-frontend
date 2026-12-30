'use server'

import { positive } from '@/entities/team'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { renew, session } from '@/entities/session/server'
import { api, apiError, forbidden, trustedOrigin } from '@/shared/api/server'

export async function changeImage(teamId: number | undefined, data: FormData) {
  if (!await trustedOrigin()) return forbidden
  if (teamId !== undefined && !positive(teamId)) return forbidden
  const tokens = await session()
  if (!tokens) redirect('/login')
  const file = data.get('file')
  if (!(file instanceof File) || !file.size || file.size > 1048576
    || !['image/jpeg', 'image/png'].includes(file.type)) return 'Выберите PNG или JPEG до 1 МБ.'

  const body = new FormData()
  body.set('file', file)
  const upload = (access: string) => api(teamId ? '/teams/' + teamId + '/logo' : '/auth/me/avatar', {
    method: 'PUT', headers: { Authorization: 'Bearer ' + access }, body,
  })
  let response = await upload(tokens.access)
  if (response?.status === 401) {
    const updated = await renew(tokens.refresh)
    if (!updated) redirect('/login')
    response = await upload(updated.access)
  }
  if (response?.status === 413) return 'Изображение превышает 1 МБ или 4 194 304 пикселя.'
  if (response?.status === 415 || response?.status === 400) return 'Не удалось прочитать изображение.'
  if (response?.status !== 204) return apiError(response)
  revalidatePath(teamId ? '/teams/' + teamId : '/account')
  return ''
}
