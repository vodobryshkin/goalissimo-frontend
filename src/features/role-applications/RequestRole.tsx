'use client'

import { useState, useTransition } from 'react'
import { profiles, ProfileFields } from '@/entities/profile'
import type { RequestedRole } from '@/entities/role-application'
import { Button, Choice } from '@/shared/ui'
import { submitApplication } from './actions'
import { actionResult } from '@/shared/api/action'
import styles from './Roles.module.scss'

export function RequestRole({ choices }: { choices: RequestedRole[] }) {
  const [selected, setSelected] = useState<RequestedRole>()
  const [reuse, setReuse] = useState(false)
  const [error, setError] = useState('')
  const [pending, start] = useTransition()
  const role = choices.find(choice => choice === selected) ?? choices[0]

  if (!role) return null
  return (
    <form method="post" onSubmit={event => {
      event.preventDefault()
      if (pending) return
      const data = new FormData(event.currentTarget)
      setError('')
      start(async () => {
        const message = await actionResult(submitApplication(data))
        setError(message)
        if (!message) {
          setReuse(false)
          setSelected(undefined)
        }
      })
    }}>
      <fieldset className={styles.request} disabled={pending}>
        <legend>Запросить роль</legend>
        <div className={styles.actions}>
          {choices.map(choice => (
            <Choice key={choice} type="radio" name="role" label={profiles[choice]} value={choice}
              checked={role === choice} onChange={() => {
                setSelected(choice)
                setReuse(false)
                setError('')
              }} />
          ))}
        </div>
        <Choice type="checkbox" name="reuse" checked={reuse}
          label="Использовать профиль, заполненный при регистрации" onChange={event => {
            setReuse(event.target.checked)
            setError('')
          }} />
        {!reuse && (
          <div className={styles.fields}>
            <ProfileFields key={role} role={role} />
          </div>
        )}
        {error && <p role="alert">{error}</p>}
        <Button type="submit" loading={pending}>Подать заявку</Button>
      </fieldset>
    </form>
  )
}
