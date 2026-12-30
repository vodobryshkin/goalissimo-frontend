'use client'

import { useRef, useState, useTransition } from 'react'
import { type Player } from '@/entities/team'
import { actionResult } from '@/shared/api/action'
import { Button } from '@/shared/ui'
import { editRoster } from './action'
import styles from './Roster.module.scss'

type Row = Player & { unavailable?: string }

export function RosterRows({ team, players, adding = false }: {
  team: number; players: Row[]; adding?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, select] = useState<Row>()
  const [pending, start] = useTransition()
  const [error, setError] = useState('')
  const [saved, setSaved] = useState('')
  const action = adding ? 'Добавить' : 'Исключить'

  function open(player: Row) {
    select(player)
    setError('')
    setSaved('')
    dialog.current?.showModal()
  }

  function save() {
    if (!selected || pending) return
    start(async () => {
      const message = await actionResult(editRoster(team, selected.id, adding))
      if (message) return setError(message)
      setSaved((adding ? 'Добавлен в состав — ' : 'Исключён из состава — ') + selected.displayName)
      dialog.current?.close()
    })
  }

  return (
    <>
      {saved && <p role="status">{saved}</p>}
      {players.length > 0 && (
        <table className={styles.table}>
          <thead><tr><th>ID</th><th>Футболист</th><th>Действие</th></tr></thead>
          <tbody>{players.map(player => (
            <tr key={player.id} onContextMenu={event => {
              if (!player.unavailable) {
                event.preventDefault()
                open(player)
              }
            }}>
              <td>{player.id}</td>
              <td>{player.displayName}</td>
              <td>{player.unavailable || (
                <Button variant="secondary" aria-haspopup="dialog" onClick={() => open(player)}
                  onKeyDown={event => {
                    if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
                      event.preventDefault()
                      open(player)
                    }
                  }}>{action}</Button>
              )}</td>
            </tr>
          ))}</tbody>
        </table>
      )}
      <dialog ref={dialog} className={styles.dialog} aria-label="Изменение основного состава"
        onCancel={event => { if (pending) event.preventDefault() }}>
        <h2>{selected?.displayName}</h2>
        <p>{adding ? 'Добавить футболиста в основной состав команды?' : 'Исключить футболиста из основного состава команды?'}</p>
        <p>Уже утверждённые составы на турниры сохранятся.</p>
        {error && <p role="alert">{error}</p>}
        <div>
          <Button variant="secondary" disabled={pending} onClick={() => dialog.current?.close()}>Отмена</Button>
          <Button loading={pending} onClick={save}>Подтвердить</Button>
        </div>
      </dialog>
    </>
  )
}
