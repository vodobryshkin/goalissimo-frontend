'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { IdentityFields, isProfile, profiles, ProfileFields, type Profile } from '@/entities/profile'
import { Button, Input } from '@/shared/ui'
import { register } from './register'
import { actionResult } from '@/shared/api/action'
import styles from './Auth.module.scss'

export function RegisterForm() {
  const [role, setRole] = useState<Profile | ''>('')
  const [dateEmpty, setDateEmpty] = useState(true)
  const [pending, start] = useTransition()
  const [error, setError] = useState('')
  return (
    <form data-auth method="post" className={`${styles.card} ${styles.register}`} onSubmit={event => {
      event.preventDefault()
      if (pending) return
      const data = new FormData(event.currentTarget)
      setError('')
      start(async () => setError(await actionResult(register(data))))
    }}>
      <h1>Регистрация</h1>
      <fieldset className={styles.fields} disabled={pending}>
        <Input name="username" label="Имя пользователя" autoComplete="username" required
          maxLength={255} placeholder="Придумайте имя пользователя" />
        <Input name="password" label="Пароль" autoComplete="new-password" type="password"
          required placeholder="Придумайте пароль" />
      </fieldset>
      <fieldset className={styles.choices} disabled={pending}>
        <legend>Профиль</legend>
        {Object.entries({ '': 'Без профиля', ...profiles }).map(([value, title]) => (
          <label key={value}>
            <input type="radio" name="requestedRole" value={value} checked={role === value}
              onChange={() => {
                setRole(isProfile(value) ? value : '')
                setDateEmpty(true)
                setError('')
              }} />
            {title}
          </label>
        ))}
      </fieldset>
      {role && (
        <>
          <fieldset className={styles.fields} disabled={pending}>
            <IdentityFields />
            <ProfileFields key={role} role={role} floatingLabels={{
              dateEmpty,
              onDateChange: event => setDateEmpty(!event.currentTarget.value),
            }} />
          </fieldset>
          <p className={styles.hint}>
            {role === 'ORGANIZER' ? 'Сервер назначит роль организатора при регистрации.'
              : 'После входа запросите роль в кабинете, выбрав сохранённый профиль.'}
          </p>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <Button type="submit" loading={pending}>Зарегистрироваться</Button>
      <p className={styles.switch}>Уже есть аккаунт? <Link href="/login">Войти</Link></p>
    </form>
  )
}
