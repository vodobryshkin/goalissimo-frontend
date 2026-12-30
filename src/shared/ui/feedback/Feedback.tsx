import type { ReactNode } from 'react'
import { Button } from '../button/Button'
import styles from './Feedback.module.scss'

export function Loader() {
  return <p className={styles.message} role="status">Загрузка…</p>
}

export function EmptyState({ message, children }: { message: string; children?: ReactNode }) {
  return <div className={styles.message}><p>{message}</p>{children}</div>
}

export function ErrorState({ message, onRetry, retryHref }: {
  message: string
  onRetry?: () => void
  retryHref?: string
}) {
  return (
    <div className={styles.message}>
      <p role="alert">{message}</p>
      {onRetry && <Button onClick={onRetry}>Повторить</Button>}
      {retryHref && <a href={retryHref}>Повторить</a>}
    </div>
  )
}
