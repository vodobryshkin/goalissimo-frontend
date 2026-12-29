'use client'

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react'

export function DateControl({ defaultValue, value, onChange, ...props }: ComponentPropsWithoutRef<'input'>) {
  const control = useRef<HTMLInputElement>(null)
  const [uncontrolledEmpty, setUncontrolledEmpty] = useState(!defaultValue)

  useEffect(() => {
    const input = control.current
    const form = input?.form
    if (!input || !form) return
    let frame = 0
    const syncAfterReset = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setUncontrolledEmpty(!input.value))
    }
    form.addEventListener('reset', syncAfterReset)
    return () => {
      form.removeEventListener('reset', syncAfterReset)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <input {...props} ref={control} defaultValue={defaultValue} value={value}
      data-empty={value === undefined ? uncontrolledEmpty : !value}
      onChange={event => {
        setUncontrolledEmpty(!event.currentTarget.value)
        onChange?.(event)
      }} />
  )
}
