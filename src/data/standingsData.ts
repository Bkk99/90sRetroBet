export interface StandingsRow {
  rank: number;
  position?: number;
  team: string;
  team_name?: string;
  logo?: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number | string;
  points: number;
  form?: string[];
}

export const PREMIER_LEAGUE_STANDINGS: StandingsRow[] = [
  { rank: 1, position: 1, team: "Arsenal", team_name: "Arsenal", played: 13, wins: 9, draws: 3, losses: 1, goalsFor: 28, goalsAgainst: 9, goalDifference: "+19", points: 30, form: ["W", "D", "W", "W", "W"] },
  { rank: 2, position: 2, team: "Liverpool", team_name: "Liverpool", played: 13, wins: 9, draws: 2, losses: 2, goalsFor: 27, goalsAgainst: 13, goalDifference: "+14", points: 29, form: ["W", "W", "D", "W", "L"] },
  { rank: 3, position: 3, team: "Manchester City", team_name: "Manchester City", played: 13, wins: 8, draws: 3, losses: 2, goalsFor: 26, goalsAgainst: 14, goalDifference: "+12", points: 27, form: ["W", "D", "W", "L", "W"] },
  { rank: 4, position: 4, team: "Chelsea", team_name: "Chelsea", played: 13, wins: 8, draws: 2, losses: 3, goalsFor: 25, goalsAgainst: 15, goalDifference: "+10", points: 26, form: ["W", "W", "L", "D", "W"] },
  { rank: 5, position: 5, team: "Aston Villa", team_name: "Aston Villa", played: 13, wins: 7, draws: 3, losses: 3, goalsFor: 22, goalsAgainst: 15, goalDifference: "+7", points: 24, form: ["D", "W", "W", "L", "W"] },
  { rank: 6, position: 6, team: "Newcastle United", team_name: "Newcastle United", played: 13, wins: 6, draws: 4, losses: 3, goalsFor: 20, goalsAgainst: 14, goalDifference: "+6", points: 22, form: ["W", "D", "D", "W", "L"] },
  { rank: 7, position: 7, team: "Brighton", team_name: "Brighton", played: 13, wins: 6, draws: 3, losses: 4, goalsFor: 21, goalsAgainst: 17, goalDifference: "+4", points: 21, form: ["L", "W", "D", "W", "W"] },
  { rank: 8, position: 8, team: "Tottenham Hotspur", team_name: "Tottenham Hotspur", played: 13, wins: 6, draws: 2, losses: 5, goalsFor: 24, goalsAgainst: 19, goalDifference: "+5", points: 20, form: ["W", "L", "W", "D", "L"] },
  { rank: 9, position: 9, team: "Manchester United", team_name: "Manchester United", played: 13, wins: 5, draws: 4, losses: 4, goalsFor: 18, goalsAgainst: 16, goalDifference: "+2", points: 19, form: ["D", "W", "D", "W", "L"] },
  { rank: 10, position: 10, team: "Nottingham Forest", team_name: "Nottingham Forest", played: 13, wins: 5, draws: 3, losses: 5, goalsFor: 16, goalsAgainst: 17, goalDifference: "-1", points: 18, form: ["L", "W", "D", "L", "W"] },
  { rank: 11, position: 11, team: "Bournemouth", team_name: "Bournemouth", played: 13, wins: 5, draws: 3, losses: 5, goalsFor: 17, goalsAgainst: 19, goalDifference: "-2", points: 18, form: ["W", "L", "D", "W", "L"] },
  { rank: 12, position: 12, team: "Fulham", team_name: "Fulham", played: 13, wins: 4, draws: 5, losses: 4, goalsFor: 16, goalsAgainst: 16, goalDifference: "0", points: 17, form: ["D", "D", "W", "L", "D"] },
  { rank: 13, position: 13, team: "Brentford", team_name: "Brentford", played: 13, wins: 4, draws: 4, losses: 5, goalsFor: 19, goalsAgainst: 20, goalDifference: "-1", points: 16, form: ["L", "W", "D", "L", "W"] },
  { rank: 14, position: 14, team: "Crystal Palace", team_name: "Crystal Palace", played: 13, wins: 4, draws: 3, losses: 6, goalsFor: 15, goalsAgainst: 18, goalDifference: "-3", points: 15, form: ["D", "L", "W", "L", "D"] },
  { rank: 15, position: 15, team: "Everton", team_name: "Everton", played: 13, wins: 3, draws: 5, losses: 5, goalsFor: 13, goalsAgainst: 17, goalDifference: "-4", points: 14, form: ["D", "D", "L", "W", "L"] },
  { rank: 16, position: 16, team: "West Ham United", team_name: "West Ham United", played: 13, wins: 3, draws: 4, losses: 6, goalsFor: 14, goalsAgainst: 21, goalDifference: "-7", points: 13, form: ["L", "D", "L", "W", "L"] },
  { rank: 17, position: 17, team: "Leeds United", team_name: "Leeds United", played: 13, wins: 3, draws: 3, losses: 7, goalsFor: 14, goalsAgainst: 23, goalDifference: "-9", points: 12, form: ["L", "L", "W", "D", "L"] },
  { rank: 18, position: 18, team: "Wolverhampton Wanderers", team_name: "Wolverhampton Wanderers", played: 13, wins: 2, draws: 4, losses: 7, goalsFor: 12, goalsAgainst: 22, goalDifference: "-10", points: 10, form: ["D", "L", "L", "D", "L"] },
  { rank: 19, position: 19, team: "Burnley", team_name: "Burnley", played: 13, wins: 2, draws: 3, losses: 8, goalsFor: 10, goalsAgainst: 24, goalDifference: "-14", points: 9, form: ["L", "D", "L", "L", "W"] },
  { rank: 20, position: 20, team: "Sunderland", team_name: "Sunderland", played: 13, wins: 1, draws: 4, losses: 8, goalsFor: 9, goalsAgainst: 25, goalDifference: "-16", points: 7, form: ["L", "L", "D", "L", "L"] }
];

