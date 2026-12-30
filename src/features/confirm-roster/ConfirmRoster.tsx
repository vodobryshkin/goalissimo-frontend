'use client'

import { useRef, useState, useTransition } from 'react'
import { type Player, type Team } from '@/entities/team'
import { actionResult } from '@/shared/api/action'
import { Button } from '@/shared/ui'
import { confirmRoster } from './action'
import styles from './Confirm.module.scss'

export function ConfirmRoster({ id, team, players }: { id: number; team: Team; players: Player[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [pending, start] = useTransition()
  const [error, setError] = useState('')
  const [saved, setSaved] = useState<Player[]>()
  const current = new Set(players.map(player => player.id))
  const different = saved && (saved.length !== current.size || saved.some(item => !current.has(item.id)))

  function submit() {
    if (pending) return
    start(async () => {
      const response = await actionResult(confirmRoster(id, team.id, players.map(player => player.id)))
      if (typeof response === 'string') setError(response)
      else setSaved(response)
      dialog.current?.close()
    })
  }

  if (saved) return (
    <div className={styles.saved} role="status">
      <strong>Утверждённый состав на турнир №{id} · {saved.length}</strong>
      {different && <p>Сохранённый состав отличается от основного. Повторное утверждение его не меняет.</p>}
      <ul>{saved.map(item => <li key={item.id}>{item.displayName} · ID {item.id}</li>)}</ul>
    </div>
  )

  return (
    <div className={styles.confirm}>
      <Button onClick={() => {
        setError('')
        dialog.current?.showModal()
      }}>Утвердить состав</Button>
      {error && <p role="alert">{error} <a href={'/teams/' + team.id}>Открыть команду</a></p>}
      <dialog className={styles.dialog} ref={dialog} aria-label="Подтверждение состава"
        onCancel={event => { if (pending) event.preventDefault() }}>
        <h2>Утвердить состав на турнир №{id}?</h2>
        <p>{team.title} · Весь основной состав, включая игроков за пределами поиска.</p>
        <ul>{players.map(item => <li key={item.id}>{item.displayName} · ID {item.id}</li>)}</ul>
        <p>После утверждения заменить игроков на этом турнире нельзя. Если состав уже утверждён, вы увидите сохранённый список.</p>
        <div>
          <Button variant="secondary" disabled={pending} onClick={() => dialog.current?.close()}>Отмена</Button>
          <Button loading={pending} onClick={submit}>Подтвердить</Button>
        </div>
      </dialog>
    </div>
  )
}
