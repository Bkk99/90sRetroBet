
import { getFallbackStandingsByLeagueId, PREMIER_LEAGUE_STANDINGS } from '../data/standingsData';

export { getFallbackStandingsByLeagueId, PREMIER_LEAGUE_STANDINGS };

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

import { levenshteinEditDistance } from 'levenshtein-edit-distance';

const TEAM_NAME_MAPPING: Record<string, string> = {
  "แมนฯ ยูไนเต็ด": "Manchester United",
  "แมนเชสเตอร์ ยูไนเต็ด": "Manchester United",
  "แมนฯ ยู": "Manchester United",
  "แมนยู": "Manchester United",
  "แมนฯ ซิตี้": "Manchester City",
  "แมนเชสเตอร์ ซิตี้": "Manchester City",
  "แมนซิตี้": "Manchester City",
  "สเปอร์ส": "Tottenham Hotspur",
  "วูล์ฟแฮมป์ตัน": "Wolverhampton Wanderers",
  "เลสเตอร์": "Leicester City",
  "เลสเตอร์ ซิตี้": "Leicester City",
  "นิวคาสเซิ่ล": "Newcastle United",
  "นิวคาสเซิล": "Newcastle United",
  "เชลซี": "Chelsea",
  "ลิเวอร์พูล": "Liverpool",
  "อาร์เซน่อล": "Arsenal",
  "อาร์เซนอล": "Arsenal",
  "บาร์เซโลน่า": "Barcelona",
  "บาร์เซโลนา": "Barcelona",
  "เรอัล มาดริด": "Real Madrid",
  "มาดริด": "Real Madrid",
  "แอตฯ มาดริด": "Atletico Madrid",
  "แอตเลติโก มาดริด": "Atletico Madrid",
  "บาเยิร์น": "Bayern Munich",
  "บาเยิร์น มิวนิค": "Bayern Munich",
  "ดอร์ทมุนด์": "Borussia Dortmund",
  "เปแอสเช": "Paris Saint-Germain",
  "ปารีส แซงต์ แชร์กแมง": "Paris Saint-Germain",
  "ยูเวนตุส": "Juventus",
  "อินเตอร์ มิลาน": "Inter",
  "เอซี มิลาน": "Milan",
  "มิลาน": "Milan",
  "นาโปลี": "Napoli",
  "โรม่า": "Roma",
  "อตาลันต้า": "Atalanta",
  "ลาซิโอ": "Lazio",
  "แอสตัน วิลล่า": "Aston Villa",
  "ฟูแล่ม": "Fulham",
  "ไบรท์ตัน": "Brighton",
  "คริสตัล พาเลซ": "Crystal Palace",
  "เบรนท์ฟอร์ด": "Brentford",
  "เอฟเวอร์ตัน": "Everton",
  "เซาแธมป์ตัน": "Southampton",
  "อิปสวิช": "Ipswich Town",
  "บอร์นมัธ": "Bournemouth",
  "เวสต์แฮม": "West Ham",
  "ฟอเรสต์": "Nottingham Forest",
  "ลียง": "Lyon",
  "โมนาโก": "Monaco",
  "มาร์กเซย": "Marseille",
  "ลีลล์": "Lille",
};

export async function searchTeam(query: string) {
  let mappedQuery = TEAM_NAME_MAPPING[query] || query;
  
  if (!TEAM_NAME_MAPPING[query]) {
      // Fuzzy search against thai names if exact match fails
      let bestMatch = query;
      let bestDistance = Infinity;
      for (const [thaiName, engName] of Object.entries(TEAM_NAME_MAPPING)) {
         const distance = levenshteinEditDistance(query, thaiName);
         // Allow small typos in thai names
         const threshold = Math.max(1, Math.floor(thaiName.length * 0.3));
         if (distance <= threshold && distance < bestDistance) {
             bestDistance = distance;
             bestMatch = engName;
         }
      }
      mappedQuery = bestMatch;
  }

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
  try {
    const res = await fetch('/api/soccer/leagues');
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function getSoccerToday() {
  try {
    const res = await fetch('/api/soccer/today');
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function getSoccerLeagueMatches(leagueId: string) {
  try {
    const res = await fetch(`/api/soccer/league/${leagueId}`);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function getSoccerLeagueStandings(leagueId: string) {
  try {
    const res = await fetch(`/api/soccer/standings/${leagueId}`);
    if (res.ok) {
      const data = await res.json();
      if (data && (data.table || Array.isArray(data))) {
        return data;
      }
    }
  } catch (err) {
    // Network or server error - gracefully fallback
  }
  return { table: getFallbackStandingsByLeagueId(leagueId) };
}

export async function getSoccerMatchDetail(league: string, matchId: string) {
  try {
    const res = await fetch(`/api/soccer/match/${league}/${matchId}`);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    return null;
  }
}