export const LA_LIGA_STANDINGS: StandingsRow[] = [
  { rank: 1, position: 1, team: "Barcelona", team_name: "Barcelona", played: 14, wins: 11, draws: 1, losses: 2, goalsFor: 36, goalsAgainst: 14, goalDifference: "+22", points: 34, form: ["W", "W", "W", "D", "W"] },
  { rank: 2, position: 2, team: "Real Madrid", team_name: "Real Madrid", played: 14, wins: 10, draws: 3, losses: 1, goalsFor: 31, goalsAgainst: 12, goalDifference: "+19", points: 33, form: ["W", "D", "W", "W", "D"] },
  { rank: 3, position: 3, team: "Atletico Madrid", team_name: "Atletico Madrid", played: 14, wins: 8, draws: 4, losses: 2, goalsFor: 25, goalsAgainst: 11, goalDifference: "+14", points: 28, form: ["W", "W", "D", "L", "W"] },
  { rank: 4, position: 4, team: "Villarreal", team_name: "Villarreal", played: 14, wins: 8, draws: 3, losses: 3, goalsFor: 26, goalsAgainst: 18, goalDifference: "+8", points: 27, form: ["D", "W", "W", "L", "W"] },
  { rank: 5, position: 5, team: "Athletic Bilbao", team_name: "Athletic Bilbao", played: 14, wins: 7, draws: 4, losses: 3, goalsFor: 21, goalsAgainst: 14, goalDifference: "+7", points: 25, form: ["W", "D", "D", "W", "L"] },
  { rank: 6, position: 6, team: "Real Betis", team_name: "Real Betis", played: 14, wins: 6, draws: 4, losses: 4, goalsFor: 19, goalsAgainst: 16, goalDifference: "+3", points: 22, form: ["L", "W", "D", "W", "D"] },
  { rank: 7, position: 7, team: "Real Sociedad", team_name: "Real Sociedad", played: 14, wins: 6, draws: 3, losses: 5, goalsFor: 17, goalsAgainst: 15, goalDifference: "+2", points: 21, form: ["W", "L", "W", "D", "L"] },
  { rank: 8, position: 8, team: "Osasuna", team_name: "Osasuna", played: 14, wins: 5, draws: 4, losses: 5, goalsFor: 18, goalsAgainst: 20, goalDifference: "-2", points: 19, form: ["D", "L", "W", "D", "L"] },
  { rank: 9, position: 9, team: "Celta Vigo", team_name: "Celta Vigo", played: 14, wins: 5, draws: 3, losses: 6, goalsFor: 19, goalsAgainst: 21, goalDifference: "-2", points: 18, form: ["L", "W", "L", "D", "W"] },
  { rank: 10, position: 10, team: "Sevilla", team_name: "Sevilla", played: 14, wins: 4, draws: 5, losses: 5, goalsFor: 15, goalsAgainst: 18, goalDifference: "-3", points: 17, form: ["D", "D", "L", "W", "L"] }
];

