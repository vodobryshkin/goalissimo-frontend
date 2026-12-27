import type { ComponentPropsWithoutRef } from 'react'
import styles from './SearchField.module.scss'

type SearchFieldProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'aria-label'> & {
  label: string
}

export function SearchField({ label, ...props }: SearchFieldProps) {
  return (
    <div className={styles.field}>
      <span className={styles.icon} aria-hidden="true" />
      <input {...props} type="search" aria-label={label} />
    </div>
  )
}
