import Form from 'next/form'
import { Button } from '../button/Button'
import { SearchField } from '../search-field/SearchField'
import styles from './Catalog.module.scss'

type SearchFormProps = {
  action: string
  name: string
  label: string
  placeholder: string
  query: string
  preserve?: Record<string, string>
  disabled?: boolean
}

export function SearchForm({ action, name, label, placeholder, query, preserve, disabled }: SearchFormProps) {
  if (disabled) return <SearchField label={label} placeholder={placeholder} disabled />

  return (
    <Form action={action} aria-label={label} className={styles.search}>
      {Object.entries(preserve ?? {}).map(([key, value]) => value && (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <SearchField key={query} name={name} defaultValue={query} label={label} placeholder={placeholder} />
      <Button type="submit" variant="secondary" compact>Найти</Button>
    </Form>
  )
}
