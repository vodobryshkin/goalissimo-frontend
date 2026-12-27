import 'server-only'
import { protectedGet } from '@/entities/session/server'
import { problem } from '@/entities/tournament/server'
import { invalidResponse, readJson } from '@/shared/api/server'

export async function readStage<T>(path: string, access: string, parse: (body: unknown) => T | null, empty?: string) {
  const response = await protectedGet(path, access)
  if (response?.status === 401) return { expired: true } as const
  if (response?.status !== 200) {
    const { code, error } = await problem(response)
    if (response?.status === 404 && empty && code === empty) return { value: null }
    return { error }
  }
  const value = parse(await readJson(response))
  return value === null ? { error: invalidResponse } : { value }
}
