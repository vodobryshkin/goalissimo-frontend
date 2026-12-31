'use client'

import { useId, useState } from 'react'
import { Button } from '@/shared/ui'
import styles from './TournamentsView.module.scss'

export function TournamentDescription({ description }: { description: string }) {
  const [expanded, setExpanded] = useState(false)
  const id = useId()

  return (
    <>
      <Button className={styles.more} aria-expanded={expanded} aria-controls={id}
        onClick={() => setExpanded(!expanded)}>
        {expanded ? 'Свернуть' : 'Подробнее'}
      </Button>
      <p className={styles.description} id={id} hidden={!expanded}>{description}</p>
    </>
  )
}
