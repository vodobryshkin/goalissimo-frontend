import Link from 'next/link'
import styles from './layout.module.scss'

export default function NotFound() {
  return (
    <div className={styles.notFound}>
      <h1>Страница не найдена</h1>
      <Link href="/">Вернуться на главную</Link>
    </div>
  )
}
