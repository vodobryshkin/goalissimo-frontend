'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { Loader } from '@/shared/ui'
import { logout, refreshSession } from './actions'
import { actionResult } from '@/shared/api/action'
import styles from './Auth.module.scss'

export function Logout() {
  const [pending, start] = useTransition()
  const [error, setError] = useState('')
  return (
    <div>
      <button type="button" className={styles.logout} data-appearance="link" disabled={pending} onClick={() => {
        start(async () => setError(await actionResult(logout())))
      }}>{pending ? 'Выход…' : 'Выйти'}</button>
      {error && <p className={styles.error} role="alert">{error}</p>}
    </div>
  )
}

export function RenewSession() {
  const started = useRef(false)
  const [error, setError] = useState('')
  const [pending, start] = useTransition()

  useEffect(() => {
    if (started.current) return
    started.current = true
    // Обновление cookie в Server Action повторно рендерит защищённую страницу.
    start(async () => setError(await actionResult(refreshSession()) ?? 'Не удалось подтвердить сеанс.'))
  }, [])

  if (pending || !error) return <Loader />
  return <p role="alert">{error} <a href="/login">Войти заново</a></p>
}
