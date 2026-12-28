import { unstable_rethrow } from 'next/navigation'

// Сбой между браузером и Next.js происходит до получения ошибки от API.
export async function actionResult<T>(request: Promise<T>) {
  try {
    return await request
  } catch (error) {
    unstable_rethrow(error)
    return 'Не удалось получить ответ. Проверьте соединение и повторите попытку.'
  }
}
