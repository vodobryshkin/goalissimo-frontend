import type { ComponentPropsWithoutRef } from 'react'
import styles from './Button.module.scss'

type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  variant?: 'primary' | 'secondary'
  compact?: boolean
  loading?: boolean
}

export function Button({
  variant = 'primary', compact, loading = false, type = 'button', disabled, children, className, ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={[styles.button, styles[variant], compact && styles.compact, className].filter(Boolean).join(' ')}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? 'Загрузка…' : children}
    </button>
  )
}
