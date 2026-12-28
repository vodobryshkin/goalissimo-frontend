'use client'

import { useState } from 'react'
import { Input } from '@/shared/ui'
import { ActionForm } from './ActionForm'
import { createTournament } from './teams'
import styles from './Forms.module.scss'

export function NewTournament() {
  const [format, setFormat] = useState('CUP_WITH_GROUP_STAGE')
  return (
    <ActionForm submit={createTournament} label="Создать турнир">
      <div className={styles.wide}>
        <Input name="title" label="Название турнира" required maxLength={255} />
      </div>
      <label>Формат
        <select name="format" value={format} onChange={event => setFormat(event.target.value)}>
          <option value="CUP_WITH_GROUP_STAGE">Кубок с групповым этапом</option>
          <option value="CUP">Кубок</option>
          <option value="CHAMPIONSHIP">Чемпионат</option>
        </select>
      </label>
      <Input name="playersPerTeam" label="Игроков в команде" type="number" min="1" required />
      <Input name="plannedTeamCount" label="Количество команд" type="number" min="1" required />
      {format === 'CUP_WITH_GROUP_STAGE' &&
        <Input name="groupCount" label="Количество групп" type="number" min="1" required />}
      <Input name="startDate" label="Дата начала" type="date" hint="Необязательно" />
      <label className={styles.wide}>Описание
        <textarea name="description" rows={3} placeholder="Необязательно" />
      </label>
    </ActionForm>
  )
}
