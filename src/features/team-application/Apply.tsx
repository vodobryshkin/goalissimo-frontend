'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import type { Team } from '@/entities/team'
import { actionResult } from '@/shared/api/action'
import { Button, Select } from '@/shared/ui'
import { apply } from './action'
import styles from './Application.module.scss'

export function Apply({ id, teams }: { id: number; teams: Team[] }) {
  const [team, select] = useState(teams[0].id)
  const [pending, start] = useTransition()
  const [error, setError] = useState('')
  const [receipts, setReceipts] = useState<Record<number, number>>({})
  const receipt = receipts[team]
  return (
    <form className={styles.form} onSubmit={event => {
      event.preventDefault()
      if (pending || receipt) return
      start(async () => {
        const result = await actionResult(apply(id, team))
        if (typeof result === 'string') return setError(result)
        setReceipts(previous => ({ ...previous, [team]: result }))
        setError('')
      })
    }}>
      <Select name="team" label="Команда" value={team} disabled={pending} onChange={event => {
        select(Number(event.target.value))
        setError('')
      }}>
        {teams.map(item => <option key={item.id} value={item.id}>{item.title} · №{item.id}</option>)}
      </Select>
      {receipt ? (
        <div className={styles.receipt} role="status">
          <strong>Заявка №{receipt} зарегистрирована</strong>
          <p>Участие команды подтверждает организатор. Уточните решение у него.</p>
          <Link href={'/tournaments/' + id + '/teams/' + team + '/roster'}>Состав на турнир</Link>
          <Link href={'/teams/' + team}>Открыть команду</Link>
        </div>
      ) : <>
        <p>Проверьте номер турнира перед отправкой. Повторная подача вернёт номер уже созданной заявки.</p>
        <Button type="submit" loading={pending}>Заявить команду</Button>
      </>}
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
