import type { ComponentPropsWithoutRef } from 'react'
import { Field, type FieldOptions } from './Field'
import styles from './Field.module.scss'

type TextareaProps = ComponentPropsWithoutRef<'textarea'> & FieldOptions

export function Textarea({
  label, error, hint, id, className, 'aria-describedby': describedBy, placeholder, ...props
}: TextareaProps) {
  return (
    <Field label={label} error={error} hint={hint} id={id} describedBy={describedBy} className={className}>
      {attributes => (
        <textarea {...props} {...attributes} placeholder={placeholder || ' '}
          className={`${styles.control} ${styles.floating} ${styles.textarea}`} />
      )}
    </Field>
  )
}
