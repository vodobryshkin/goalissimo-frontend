'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef, useState } from 'react'
import { Logout } from '@/features/auth'
import styles from './SiteHeader.module.scss'

const sections = [
  { href: '/', label: 'Главная' },
  { href: '/tournaments', label: 'Турниры' },
  { href: '/matches', label: 'Матчи' },
  { href: '/statistics', label: 'Статистика' },
]

export function Navigation({ signedIn }: { signedIn: boolean }) {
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
          {sections.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? 'page' : pathname.startsWith(href + '/') ? 'location' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
        </div>
        <div className={styles.auth}>
          {signedIn ? (
            <>
              <Link href="/account" aria-current={pathname === '/account' ? 'page' : undefined}
                onClick={() => setOpen(false)}>Личный кабинет</Link>
              <Logout />
            </>
          ) : (
            <>
              <Link href="/login" className={styles.login}
                aria-current={pathname === '/login' ? 'page' : undefined}
                onClick={() => setOpen(false)}>Вход</Link>
              <Link href="/register" className={styles.register}
                aria-current={pathname === '/register' ? 'page' : undefined}
                onClick={() => setOpen(false)}>Регистрация</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
