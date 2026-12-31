import type { TournamentMatchResult } from '@/entities/match/server'
import type { Team } from '@/entities/tournament'

function row(team: Team) {
  return { ...team, played: 0, wins: 0, draws: 0, losses: 0, scored: 0, conceded: 0, points: 0 }
}

function record(stats: ReturnType<typeof row>, scored: number, conceded: number) {
  stats.played++
  stats.scored += scored
  stats.conceded += conceded
  if (scored > conceded) {
    stats.wins++
    stats.points += 3
  } else if (scored === conceded) {
    stats.draws++
    stats.points++
  } else {
    stats.losses++
  }
}

function compareRank(a: ReturnType<typeof row>, b: ReturnType<typeof row>) {
  return b.points - a.points || (b.scored - b.conceded) - (a.scored - a.conceded) || b.scored - a.scored
}

export function leagueStandings(teams: Team[], results: TournamentMatchResult[]) {
  const rows = new Map(teams.map(team => [team.id, row(team)]))
  for (const match of results) {
    const first = rows.get(match.firstTeamId) ?? row({ id: match.firstTeamId, title: match.firstTeam })
    const second = rows.get(match.secondTeamId) ?? row({ id: match.secondTeamId, title: match.secondTeam })
    record(first, match.firstTeamScore, match.secondTeamScore)
    record(second, match.secondTeamScore, match.firstTeamScore)
    rows.set(first.id, first)
    rows.set(second.id, second)
  }

  const sorted = [...rows.values()].sort((a, b) => compareRank(a, b) || a.title.localeCompare(b.title, 'ru') || a.id - b.id)
  let place = 1
  return sorted.map((stats, index) => {
    if (index && compareRank(stats, sorted[index - 1])) place = index + 1
    return { ...stats, place }
  })
}
