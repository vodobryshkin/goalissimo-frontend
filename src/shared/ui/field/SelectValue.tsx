'use client'

import { createElement, useSyncExternalStore } from 'react'
import styles from './Field.module.scss'

const subscribe = () => () => {}
const serverSnapshot = () => false
const supportsPicker = () => 'HTMLSelectedContentElement' in window
  && CSS.supports('appearance: base-select')
  && CSS.supports('selector(select::picker(select))')

export function SelectValue() {
  const supported = useSyncExternalStore(subscribe, supportsPicker, serverSnapshot)
  if (!supported) return null

  return (
    <button className={styles.selectValue} type="button">
      {createElement('selectedcontent')}
    </button>
  )
}
