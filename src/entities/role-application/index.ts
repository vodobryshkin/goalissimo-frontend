export const requestedRoles = ['PLAYER', 'COACH', 'REFEREE'] as const
export type RequestedRole = typeof requestedRoles[number]

export const statusLabels = {
  PENDING: 'На рассмотрении',
  APPROVED: 'Одобрена',
  REJECTED: 'Отклонена',
}

export type Application = {
  id: number
  applicantId: number
  role: RequestedRole
  status: keyof typeof statusLabels
  details: string[]
}
