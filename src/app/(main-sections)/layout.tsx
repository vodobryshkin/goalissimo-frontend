import type { ReactNode } from 'react'
import styles from '../layout.module.scss'

export default function MainSectionsLayout({ children }: { children: ReactNode }) {
  return <div className={styles.sectionContent}>{children}</div>
}
