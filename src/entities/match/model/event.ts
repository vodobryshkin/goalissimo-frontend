export const eventNames = {
  GOAL: 'Гол',
  OWN_GOAL: 'Автогол',
  YELLOW_CARD: 'Жёлтая карточка',
  SECOND_YELLOW_CARD: 'Вторая жёлтая карточка',
  RED_CARD: 'Красная карточка',
}

export type MatchEvent = {
  id: number
  type: keyof typeof eventNames
  playerId: number | null
  description: string
}

export function isEventType(value: unknown): value is MatchEvent['type'] {
  return typeof value === 'string' && Object.hasOwn(eventNames, value)
}
