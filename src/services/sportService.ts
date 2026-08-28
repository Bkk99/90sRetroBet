
const getApiKey = () => {
  // Node.js environment
  if (typeof process !== 'undefined' && process.env) {
    return process.env.VITE_RAPID_API_KEY || process.env.RAPID_API_KEY || 'ca97c4101cmsh750d096b4c5c3fbp116c68jsn75ce86b835b7';
  }
  // Vite / Browser environment
  try {
    const env = (import.meta as any).env;
    if (env) {
      return env.VITE_RAPID_API_KEY || 'ca97c4101cmsh750d096b4c5c3fbp116c68jsn75ce86b835b7';
    }
  } catch (e) {
    // import.meta.env might not be available
  }
  return 'ca97c4101cmsh750d096b4c5c3fbp116c68jsn75ce86b835b7';
};

const RAPID_API_KEY = getApiKey();
const RAPID_API_HOST = 'sportapi7.p.rapidapi.com';

const TEAM_NAME_MAPPING: Record<string, string> = {
  "แมนฯ ยูไนเต็ด": "Manchester United",
  "แมนฯ ซิตี้": "Manchester City",
  "สเปอร์ส": "Tottenham Hotspur",
  "วูล์ฟแฮมป์ตัน": "Wolverhampton Wanderers",
  "เลสเตอร์": "Leicester City",
  "นิวคาสเซิ่ล": "Newcastle United",
  "เชลซี": "Chelsea",
  "ลิเวอร์พูล": "Liverpool",
  "อาร์เซน่อล": "Arsenal",
  "บาร์เซโลน่า": "Barcelona",
  "เรอัล มาดริด": "Real Madrid",
  "แอตฯ มาดริด": "Atletico Madrid",
  "บาเยิร์น": "Bayern Munich",
  "ดอร์ทมุนด์": "Borussia Dortmund",
  "เปแอสเช": "Paris Saint-Germain",
  "ยูเวนตุส": "Juventus",
  "อินเตอร์ มิลาน": "Inter",
  "เอซี มิลาน": "Milan",
  "ปารีส แซงต์ แชร์กแมง": "Paris Saint-Germain",
};

export async function searchTeam(query: string) {
  const mappedQuery = TEAM_NAME_MAPPING[query] || query;
  const url = `https://${RAPID_API_HOST}/api/v1/search/all?q=${encodeURIComponent(mappedQuery)}`;
  const res = await fetch(url, {
    headers: {
      'x-rapidapi-key': RAPID_API_KEY,
      'x-rapidapi-host': RAPID_API_HOST,
      'Content-Type': 'application/json'
    }
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.results?.find((r: any) => r.type === 'team')?.entity || null;
}

export async function getTeamLogo(teamId: number) {
  // SofaScore image URL pattern
  return `https://api.sofascore.app/api/v1/team/${teamId}/image`;
}

export async function getPlayerRatings(playerId: number, tournamentId: number, seasonId: number) {
  const url = `https://${RAPID_API_HOST}/api/v1/player/${playerId}/unique-tournament/${tournamentId}/season/${seasonId}/ratings`;
  const res = await fetch(url, {
    headers: {
      'x-rapidapi-key': RAPID_API_KEY,
      'x-rapidapi-host': RAPID_API_HOST,
      'Content-Type': 'application/json'
    }
  });
  if (!res.ok) return null;
  return await res.json();
}

export async function getMatchDetails(eventId: number) {
  const url = `https://${RAPID_API_HOST}/api/v1/event/${eventId}`;
  const res = await fetch(url, {
    headers: {
      'x-rapidapi-key': RAPID_API_KEY,
      'x-rapidapi-host': RAPID_API_HOST,
      'Content-Type': 'application/json'
    }
  });
  if (!res.ok) return null;
  return await res.json();
}

export async function getSportmonksFixture(fixtureId: number, includes: string = '') {
  const url = `/api/sportmonks/fixture/${fixtureId}${includes ? `?includes=${includes}` : ''}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  return await res.json();
}

export async function getSportmonksInPlayLivescores(include: string = '') {
  const url = `/api/sportmonks/livescores/inplay${include ? `?include=${include}` : ''}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  return await res.json();
}

export async function getMatchStatistics(eventId: number) {
  const url = `https://${RAPID_API_HOST}/api/v1/event/${eventId}/statistics`;
  const res = await fetch(url, {
    headers: {
      'x-rapidapi-key': RAPID_API_KEY,
      'x-rapidapi-host': RAPID_API_HOST,
      'Content-Type': 'application/json'
    }
  });
  if (!res.ok) return null;
  return await res.json();
}

export async function getMatchMedia(eventId: number) {
  const url = `https://${RAPID_API_HOST}/api/v1/event/${eventId}/media`;
  const res = await fetch(url, {
    headers: {
      'x-rapidapi-key': RAPID_API_KEY,
      'x-rapidapi-host': RAPID_API_HOST,
      'Content-Type': 'application/json'
    }
  });
  if (!res.ok) return null;
  return await res.json();
}

export async function getSoccerLeagues() {
  const res = await fetch('/api/soccer/leagues');
  if (!res.ok) return null;
  return await res.json();
}

export async function getSoccerToday() {
  const res = await fetch('/api/soccer/today');
  if (!res.ok) return null;
  return await res.json();
}

export async function getSoccerLeagueMatches(leagueId: string) {
  const res = await fetch(`/api/soccer/league/${leagueId}`);
  if (!res.ok) return null;
  return await res.json();
}

export async function getSoccerLeagueStandings(leagueId: string) {
  const res = await fetch(`/api/soccer/standings/${leagueId}`);
  if (!res.ok) return null;
  return await res.json();
}

export async function getSoccerMatchDetail(league: string, matchId: string) {
  const res = await fetch(`/api/soccer/match/${league}/${matchId}`);
  if (!res.ok) return null;
  return await res.json();
}
