import type { ComponentPropsWithoutRef } from 'react'
import styles from './Field.module.scss'

type FileFieldProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'className'> & {
  label: string
}

export function FileField({ label, ...props }: FileFieldProps) {
  return (
    <label className={`${styles.control} ${styles.file}`}>
      {label}
      <input {...props} type="file" />
    </label>
  )
}