export const SERIE_A_STANDINGS: StandingsRow[] = [
  { rank: 1, position: 1, team: "Inter", team_name: "Inter", played: 13, wins: 9, draws: 3, losses: 1, goalsFor: 29, goalsAgainst: 12, goalDifference: "+17", points: 30, form: ["W", "D", "W", "W", "W"] },
  { rank: 2, position: 2, team: "Napoli", team_name: "Napoli", played: 13, wins: 9, draws: 2, losses: 2, goalsFor: 24, goalsAgainst: 10, goalDifference: "+14", points: 29, form: ["W", "W", "L", "W", "D"] },
  { rank: 3, position: 3, team: "Atalanta", team_name: "Atalanta", played: 13, wins: 8, draws: 3, losses: 2, goalsFor: 28, goalsAgainst: 15, goalDifference: "+13", points: 27, form: ["W", "W", "D", "W", "W"] },
  { rank: 4, position: 4, team: "Juventus", team_name: "Juventus", played: 13, wins: 7, draws: 5, losses: 1, goalsFor: 22, goalsAgainst: 9, goalDifference: "+13", points: 26, form: ["D", "W", "D", "W", "D"] },
  { rank: 5, position: 5, team: "Milan", team_name: "Milan", played: 13, wins: 7, draws: 3, losses: 3, goalsFor: 23, goalsAgainst: 14, goalDifference: "+9", points: 24, form: ["W", "L", "W", "D", "W"] },
  { rank: 6, position: 6, team: "Lazio", team_name: "Lazio", played: 13, wins: 7, draws: 2, losses: 4, goalsFor: 23, goalsAgainst: 17, goalDifference: "+6", points: 23, form: ["L", "W", "W", "L", "W"] },
  { rank: 7, position: 7, team: "Roma", team_name: "Roma", played: 13, wins: 6, draws: 3, losses: 4, goalsFor: 18, goalsAgainst: 14, goalDifference: "+4", points: 21, form: ["W", "D", "L", "W", "D"] },
  { rank: 8, position: 8, team: "Fiorentina", team_name: "Fiorentina", played: 13, wins: 5, draws: 5, losses: 3, goalsFor: 19, goalsAgainst: 15, goalDifference: "+4", points: 20, form: ["D", "W", "D", "L", "W"] },
  { rank: 9, position: 9, team: "Bologna", team_name: "Bologna", played: 13, wins: 5, draws: 4, losses: 4, goalsFor: 17, goalsAgainst: 16, goalDifference: "+1", points: 19, form: ["D", "L", "W", "D", "W"] },
  { rank: 10, position: 10, team: "Como", team_name: "Como", played: 13, wins: 4, draws: 4, losses: 5, goalsFor: 16, goalsAgainst: 19, goalDifference: "-3", points: 16, form: ["L", "W", "D", "L", "D"] }
];

export const BUNDESLIGA_STANDINGS: StandingsRow[] = [
  { rank: 1, position: 1, team: "Bayern Munich", team_name: "Bayern Munich", played: 12, wins: 10, draws: 2, losses: 0, goalsFor: 36, goalsAgainst: 9, goalDifference: "+27", points: 32, form: ["W", "W", "W", "D", "W"] },
  { rank: 2, position: 2, team: "Bayer Leverkusen", team_name: "Bayer Leverkusen", played: 12, wins: 8, draws: 3, losses: 1, goalsFor: 27, goalsAgainst: 14, goalDifference: "+13", points: 27, form: ["W", "D", "W", "W", "D"] },
  { rank: 3, position: 3, team: "Borussia Dortmund", team_name: "Borussia Dortmund", played: 12, wins: 7, draws: 3, losses: 2, goalsFor: 25, goalsAgainst: 14, goalDifference: "+11", points: 24, form: ["L", "W", "W", "D", "W"] },
  { rank: 4, position: 4, team: "RB Leipzig", team_name: "RB Leipzig", played: 12, wins: 7, draws: 2, losses: 3, goalsFor: 22, goalsAgainst: 14, goalDifference: "+8", points: 23, form: ["W", "L", "D", "W", "W"] },
  { rank: 5, position: 5, team: "Eintracht Frankfurt", team_name: "Eintracht Frankfurt", played: 12, wins: 6, draws: 3, losses: 3, goalsFor: 23, goalsAgainst: 18, goalDifference: "+5", points: 21, form: ["D", "W", "L", "W", "D"] },
  { rank: 6, position: 6, team: "Stuttgart", team_name: "Stuttgart", played: 12, wins: 5, draws: 4, losses: 3, goalsFor: 21, goalsAgainst: 17, goalDifference: "+4", points: 19, form: ["W", "D", "D", "L", "W"] },
  { rank: 7, position: 7, team: "Freiburg", team_name: "Freiburg", played: 12, wins: 5, draws: 3, losses: 4, goalsFor: 16, goalsAgainst: 16, goalDifference: "0", points: 18, form: ["L", "W", "D", "L", "W"] },
  { rank: 8, position: 8, team: "Mainz 05", team_name: "Mainz 05", played: 12, wins: 4, draws: 4, losses: 4, goalsFor: 17, goalsAgainst: 17, goalDifference: "0", points: 16, form: ["D", "L", "W", "D", "L"] }
];

