import { roleName, type User } from '@/entities/session'
import styles from './Account.module.scss'

export function AccountView({ user }: { user: User }) {
  return (
    <div className={styles.page}>
      <h1>Личный кабинет</h1>
      <section className={styles.profile}>
        <h2>{user.username}</h2>
        <p>{user.roles.map(roleName).join(' · ')}</p>
      </section>
    </div>
  )
}
