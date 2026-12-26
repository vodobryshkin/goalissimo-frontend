'use client'

import { ErrorState } from '@/shared/ui'

export default function PageError({ reset }: { reset: () => void }) {
  return <ErrorState message="Не удалось загрузить страницу." onRetry={reset} />
}
