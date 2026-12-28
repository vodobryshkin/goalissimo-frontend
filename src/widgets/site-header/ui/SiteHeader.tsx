import { session } from '@/entities/session/server'
import Link from 'next/link'
import { Container } from '@/shared/ui'
import { Navigation } from './Navigation'
import styles from './SiteHeader.module.scss'

const siteName = 'Goalissimo'

export async function SiteHeader() {
  return (
    <header className={styles.header}>
      <Container>
        <div className={styles.row}>
          <Link className={styles.logo} href="/" data-label={siteName} aria-label={`${siteName}, на главную`}>
            <span>{siteName}</span>
          </Link>
          <Navigation signedIn={!!await session()} />
        </div>
      </Container>
    </header>
  )
}
