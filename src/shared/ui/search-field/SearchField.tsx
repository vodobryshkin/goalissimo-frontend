import type { ComponentPropsWithoutRef } from 'react'
import field from '../field/Field.module.scss'
import styles from './SearchField.module.scss'

type SearchFieldProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'aria-label'> & {
  label: string
}

export function SearchField({ label, className, ...props }: SearchFieldProps) {
  return (
    <div className={styles.field}>
      <span className={styles.icon} aria-hidden="true" />
      <input {...props} type="search" aria-label={label}
        className={[field.control, className].filter(Boolean).join(' ')} />
    </div>
  )
}
