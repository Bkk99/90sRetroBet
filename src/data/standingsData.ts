export interface StandingsRow {
  rank: number;
  position?: number;
  team: string;
  team_name?: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number | string;
  points: number;
}

export const PREMIER_LEAGUE_STANDINGS: StandingsRow[] = [
  { rank: 1, position: 1, team: "Liverpool", team_name: "Liverpool", played: 28, wins: 21, draws: 4, losses: 3, goalsFor: 68, goalsAgainst: 24, goalDifference: "+44", points: 67 },
  { rank: 2, position: 2, team: "Arsenal", team_name: "Arsenal", played: 28, wins: 19, draws: 6, losses: 3, goalsFor: 62, goalsAgainst: 22, goalDifference: "+40", points: 63 },
  { rank: 3, position: 3, team: "Manchester City", team_name: "Manchester City", played: 28, wins: 18, draws: 6, losses: 4, goalsFor: 64, goalsAgainst: 29, goalDifference: "+35", points: 60 },
  { rank: 4, position: 4, team: "Chelsea", team_name: "Chelsea", played: 28, wins: 15, draws: 7, losses: 6, goalsFor: 54, goalsAgainst: 34, goalDifference: "+20", points: 52 },
  { rank: 5, position: 5, team: "Newcastle United", team_name: "Newcastle United", played: 28, wins: 14, draws: 6, losses: 8, goalsFor: 48, goalsAgainst: 35, goalDifference: "+13", points: 48 },
  { rank: 6, position: 6, team: "Aston Villa", team_name: "Aston Villa", played: 28, wins: 13, draws: 6, losses: 9, goalsFor: 45, goalsAgainst: 41, goalDifference: "+4", points: 45 },
  { rank: 7, position: 7, team: "Tottenham Hotspur", team_name: "Tottenham Hotspur", played: 28, wins: 13, draws: 4, losses: 11, goalsFor: 56, goalsAgainst: 42, goalDifference: "+14", points: 43 },
  { rank: 8, position: 8, team: "Brighton", team_name: "Brighton", played: 28, wins: 11, draws: 9, losses: 8, goalsFor: 44, goalsAgainst: 40, goalDifference: "+4", points: 42 },
  { rank: 9, position: 9, team: "Fulham", team_name: "Fulham", played: 28, wins: 11, draws: 7, losses: 10, goalsFor: 41, goalsAgainst: 39, goalDifference: "+2", points: 40 },
  { rank: 10, position: 10, team: "Manchester United", team_name: "Manchester United", played: 28, wins: 11, draws: 6, losses: 11, goalsFor: 38, goalsAgainst: 39, goalDifference: "-1", points: 39 },
  { rank: 11, position: 11, team: "Brentford", team_name: "Brentford", played: 28, wins: 10, draws: 5, losses: 13, goalsFor: 46, goalsAgainst: 46, goalDifference: "0", points: 35 },
  { rank: 12, position: 12, team: "Bournemouth", team_name: "Bournemouth", played: 28, wins: 9, draws: 7, losses: 12, goalsFor: 39, goalsAgainst: 42, goalDifference: "-3", points: 34 },
  { rank: 13, position: 13, team: "West Ham United", team_name: "West Ham United", played: 28, wins: 8, draws: 8, losses: 12, goalsFor: 34, goalsAgainst: 48, goalDifference: "-14", points: 32 },
  { rank: 14, position: 14, team: "Nottingham Forest", team_name: "Nottingham Forest", played: 28, wins: 8, draws: 7, losses: 13, goalsFor: 32, goalsAgainst: 45, goalDifference: "-13", points: 31 },
  { rank: 15, position: 15, team: "Everton", team_name: "Everton", played: 28, wins: 7, draws: 9, losses: 12, goalsFor: 29, goalsAgainst: 38, goalDifference: "-9", points: 30 },
  { rank: 16, position: 16, team: "Crystal Palace", team_name: "Crystal Palace", played: 28, wins: 7, draws: 8, losses: 13, goalsFor: 31, goalsAgainst: 43, goalDifference: "-12", points: 29 },
  { rank: 17, position: 17, team: "Wolverhampton Wanderers", team_name: "Wolverhampton Wanderers", played: 28, wins: 6, draws: 7, losses: 15, goalsFor: 36, goalsAgainst: 53, goalDifference: "-17", points: 25 },
  { rank: 18, position: 18, team: "Leicester City", team_name: "Leicester City", played: 28, wins: 5, draws: 6, losses: 17, goalsFor: 30, goalsAgainst: 56, goalDifference: "-26", points: 21 },
  { rank: 19, position: 19, team: "Ipswich Town", team_name: "Ipswich Town", played: 28, wins: 3, draws: 8, losses: 17, goalsFor: 25, goalsAgainst: 57, goalDifference: "-32", points: 17 },
  { rank: 20, position: 20, team: "Southampton", team_name: "Southampton", played: 28, wins: 2, draws: 4, losses: 22, goalsFor: 19, goalsAgainst: 66, goalDifference: "-47", points: 10 }
];

