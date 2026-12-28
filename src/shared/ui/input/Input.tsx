import type { ComponentPropsWithoutRef } from 'react'
import { Field, type FieldOptions } from '../field/Field'
import styles from '../field/Field.module.scss'
import { DateControl } from './DateControl'

type InputProps = ComponentPropsWithoutRef<'input'> & FieldOptions

export function Input({
  label, error, hint, id, 'aria-describedby': describedBy, type, placeholder, className, ...props
}: InputProps) {
  const Control = type === 'date' || type === 'datetime-local' ? DateControl : 'input'

  return (
    <Field label={label} error={error} hint={hint} id={id} describedBy={describedBy}>
      {attributes => (
        <Control {...props} {...attributes} type={type} placeholder={placeholder || ' '}
          className={[`${styles.control} ${styles.floating}`, className].filter(Boolean).join(' ')} />
      )}
    </Field>
  )
}
