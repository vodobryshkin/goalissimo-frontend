import { Button } from '../button/Button'
import styles from './Feedback.module.scss'

export function Loader() {
  return <p className={styles.message} role="status">Загрузка…</p>
}

export function EmptyState({ message }: { message: string }) {
  return <p className={styles.message}>{message}</p>
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className={styles.message}>
      <p role="alert">{message}</p>
      <Button onClick={onRetry}>Повторить</Button>
    </div>
  )
}
