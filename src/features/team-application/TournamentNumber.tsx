'use client'

import { useRouter } from 'next/navigation'
import { Button, Input } from '@/shared/ui'
import styles from './Application.module.scss'

export function TournamentNumber({ team }: { team?: number }) {
  const router = useRouter()
  return (
    <form className={styles.form} onSubmit={event => {
      event.preventDefault()
      const number = new FormData(event.currentTarget).get('tournament')
      if (typeof number === 'string' && /^[1-9]\d{0,14}$/.test(number)) {
        router.push('/tournaments/' + number + (team ? '/teams/' + team + '/roster' : '/apply'))
      }
    }}>
      <Input label="Номер турнира" name="tournament" inputMode="numeric" pattern="[1-9][0-9]{0,14}"
        required hint="Номер турнира можно получить у организатора." />
      <Button type="submit" variant="secondary">{team ? 'Открыть состав' : 'Перейти к заявке'}</Button>
    </form>
  )
}
