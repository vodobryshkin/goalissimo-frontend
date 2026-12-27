import { isRecord } from '@/shared/api/server'
import { validId } from './index'

function groups(value: unknown): value is number[][] {
  return Array.isArray(value) && value.every(group => Array.isArray(group) && group.every(validId))
}

export function parseDraw(value: unknown) {
  if (!isRecord(value) || !validId(value.id) || !validId(value.tournamentId) || !groups(value.pots)) return null
  const { id, tournamentId, phase, pots, layout } = value
  if (phase === 'POTS_READY') return { id, tournamentId, phase, pots, rows: pots, label: 'Корзина' }
  if ((phase !== 'DRAFT' && phase !== 'CONFIRMED') || !isRecord(layout)) return null
  const { format, seedOrder, cupSlots } = layout
  if (format === 'CHAMPIONSHIP' && Array.isArray(seedOrder) && seedOrder.every(validId)) {
    return { id, tournamentId, phase, pots, rows: [seedOrder], label: 'Порядок команд' }
  }
  if (format === 'CUP' && groups(cupSlots)) {
    return { id, tournamentId, phase, pots, rows: cupSlots, label: 'Пара' }
  }
  if (format === 'CUP_WITH_GROUP_STAGE' && groups(layout.groups)) {
    return { id, tournamentId, phase, pots, rows: layout.groups, label: 'Группа' }
  }
  return null
}
