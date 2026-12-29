import type { ChangeEventHandler } from 'react'
import { Input } from '@/shared/ui'
import type { Profile } from './model'
import styles from './Profile.module.scss'

type ProfileFieldsProps = {
  role: Profile
  floatingLabels?: {
    dateEmpty: boolean
    onDateChange: ChangeEventHandler<HTMLInputElement>
  }
}

export function ProfileFields({ role, floatingLabels }: ProfileFieldsProps) {
  const placeholder = floatingLabels ? ' ' : undefined
  const dateProps = floatingLabels && {
    'data-empty': floatingLabels.dateEmpty,
    onChange: floatingLabels.onDateChange,
  }

  if (role === 'PLAYER') return (
    <>
      <Input name="heightMeters" label="Рост, м" type="number" step="any" min="0.01" placeholder={placeholder} />
      <Input name="weightKilograms" label="Вес, кг" type="number" step="any" min="0.01" placeholder={placeholder} />
      <label className={styles.select}>
        <span>Ведущая сторона</span>
        <select name="handedness">
          <option value="">Не указано</option>
          <option value="LEFT">Левая</option>
          <option value="RIGHT">Правая</option>
          <option value="BOTH">Обе</option>
        </select>
      </label>
    </>
  )
  if (role === 'ORGANIZER') return (
    <>
      <Input name="contactEmail" type="email" label="Контактная почта" maxLength={255} placeholder={placeholder} />
      <Input name="contactPhone" type="tel" label="Контактный телефон" maxLength={255} placeholder={placeholder} />
    </>
  )
  return (
    <>
      <Input name="qualificationLevel" label="Квалификация" maxLength={255} placeholder={placeholder} required />
      {role === 'COACH' ? (
        <>
          <Input name="teamId" label="ID команды" type="number" min="1" required
            placeholder={placeholder} hint="Уточните номер у организатора." />
          <Input name="coachesSince" label="Тренер с" type="date" {...dateProps} />
        </>
      ) : (
        <Input name="refereeSince" label="Судья с" type="date" {...dateProps} />
      )}
    </>
  )
}

export function IdentityFields() {
  return (
    <>
      <Input name="fullName" label="Имя и фамилия" autoComplete="name"
        placeholder="Введите имя и фамилию" required maxLength={255} />
      <Input name="email" label="Электронная почта" type="email" placeholder="name@example.com"
        autoComplete="email" maxLength={255} required />
      <label className={styles.select}>
        <span>Пол</span>
        <select name="gender" required>
          <option value="">Выберите пол</option>
          <option value="MALE">Мужской</option>
          <option value="FEMALE">Женский</option>
        </select>
      </label>
    </>
  )
}
