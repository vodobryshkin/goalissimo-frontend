import { useId } from 'react'
import type { ComponentPropsWithoutRef } from 'react'
import styles from './Input.module.scss'

type InputProps = ComponentPropsWithoutRef<'input'> & {
  label: string
  error?: string
  hint?: string
}

export function Input({ label, error, hint, id, 'aria-describedby': describedBy, ...props }: InputProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const message = error || hint
  const description = [describedBy, message && fieldId + '-message'].filter(Boolean).join(' ')

  return (
    <div className={styles.field}>
      <label htmlFor={fieldId}>{label}</label>
      <input
        {...props}
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={description || undefined}
      />
      {message && (
        <span id={fieldId + '-message'} role={error ? 'alert' : undefined}>{message}</span>
      )}
    </div>
  )
}
