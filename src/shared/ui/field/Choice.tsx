import type { ComponentPropsWithoutRef } from 'react'
import styles from './Choice.module.scss'

type ChoiceProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'className'> & {
  label: string
  type: 'radio' | 'checkbox'
}

export function Choice({ label, type, ...props }: ChoiceProps) {
  return (
    <label className={`${styles.choice} ${styles[type]}`}>
      <input {...props} type={type} />
      {label}
    </label>
  )
}
