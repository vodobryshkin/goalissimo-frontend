import { Input, Select } from '@/shared/ui'
import type { Profile } from './model'

export function ProfileFields({ role }: { role: Profile }) {
  if (role === 'PLAYER') return (
    <>
      <Input name="heightMeters" label="Рост, м" type="number" step="any" min="0.01" />
      <Input name="weightKilograms" label="Вес, кг" type="number" step="any" min="0.01" />
      <Select name="handedness" label="Ведущая сторона">
        <option value="">Не указано</option>
        <option value="LEFT">Левая</option>
        <option value="RIGHT">Правая</option>
        <option value="BOTH">Обе</option>
      </Select>
    </>
  )
  if (role === 'ORGANIZER') return (
    <>
      <Input name="contactEmail" type="email" label="Контактная почта" maxLength={255} />
      <Input name="contactPhone" type="tel" label="Контактный телефон" maxLength={255} />
    </>
  )
  return (
    <>
      <Input name="qualificationLevel" label="Квалификация" maxLength={255} required />
      {role === 'COACH' ? (
        <>
          <Input name="teamId" label="ID команды" type="number" min="1" required
            hint="Уточните номер у организатора." />
          <Input name="coachesSince" label="Тренер с" type="date" />
        </>
      ) : (
        <Input name="refereeSince" label="Судья с" type="date" />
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
      <Select name="gender" label="Пол" required>
        <option value="">Выберите пол</option>
        <option value="MALE">Мужской</option>
        <option value="FEMALE">Женский</option>
      </Select>
    </>
  )
}
