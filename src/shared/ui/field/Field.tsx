import { useId, type ReactNode } from 'react'
import styles from './Field.module.scss'

export type FieldOptions = {
  label: string
  error?: string
  hint?: string
}

type ControlAttributes = {
  id: string
  'aria-describedby'?: string
  'aria-invalid'?: true
}

type FieldProps = FieldOptions & {
  id?: string
  describedBy?: string
  className?: string
  children: (attributes: ControlAttributes) => ReactNode
}

export function Field({ label, error, hint, id, describedBy, className, children }: FieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const message = error || hint
  const description = [describedBy, message && fieldId + '-message'].filter(Boolean).join(' ')

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <div className={styles.frame}>
        <label className={styles.label} htmlFor={fieldId}>{label}</label>
        {children({
          id: fieldId,
          'aria-describedby': description || undefined,
          ...(error && { 'aria-invalid': true }),
        })}
      </div>
      {message && (
        <span className={styles.message} id={fieldId + '-message'} role={error ? 'alert' : undefined}>
          {message}
        </span>
      )}
    </div>
  )
}
