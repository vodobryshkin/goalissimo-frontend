'use client'

import { useRouter } from 'next/navigation'
import { Button, Input } from '@/shared/ui'
import styles from './Application.module.scss'

export function TournamentNumber() {
  const router = useRouter()
  return (
    <form className={styles.form} onSubmit={event => {
      event.preventDefault()
      const number = new FormData(event.currentTarget).get('tournament')
      if (typeof number === 'string' && /^[1-9]\d{0,14}$/.test(number)) {
        router.push('/tournaments/' + number + '/apply')
      }
    }}>
      <Input label="Номер турнира" name="tournament" inputMode="numeric" pattern="[1-9][0-9]{0,14}"
        required hint="Номер или ссылку на подачу заявки можно получить у организатора." />
      <Button type="submit" variant="secondary">Перейти к заявке</Button>
    </form>
  )
}
