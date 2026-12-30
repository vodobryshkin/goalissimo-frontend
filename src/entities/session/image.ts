import 'server-only'
import { apiError, invalidResponse, unavailable } from '@/shared/api/server'
import { protectedGet } from './server'

export async function privateImage(path: string, access: string) {
  const response = await protectedGet(path, access)
  if (response?.status === 401) return { expired: true } as const
  if (response?.status === 404) return { value: null }
  if (response?.status !== 200) return { error: await apiError(response) }
  const type = response.headers.get('content-type')
  if (type !== 'image/png' && type !== 'image/jpeg') return { error: invalidResponse }
  const bytes = await response.arrayBuffer().catch(() => null)
  if (!bytes?.byteLength || bytes.byteLength > 1048576) return { error: unavailable }
  return { value: `data:${type};base64,${Buffer.from(bytes).toString('base64')}` }
}
