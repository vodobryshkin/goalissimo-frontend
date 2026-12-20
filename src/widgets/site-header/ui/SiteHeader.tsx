import Link from 'next/link'
import { Container } from '@/shared/ui'
import { Navigation } from './Navigation'
import styles from './SiteHeader.module.scss'

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <Container>
        <div className={styles.row}>
          <Link className={styles.logo} href="/" aria-label="Goalissimo, на главную">
            Goalissimo
          </Link>
          <Navigation />
        </div>
      </Container>
    </header>
  )
}
