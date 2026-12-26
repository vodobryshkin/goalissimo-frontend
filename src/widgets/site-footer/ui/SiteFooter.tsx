import { Container } from '@/shared/ui'
import styles from './SiteFooter.module.scss'

export function SiteFooter() {
  return (
    <footer>
      <Container>
        <div className={styles.columns}>
          <section>
            <h2>Документы</h2>
            <p>Регламенты пока не опубликованы</p>
          </section>
          <section>
            <h2>Контакты</h2>
            <p>Контакты пока не указаны</p>
          </section>
          <section>
            <h2>Социальные сети</h2>
            <p>Ссылок пока нет</p>
          </section>
        </div>
      </Container>
    </footer>
  )
}