export const LA_LIGA_STANDINGS: StandingsRow[] = [
  { rank: 1, position: 1, team: "Barcelona", team_name: "Barcelona", played: 27, wins: 20, draws: 3, losses: 4, goalsFor: 72, goalsAgainst: 28, goalDifference: "+44", points: 63 },
  { rank: 2, position: 2, team: "Real Madrid", team_name: "Real Madrid", played: 27, wins: 18, draws: 6, losses: 3, goalsFor: 58, goalsAgainst: 23, goalDifference: "+35", points: 60 },
  { rank: 3, position: 3, team: "Atletico Madrid", team_name: "Atletico Madrid", played: 27, wins: 17, draws: 6, losses: 4, goalsFor: 49, goalsAgainst: 19, goalDifference: "+30", points: 57 },
  { rank: 4, position: 4, team: "Athletic Club", team_name: "Athletic Club", played: 27, wins: 14, draws: 7, losses: 6, goalsFor: 44, goalsAgainst: 26, goalDifference: "+18", points: 49 },
  { rank: 5, position: 5, team: "Villarreal", team_name: "Villarreal", played: 27, wins: 13, draws: 6, losses: 8, goalsFor: 48, goalsAgainst: 39, goalDifference: "+9", points: 45 },
  { rank: 6, position: 6, team: "Real Sociedad", team_name: "Real Sociedad", played: 27, wins: 12, draws: 5, losses: 10, goalsFor: 35, goalsAgainst: 30, goalDifference: "+5", points: 41 },
  { rank: 7, position: 7, team: "Real Betis", team_name: "Real Betis", played: 27, wins: 11, draws: 7, losses: 9, goalsFor: 33, goalsAgainst: 31, goalDifference: "+2", points: 40 },
  { rank: 8, position: 8, team: "Mallorca", team_name: "Mallorca", played: 27, wins: 11, draws: 6, losses: 10, goalsFor: 28, goalsAgainst: 30, goalDifference: "-2", points: 39 },
  { rank: 9, position: 9, team: "Girona", team_name: "Girona", played: 27, wins: 10, draws: 6, losses: 11, goalsFor: 36, goalsAgainst: 37, goalDifference: "-1", points: 36 },
  { rank: 10, position: 10, team: "Celta Vigo", team_name: "Celta Vigo", played: 27, wins: 9, draws: 6, losses: 12, goalsFor: 37, goalsAgainst: 40, goalDifference: "-3", points: 33 }
];

