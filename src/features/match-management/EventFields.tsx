'use client'

import { useState } from 'react'
import Link from 'next/link'
import { eventNames, type MatchEvent } from '@/entities/match'
import { Input, Select, Textarea } from '@/shared/ui'
import styles from './EventFields.module.scss'

export function EventFields({ event }: { event: MatchEvent | null }) {
  const [type, setType] = useState<string>(event?.type ?? 'GOAL')
  return (
    <>
      <Select name="type" label="Событие" value={type} onChange={e => setType(e.target.value)}>
        {Object.entries(eventNames).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
      </Select>
      <Input name="playerId" type="number" min="1" required={type === 'GOAL'} defaultValue={event?.playerId ?? ''}
        label={type === 'GOAL' ? 'ID игрока' : 'ID игрока (необязательно)'} />
      <p className={styles.wide}>
        <Link href="/statistics?tab=players" target="_blank" rel="noopener">Найти ID футболиста ↗</Link>.
        {' '}Сервер проверит игрока по утверждённому составу.
        {type === 'OWN_GOAL' && ' Без игрока нельзя определить команду для зачёта автогола.'}
      </p>
      <Textarea className={styles.wide} name="description" label="Описание события" required rows={3}
        defaultValue={event?.description} />
    </>
  )
}
