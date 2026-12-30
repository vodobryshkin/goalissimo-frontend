'use client'

import { useState, useTransition, type ReactNode } from 'react'
import { actionResult } from '../../api/action'
import { Button } from '../button/Button'
import styles from './Forms.module.scss'

type Props = {
  submit: (data: FormData) => Promise<string>
  label: string
  children?: ReactNode
  confirm?: string
  secondary?: boolean
  reset?: boolean
  success?: string
  onSaved?: () => void
  cancel?: () => void
}

export function ActionForm({ submit, label, children, confirm, secondary, reset, success, onSaved, cancel }: Props) {
  const [pending, start] = useTransition()
  const [checking, setChecking] = useState(false)
  const [feedback, setFeedback] = useState<{ error: string }>()
  return (
    <form method="post" className={styles.form} onChange={() => setFeedback(undefined)}
      onSubmit={event => {
        event.preventDefault()
        if (pending) return
        setFeedback(undefined)
        if (confirm && !checking) {
          setChecking(true)
          return
        }
        const form = event.currentTarget
        const data = new FormData(form)
        start(async () => {
          const error = await actionResult(submit(data))
          setChecking(false)
          setFeedback({ error })
          if (!error) {
            if (reset) form.reset()
            onSaved?.()
          }
        })
      }}>
      {children && <fieldset disabled={pending || checking}>{children}</fieldset>}
      {checking && <p role="status">{confirm}</p>}
      <div className={styles.buttons}>
        <Button type="submit" variant={secondary && !checking ? 'secondary' : 'primary'}
          loading={pending}>{checking ? 'Подтвердить' : label}</Button>
        {cancel && <Button variant="secondary" disabled={pending} onClick={cancel}>Отмена</Button>}
        {checking && <Button variant="secondary" disabled={pending}
          onClick={() => setChecking(false)}>Отмена</Button>}
      </div>
      {feedback?.error && <p role="alert">{feedback.error}</p>}
      {feedback && !feedback.error && success && <p role="status">{success}</p>}
    </form>
  )
}