export const SERIE_A_STANDINGS: StandingsRow[] = [
  { rank: 1, position: 1, team: "Inter", team_name: "Inter", played: 27, wins: 18, draws: 5, losses: 4, goalsFor: 59, goalsAgainst: 24, goalDifference: "+35", points: 59 },
  { rank: 2, position: 2, team: "Napoli", team_name: "Napoli", played: 27, wins: 17, draws: 6, losses: 4, goalsFor: 45, goalsAgainst: 21, goalDifference: "+24", points: 57 },
  { rank: 3, position: 3, team: "Atalanta", team_name: "Atalanta", played: 27, wins: 17, draws: 5, losses: 5, goalsFor: 61, goalsAgainst: 28, goalDifference: "+33", points: 56 },
  { rank: 4, position: 4, team: "Juventus", team_name: "Juventus", played: 27, wins: 13, draws: 13, losses: 1, goalsFor: 43, goalsAgainst: 21, goalDifference: "+22", points: 52 },
  { rank: 5, position: 5, team: "Lazio", team_name: "Lazio", played: 27, wins: 15, draws: 3, losses: 9, goalsFor: 47, goalsAgainst: 35, goalDifference: "+12", points: 48 },
  { rank: 6, position: 6, team: "Milan", team_name: "Milan", played: 27, wins: 12, draws: 6, losses: 9, goalsFor: 42, goalsAgainst: 32, goalDifference: "+10", points: 42 },
  { rank: 7, position: 7, team: "Fiorentina", team_name: "Fiorentina", played: 27, wins: 11, draws: 8, losses: 8, goalsFor: 39, goalsAgainst: 31, goalDifference: "+8", points: 41 },
  { rank: 8, position: 8, team: "Bologna", team_name: "Bologna", played: 27, wins: 10, draws: 11, losses: 6, goalsFor: 37, goalsAgainst: 33, goalDifference: "+4", points: 41 },
  { rank: 9, position: 9, team: "Roma", team_name: "Roma", played: 27, wins: 10, draws: 7, losses: 10, goalsFor: 36, goalsAgainst: 35, goalDifference: "+1", points: 37 },
  { rank: 10, position: 10, team: "Torino", team_name: "Torino", played: 27, wins: 8, draws: 8, losses: 11, goalsFor: 29, goalsAgainst: 34, goalDifference: "-5", points: 32 }
];

export const BUNDESLIGA_STANDINGS: StandingsRow[] = [
  { rank: 1, position: 1, team: "Bayern Munich", team_name: "Bayern Munich", played: 24, wins: 18, draws: 4, losses: 2, goalsFor: 69, goalsAgainst: 21, goalDifference: "+48", points: 58 },
  { rank: 2, position: 2, team: "Bayer Leverkusen", team_name: "Bayer Leverkusen", played: 24, wins: 15, draws: 7, losses: 2, goalsFor: 54, goalsAgainst: 26, goalDifference: "+28", points: 52 },
  { rank: 3, position: 3, team: "Eintracht Frankfurt", team_name: "Eintracht Frankfurt", played: 24, wins: 12, draws: 6, losses: 6, goalsFor: 47, goalsAgainst: 33, goalDifference: "+14", points: 42 },
  { rank: 4, position: 4, team: "RB Leipzig", team_name: "RB Leipzig", played: 24, wins: 12, draws: 5, losses: 7, goalsFor: 41, goalsAgainst: 31, goalDifference: "+10", points: 41 },
  { rank: 5, position: 5, team: "Borussia Dortmund", team_name: "Borussia Dortmund", played: 24, wins: 11, draws: 5, losses: 8, goalsFor: 45, goalsAgainst: 37, goalDifference: "+8", points: 38 },
  { rank: 6, position: 6, team: "Freiburg", team_name: "Freiburg", played: 24, wins: 10, draws: 6, losses: 8, goalsFor: 33, goalsAgainst: 37, goalDifference: "-4", points: 36 },
  { rank: 7, position: 7, team: "Stuttgart", team_name: "Stuttgart", played: 24, wins: 10, draws: 5, losses: 9, goalsFor: 42, goalsAgainst: 38, goalDifference: "+4", points: 35 },
  { rank: 8, position: 8, team: "Mainz 05", team_name: "Mainz 05", played: 24, wins: 9, draws: 7, losses: 8, goalsFor: 35, goalsAgainst: 32, goalDifference: "+3", points: 34 }
];