export const LIGUE_1_STANDINGS: StandingsRow[] = [
  { rank: 1, position: 1, team: "Paris Saint-Germain", team_name: "Paris Saint-Germain", played: 13, wins: 10, draws: 2, losses: 1, goalsFor: 34, goalsAgainst: 11, goalDifference: "+23", points: 32, form: ["W", "W", "D", "W", "W"] },
  { rank: 2, position: 2, team: "Marseille", team_name: "Marseille", played: 13, wins: 8, draws: 3, losses: 2, goalsFor: 27, goalsAgainst: 15, goalDifference: "+12", points: 27, form: ["W", "L", "W", "W", "D"] },
  { rank: 3, position: 3, team: "Monaco", team_name: "Monaco", played: 13, wins: 8, draws: 2, losses: 3, goalsFor: 24, goalsAgainst: 14, goalDifference: "+10", points: 26, form: ["L", "W", "W", "D", "W"] },
  { rank: 4, position: 4, team: "Lille", team_name: "Lille", played: 13, wins: 7, draws: 3, losses: 3, goalsFor: 21, goalsAgainst: 13, goalDifference: "+8", points: 24, form: ["D", "W", "D", "W", "L"] },
  { rank: 5, position: 5, team: "Lyon", team_name: "Lyon", played: 13, wins: 6, draws: 4, losses: 3, goalsFor: 22, goalsAgainst: 16, goalDifference: "+6", points: 22, form: ["W", "D", "W", "L", "D"] },
  { rank: 6, position: 6, team: "Nice", team_name: "Nice", played: 13, wins: 6, draws: 3, losses: 4, goalsFor: 20, goalsAgainst: 16, goalDifference: "+4", points: 21, form: ["W", "D", "L", "W", "L"] },
  { rank: 7, position: 7, team: "Lens", team_name: "Lens", played: 13, wins: 5, draws: 4, losses: 4, goalsFor: 15, goalsAgainst: 13, goalDifference: "+2", points: 19, form: ["D", "L", "W", "D", "W"] }
];

export const THAI_LEAGUE_STANDINGS: StandingsRow[] = [
  { rank: 1, position: 1, team: "กรุงเทพ ยูไนเต็ด", team_name: "Bangkok United", played: 10, wins: 6, draws: 2, losses: 2, goalsFor: 15, goalsAgainst: 7, goalDifference: "+8", points: 20, form: ["D", "W", "W", "W", "D"] },
  { rank: 2, position: 2, team: "ประจวบ เอฟซี", team_name: "PT Prachuap FC", played: 9, wins: 6, draws: 2, losses: 1, goalsFor: 12, goalsAgainst: 5, goalDifference: "+7", points: 20, form: ["W", "D", "W", "W", "D"] },
  { rank: 3, position: 3, team: "บุรีรัมย์ ยูไนเต็ด", team_name: "Buriram United", played: 8, wins: 6, draws: 1, losses: 1, goalsFor: 18, goalsAgainst: 9, goalDifference: "+9", points: 19, form: ["W", "W", "L", "W", "W"] },
  { rank: 4, position: 4, team: "การท่าเรือ เอฟซี", team_name: "Port FC", played: 8, wins: 5, draws: 2, losses: 1, goalsFor: 16, goalsAgainst: 9, goalDifference: "+7", points: 17, form: ["W", "W", "W", "D", "D"] },
  { rank: 5, position: 5, team: "อยุธยา เอฟซี", team_name: "Ayutthaya FC", played: 10, wins: 5, draws: 2, losses: 3, goalsFor: 17, goalsAgainst: 12, goalDifference: "+5", points: 17, form: ["W", "W", "W", "L", "D"] },
  { rank: 6, position: 6, team: "ราชบุรี เอฟซี", team_name: "Ratchaburi FC", played: 9, wins: 5, draws: 1, losses: 3, goalsFor: 14, goalsAgainst: 11, goalDifference: "+3", points: 16, form: ["W", "L", "W", "D", "W"] },
  { rank: 7, position: 7, team: "บีจี ปทุม ยูไนเต็ด", team_name: "BG Pathum United", played: 9, wins: 4, draws: 3, losses: 2, goalsFor: 15, goalsAgainst: 11, goalDifference: "+4", points: 15, form: ["D", "W", "L", "W", "D"] },
  { rank: 8, position: 8, team: "เมืองทอง ยูไนเต็ด", team_name: "Muangthong United", played: 10, wins: 4, draws: 2, losses: 4, goalsFor: 14, goalsAgainst: 14, goalDifference: "0", points: 14, form: ["L", "W", "D", "L", "W"] },
  { rank: 9, position: 9, team: "เชียงราย ยูไนเต็ด", team_name: "Chiangrai United", played: 10, wins: 3, draws: 4, losses: 3, goalsFor: 11, goalsAgainst: 12, goalDifference: "-1", points: 13, form: ["D", "L", "W", "D", "D"] },
  { rank: 10, position: 10, team: "ลำพูน วอริเออร์", team_name: "Lamphun Warriors", played: 10, wins: 3, draws: 3, losses: 4, goalsFor: 12, goalsAgainst: 15, goalDifference: "-3", points: 12, form: ["L", "D", "W", "L", "D"] }
];

