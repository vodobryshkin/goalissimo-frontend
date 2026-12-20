export type ScheduledMatch = {
  firstTeam: string
  secondTeam: string
  competition: string
  dateTime: string
  dateLabel: string
  venue: string
}

export type MatchResult = {
  id: string
  firstTeam: string
  secondTeam: string
  firstTeamScore: number
  secondTeamScore: number
}
