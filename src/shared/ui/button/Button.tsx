import type { ComponentPropsWithoutRef } from 'react'
import styles from './Button.module.scss'

type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  variant?: 'primary' | 'secondary'
  loading?: boolean
}

export function Button({
  variant = 'primary', loading = false, type = 'button', disabled, children, className, ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={[styles.button, styles[variant], className].filter(Boolean).join(' ')}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? 'Загрузка…' : children}
    </button>
  )
}