export const LIGUE_1_STANDINGS: StandingsRow[] = [
  { rank: 1, position: 1, team: "Paris Saint-Germain", team_name: "Paris Saint-Germain", played: 24, wins: 18, draws: 5, losses: 1, goalsFor: 62, goalsAgainst: 21, goalDifference: "+41", points: 59 },
  { rank: 2, position: 2, team: "Marseille", team_name: "Marseille", played: 24, wins: 14, draws: 4, losses: 6, goalsFor: 49, goalsAgainst: 29, goalDifference: "+20", points: 46 },
  { rank: 3, position: 3, team: "Monaco", team_name: "Monaco", played: 24, wins: 13, draws: 5, losses: 6, goalsFor: 43, goalsAgainst: 27, goalDifference: "+16", points: 44 },
  { rank: 4, position: 4, team: "Lille", team_name: "Lille", played: 24, wins: 11, draws: 8, losses: 5, goalsFor: 38, goalsAgainst: 24, goalDifference: "+14", points: 41 },
  { rank: 5, position: 5, team: "Lyon", team_name: "Lyon", played: 24, wins: 11, draws: 6, losses: 7, goalsFor: 41, goalsAgainst: 31, goalDifference: "+10", points: 39 },
  { rank: 6, position: 6, team: "Nice", team_name: "Nice", played: 24, wins: 10, draws: 7, losses: 7, goalsFor: 39, goalsAgainst: 30, goalDifference: "+9", points: 37 },
  { rank: 7, position: 7, team: "Lens", team_name: "Lens", played: 24, wins: 9, draws: 8, losses: 7, goalsFor: 28, goalsAgainst: 25, goalDifference: "+3", points: 35 }
];

export const THAI_LEAGUE_STANDINGS: StandingsRow[] = [
  { rank: 1, position: 1, team: "Buriram United", team_name: "Buriram United", played: 22, wins: 17, draws: 4, losses: 1, goalsFor: 58, goalsAgainst: 14, goalDifference: "+44", points: 55 },
  { rank: 2, position: 2, team: "Bangkok United", team_name: "Bangkok United", played: 22, wins: 15, draws: 5, losses: 2, goalsFor: 46, goalsAgainst: 18, goalDifference: "+28", points: 50 },
  { rank: 3, position: 3, team: "Port FC", team_name: "Port FC", played: 22, wins: 12, draws: 6, losses: 4, goalsFor: 42, goalsAgainst: 24, goalDifference: "+18", points: 42 },
  { rank: 4, position: 4, team: "BG Pathum United", team_name: "BG Pathum United", played: 22, wins: 11, draws: 6, losses: 5, goalsFor: 39, goalsAgainst: 25, goalDifference: "+14", points: 39 },
  { rank: 5, position: 5, team: "Muangthong United", team_name: "Muangthong United", played: 22, wins: 9, draws: 7, losses: 6, goalsFor: 35, goalsAgainst: 29, goalDifference: "+6", points: 34 }
];

export function getFallbackStandingsByLeagueId(leagueId: string): StandingsRow[] {
  if (!leagueId) return PREMIER_LEAGUE_STANDINGS;
  const lower = leagueId.toLowerCase();

  if (lower.includes('eng') || lower.includes('premier') || lower.includes('epl') || lower.includes('อังกฤษ')) {
    return PREMIER_LEAGUE_STANDINGS;
  }
  if (lower.includes('esp') || lower.includes('laliga') || lower.includes('la-liga') || lower.includes('สเปน')) {
    return LA_LIGA_STANDINGS;
  }
  if (lower.includes('ita') || lower.includes('serie') || lower.includes('อิตาลี')) {
    return SERIE_A_STANDINGS;
  }
  if (lower.includes('ger') || lower.includes('bundesliga') || lower.includes('เยอรมัน')) {
    return BUNDESLIGA_STANDINGS;
  }
  if (lower.includes('fra') || lower.includes('ligue') || lower.includes('ฝรั่งเศส')) {
    return LIGUE_1_STANDINGS;
  }
  if (lower.includes('tha') || lower.includes('thai') || lower.includes('ไทย')) {
    return THAI_LEAGUE_STANDINGS;
  }

  return PREMIER_LEAGUE_STANDINGS;
}
