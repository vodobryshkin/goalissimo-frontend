import type { ComponentPropsWithoutRef } from 'react'
import { Field, type FieldOptions } from './Field'
import { SelectValue } from './SelectValue'
import styles from './Field.module.scss'

type SelectProps = Omit<ComponentPropsWithoutRef<'select'>, 'multiple' | 'size'> & FieldOptions

export function Select({
  label, error, hint, id, className, 'aria-describedby': describedBy, children, ...props
}: SelectProps) {
  return (
    <Field label={label} error={error} hint={hint} id={id} describedBy={describedBy} className={className}>
      {attributes => (
        <select {...props} {...attributes} className={`${styles.control} ${styles.floating} ${styles.select}`}>
          <SelectValue />
          {children}
        </select>
      )}
    </Field>
  )
}
