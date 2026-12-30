'use client'

import { useState, useTransition } from 'react'
import { Button, FileField } from '@/shared/ui'
import { changeImage } from './action'
import { actionResult } from '@/shared/api/action'
import styles from './ChangeImage.module.scss'

export function ChangeImage({ teamId }: { teamId?: number }) {
  const logo = teamId !== undefined
  const [pending, start] = useTransition()
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [filename, setFilename] = useState('')
  const [selected, setSelected] = useState(false)

  return (
    <form method="post" encType="multipart/form-data" className={styles.form} onSubmit={event => {
      event.preventDefault()
      if (!selected || pending) return
      const form = event.currentTarget
      const data = new FormData(form)
      start(async () => {
        const message = await actionResult(changeImage(teamId, data))
        setError(message)
        if (!message) {
          form.reset()
          setFilename('')
          setSelected(false)
          setSaved(true)
        }
      })
    }}>
      <p>{logo ? 'Логотип' : 'Аватар'} · PNG или JPEG до 1 МБ</p>
      <FileField label="Выбрать файл" name="file" accept="image/png,image/jpeg" disabled={pending}
        onChange={event => {
          const file = event.target.files?.[0]
          const valid = file && file.size > 0 && file.size <= 1048576
            && ['image/jpeg', 'image/png'].includes(file.type)
          setFilename(file?.name ?? '')
          setSelected(!!valid)
          setError(file && !valid ? 'Выберите PNG или JPEG до 1 МБ.' : '')
          setSaved(false)
        }} />
      {filename && <span>{filename}</span>}
      {selected && <Button variant="secondary" type="submit" loading={pending}>Сохранить {logo ? 'логотип' : 'аватар'}</Button>}
      {error && <p role="alert">{error}</p>}
      {saved && <p role="status">{logo ? 'Логотип' : 'Аватар'} сохранён.</p>}
    </form>
  )
}
