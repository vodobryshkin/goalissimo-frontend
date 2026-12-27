'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { Button, Input } from '@/shared/ui'
import { login } from './actions'
import { actionResult } from '@/shared/api/action'
import styles from './Auth.module.scss'

export function LoginForm() {
  const [pending, start] = useTransition()
  const [error, setError] = useState('')
  return (
    <form data-auth method="post" className={styles.card} onSubmit={event => {
      event.preventDefault()
      if (pending) return
      const data = new FormData(event.currentTarget)
      setError('')
      start(async () => setError(await actionResult(login(data))))
    }}>
      <div>
        <h1>Вход</h1>
        <p>Введите имя пользователя и пароль, чтобы открыть личный кабинет.</p>
      </div>
      <Input label="Имя пользователя" name="username" autoComplete="username" maxLength={255}
        placeholder="Введите имя пользователя" required readOnly={pending} />
      <Input label="Пароль" name="password" type="password" autoComplete="current-password"
        placeholder="Введите пароль" required readOnly={pending} />
      {error && <p role="alert">{error}</p>}
      <Button type="submit" loading={pending}>Войти</Button>
      <p className={styles.switch}>Нет аккаунта? <Link href="/register">Зарегистрироваться</Link></p>
    </form>
  )
}
