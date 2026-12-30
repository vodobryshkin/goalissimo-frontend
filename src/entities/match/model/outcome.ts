export const outcomeNames = {
  FIRST_TEAM_WIN_REGULATION: '1-я команда · основное время',
  SECOND_TEAM_WIN_REGULATION: '2-я команда · основное время',
  FIRST_TEAM_WIN_EXTRA_TIME: '1-я команда · доп. время',
  SECOND_TEAM_WIN_EXTRA_TIME: '2-я команда · доп. время',
  FIRST_TEAM_WIN_PENALTIES: '1-я команда · пенальти',
  SECOND_TEAM_WIN_PENALTIES: '2-я команда · пенальти',
  DRAW_REGULATION: 'Ничья',
}

export function matchesScore(result: string, first: number, second: number) {
  switch (result) {
    case 'FIRST_TEAM_WIN_REGULATION':
    case 'FIRST_TEAM_WIN_EXTRA_TIME':
      return first > second
    case 'SECOND_TEAM_WIN_REGULATION':
    case 'SECOND_TEAM_WIN_EXTRA_TIME':
      return second > first
    case 'FIRST_TEAM_WIN_PENALTIES':
    case 'SECOND_TEAM_WIN_PENALTIES':
    case 'DRAW_REGULATION':
      return first === second
    default:
      return false
  }
}
