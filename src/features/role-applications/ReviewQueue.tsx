'use client'

import { useState, useTransition } from 'react'
import { profiles } from '@/entities/profile'
import type { Application } from '@/entities/role-application'
import { Button } from '@/shared/ui'
import { reviewApplication } from './actions'
import { actionResult } from '@/shared/api/action'
import styles from './Roles.module.scss'

export function ReviewQueue({ items, userId }: { items: Application[]; userId: number }) {
  const [decision, setDecision] = useState<{ id: number; approved: boolean }>()
  const [feedback, setFeedback] = useState<{ message: string; error: boolean }>()
  const [pending, start] = useTransition()

  return (
    <>
      {feedback && <p role={feedback.error ? 'alert' : 'status'}>{feedback.message}</p>}
      {!items.length && <p>Нет заявок на рассмотрении.</p>}
      <ul>
        {items.map(item => (
          <li key={item.id}>
            <div>
              <strong>№{item.id} · {profiles[item.role]}</strong>
              <p>Пользователь №{item.applicantId}</p>
              {item.details.length > 0 && <p>{item.details.join(' · ')}</p>}
            </div>
            {item.applicantId === userId ? <span>Ваша заявка</span> : (
              <div className={styles.actions}>
                {decision?.id === item.id ? (
                  <>
                    <span>{decision.approved ? 'Одобрить' : 'Отклонить'} заявку №{item.id}?</span>
                    <Button loading={pending} onClick={() => start(async () => {
                      const error = await actionResult(reviewApplication(item.id, decision.approved))
                      setFeedback({
                        error: !!error,
                        message: error || `Заявка №${item.id} ${decision.approved ? 'одобрена' : 'отклонена'}.`,
                      })
                      setDecision(undefined)
                    })}>Подтвердить</Button>
                    <Button variant="secondary" disabled={pending}
                      onClick={() => setDecision(undefined)}>Отмена</Button>
                  </>
                ) : (
                  <>
                    <Button disabled={pending} onClick={() => {
                      setFeedback(undefined)
                      setDecision({ id: item.id, approved: true })
                    }}>Одобрить</Button>
                    <Button variant="secondary" disabled={pending} onClick={() => {
                      setFeedback(undefined)
                      setDecision({ id: item.id, approved: false })
                    }}>Отклонить</Button>
                  </>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
