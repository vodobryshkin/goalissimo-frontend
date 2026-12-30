'use client'

import { useRef, useState, type ReactNode } from 'react'
import { Button } from '../button/Button'
import { ActionForm } from './ActionForm'
import styles from './Forms.module.scss'

export function Editor({ title, label, submit, children }: {
  title: string; label: string; submit: (data: FormData) => Promise<string>; children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => {
    setOpen(false)
    dialog.current?.close()
  }
  return (
    <>
      <Button variant="secondary" onClick={() => {
        setOpen(true)
        dialog.current?.showModal()
      }}>{title}</Button>
      <dialog className={styles.dialog} aria-label={title} ref={dialog}
        onCancel={event => {
          event.preventDefault()
          if (!event.currentTarget.querySelector('[aria-busy=true]')) close()
        }}>
        {open && <>
          <h2>{title}</h2>
          <ActionForm submit={submit} label={label} onSaved={close} cancel={close}>{children}</ActionForm>
        </>}
      </dialog>
    </>
  )
}