export const J_LEAGUE_STANDINGS: StandingsRow[] = [
  { rank: 1, position: 1, team: "Vissel Kobe", team_name: "วิสเซล โกเบ", played: 34, wins: 21, draws: 6, losses: 7, goalsFor: 60, goalsAgainst: 31, goalDifference: "+29", points: 69, form: ["W", "W", "D", "W", "W"] },
  { rank: 2, position: 2, team: "Sanfrecce Hiroshima", team_name: "ซานเฟรซเช่ ฮิโรชิม่า", played: 34, wins: 19, draws: 8, losses: 7, goalsFor: 65, goalsAgainst: 37, goalDifference: "+28", points: 65, form: ["W", "L", "W", "D", "W"] },
  { rank: 3, position: 3, team: "Kashiwa Reysol", team_name: "คาชิว่า เรย์โซล", played: 34, wins: 17, draws: 9, losses: 8, goalsFor: 54, goalsAgainst: 36, goalDifference: "+18", points: 60, form: ["W", "W", "W", "D", "L"] },
  { rank: 4, position: 4, team: "Machida Zelvia", team_name: "มาชิดะ เซลเวีย", played: 34, wins: 17, draws: 8, losses: 9, goalsFor: 49, goalsAgainst: 34, goalDifference: "+15", points: 59, form: ["D", "W", "L", "W", "D"] },
  { rank: 5, position: 5, team: "Urawa Red Diamonds", team_name: "อุราวะ เรดส์", played: 34, wins: 15, draws: 10, losses: 9, goalsFor: 48, goalsAgainst: 38, goalDifference: "+10", points: 55, form: ["W", "D", "W", "L", "W"] }
];

export const UCL_STANDINGS: StandingsRow[] = [
  { rank: 1, position: 1, team: "Liverpool", team_name: "Liverpool", played: 5, wins: 5, draws: 0, losses: 0, goalsFor: 12, goalsAgainst: 1, goalDifference: "+11", points: 15, form: ["W", "W", "W", "W", "W"] },
  { rank: 2, position: 2, team: "Inter", team_name: "Inter", played: 5, wins: 4, draws: 1, losses: 0, goalsFor: 7, goalsAgainst: 0, goalDifference: "+7", points: 13, form: ["D", "W", "W", "W", "W"] },
  { rank: 3, position: 3, team: "Barcelona", team_name: "Barcelona", played: 5, wins: 4, draws: 0, losses: 1, goalsFor: 18, goalsAgainst: 5, goalDifference: "+13", points: 12, form: ["L", "W", "W", "W", "W"] },
  { rank: 4, position: 4, team: "Bayern Munich", team_name: "Bayern Munich", played: 5, wins: 3, draws: 1, losses: 1, goalsFor: 13, goalsAgainst: 7, goalDifference: "+6", points: 10, form: ["W", "L", "L", "W", "W"] },
  { rank: 5, position: 5, team: "Arsenal", team_name: "Arsenal", played: 5, wins: 3, draws: 1, losses: 1, goalsFor: 8, goalsAgainst: 2, goalDifference: "+6", points: 10, form: ["D", "W", "W", "L", "W"] }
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
  if (lower.includes('jpn') || lower.includes('j-league') || lower.includes('เจลีก')) {
    return J_LEAGUE_STANDINGS;
  }
  if (lower.includes('champions') || lower.includes('ucl') || lower.includes('แชมเปียนส์')) {
    return UCL_STANDINGS;
  }

  return PREMIER_LEAGUE_STANDINGS;
}
