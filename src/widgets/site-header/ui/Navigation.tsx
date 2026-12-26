'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef, useState } from 'react'
import { Button } from '@/shared/ui'
import styles from './SiteHeader.module.scss'

export function Navigation() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  return (
    <nav
      aria-label="Основная навигация"
      className={styles.nav}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={event => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
    >
      <button
        type="button"
        className={styles.toggle}
        ref={toggle}
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen(!open)}
      >
        {open ? 'Закрыть' : 'Меню'}
      </button>
      <div id="site-menu" className={styles.menu} data-open={open}>
        <div className={styles.links}>
          <Link
            href="/"
            aria-current={pathname === '/' ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
            Главная
          </Link>
          {['Турниры', 'Матчи', 'Статистика'].map(label => (
            <span key={label} aria-disabled="true" title="Раздел пока недоступен">{label}</span>
          ))}
        </div>
        <div className={styles.auth}>
          <span aria-disabled="true" title="Вход пока недоступен">Вход</span>
          <Button variant="secondary" disabled>Регистрация</Button>
        </div>
      </div>
    </nav>
  )
}
