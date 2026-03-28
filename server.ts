import express from "express";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import http from "http";
import https from "https";
import * as cheerio from "cheerio";

// Mock Data for Live Matches (Fallback)
let liveMatches: any[] = [];

let apiLeagues: any[] = [];

async function fetchLiveMatches(): Promise<any[]> {
  const options = {
    hostname: 'free-api-live-football-data.p.rapidapi.com',
    path: '/football-current-live',
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'x-rapidapi-host': 'free-api-live-football-data.p.rapidapi.com',
      'x-rapidapi-key': '1ef18ff5a2msh3a9b764a2fd256ep15eb14jsne2f63f761998'
    }
  };

  return new Promise((resolve, reject) => {
    const req = https.request(options, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.status === 'success' && parsed.response?.live) {
            const today = new Date();
            const dateStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
            const matches = parsed.response.live.map((m: any) => ({
              id: m.id.toString(),
              date: dateStr,
              time: m.time ? m.time.split(' ')[1] : "00:00",
              home: m.home.name,
              away: m.away.name,
              hdp: "0.5", // Mock odds
              homeOdds: 1.95,
              awayOdds: 1.85,
              ou: "2.5",
              overOdds: 1.90,
              underOdds: 1.90,
              isLive: m.status?.ongoing || false,
              isFinished: m.status?.finished || false,
              score: m.status?.scoreStr || "0 - 0",
              minute: m.status?.liveTime?.short?.replace(/[^0-9]/g, '') || "0"
            }));
            
            const liveLeague = [{
              id: "api-live",
              name: "🔴 Live Matches (API)",
              country: "🌍",
              matches: matches
            }];
            resolve(liveLeague);
          } else {
            resolve([]);
          }
        } catch (e) {
          console.error("Error parsing API response", e);
          resolve([]);
        }
      });
    });

    req.on('error', error => {
      console.error("API Fetch Error", error);
      resolve([]);
    });
    req.end();
  });
}

async function fetchGoal7Matches(url: string, dateLabel: string) {
  return new Promise<any[]>((resolve) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const $ = cheerio.load(data);
          const leagues: any[] = [];
          let currentLeague: any = null;
          let matchIdCounter = 1;

          $('tr').each((i, el) => {
            const isLeague = $(el).find('td.utable_league').length > 0;
            if (isLeague) {
              let leagueName = $(el).text().trim();
              // Clean up league name
              leagueName = leagueName.replace('บ้านผลบอล โปรแกรมบอล ราคาบอล ', '');
              const leagueId = `goal7-${leagueName.replace(/\s+/g, '-').toLowerCase()}-${dateLabel}`;
              currentLeague = {
                id: leagueId,
                name: leagueName,
                country: "🌍",
                matches: []
              };
              leagues.push(currentLeague);
              return;
            }

            const timeTd = $(el).find('td.utable_f1').eq(0);
            const time = timeTd.text().trim();
            
            // Goal7 time can be "21:00" or "Live" or "เลื่อน"
            if (time && currentLeague) {
              const homeSpan = $(el).find('td.utable_f2 span');
              const awaySpan = $(el).find('td.utable_f4 span');
              
              let home = homeSpan.text().trim() || $(el).find('td.utable_f2').text().trim();
              let away = awaySpan.text().trim() || $(el).find('td.utable_f4').text().trim();
              
              // If we don't have teams, it's not a match row
              if (!home || !away) return;

              home = home.replace(/\[\d+\]/g, '').trim();
              away = away.replace(/\[\d+\]/g, '').trim();
              
              const isHomeFavorite = homeSpan.hasClass('ured');
              const isAwayFavorite = awaySpan.hasClass('ured');

              const oddsTd = $(el).find('td.utable_f3.classodds');
              const oddsText = oddsTd.text().replace(/\u00a0/g, ' ').trim();
              const oddsParts = oddsText.split(/\s+/);
              
              // Get up to 2 HDP prices
              const hdps = [];
              if (oddsParts[0]) hdps.push(oddsParts[0]);
              if (oddsParts[1] && oddsParts[1] !== oddsParts[0]) hdps.push(oddsParts[1]);
              if (hdps.length === 0) hdps.push('เสมอ'); // Fallback

              const score = $(el).find('td.utable_f5.classmore').text().trim();
              const prediction = $(el).find('td.utable_f6').text().trim();
              
              const stateText = $(el).find('td.utable_f1 .state').text().trim().toUpperCase();
              const hasLiveImg = $(el).find('td.utable_f1 .state img[alt="live"]').length > 0;

              const isFinished = stateText === 'FT' || stateText === 'จบ' || time.toUpperCase().includes('FT') || time.includes('จบ');
              const isPostponed = stateText === 'POSTP.' || stateText === 'เลื่อน' || stateText === 'ยกเลิก' || stateText === 'CANC.';
              const isLive = !isFinished && !isPostponed && (hasLiveImg || stateText === 'HT' || stateText === 'ครึ่งแรก' || stateText === 'ครึ่งหลัง' || stateText === 'LIVE' || (score !== '? - ?' && score !== '' && score !== 'VS' && stateText !== ''));

              // If live, use stateText (like 'HT') or "LIVE"
              const liveMinute = isLive ? (stateText || "LIVE") : "";
              const finalTime = isPostponed ? stateText : time;

              // Helper to calculate odds with a strict house advantage (Margin)
              const calculateOddsWithAdvantage = () => {
                // True probability of outcome A (0.40 to 0.60)
                const probA = 0.40 + (Math.random() * 0.20); 
                const probB = 1 - probA;
                
                // Add House Edge (Vigorish) - approx 4.5% per side ensures house profit
                const houseEdge = 0.045; 
                const probAWithMargin = probA + houseEdge;
                const probBWithMargin = probB + houseEdge;
                
                // Convert to Decimal Odds
                const decimalA = 1 / probAWithMargin;
                const decimalB = 1 / probBWithMargin;
                
                // Convert Decimal to Malay Odds
                const toMalay = (decimal: number) => {
                  let malay = decimal < 2.0 ? (decimal - 1) : (-1 / (decimal - 1));
                  // Clamp between -0.99 and 0.99 for realistic display
                  if (malay > 0.99) malay = 0.99;
                  if (malay < -0.99) malay = -0.99;
                  return parseFloat(malay.toFixed(2));
                };
                
                // Randomly assign to home/away to mix up who gets the positive/negative odds
                const isHomeA = Math.random() > 0.5;
                return {
                  home: isHomeA ? toMalay(decimalA) : toMalay(decimalB),
                  away: isHomeA ? toMalay(decimalB) : toMalay(decimalA)
                };
              };

              // Helper to generate O/U based on HDP
              const getOU = (hdpStr: string) => {
                let base = 2.5;
                if (hdpStr === 'เสมอ') base = 2.5;
                else if (hdpStr.includes('0.5') && !hdpStr.includes('1.5')) base = 2.75;
                else if (hdpStr.includes('1') && !hdpStr.includes('1.5')) base = 3.0;
                else if (hdpStr.includes('1.5') && !hdpStr.includes('2.5')) base = 3.25;
                else if (hdpStr.includes('2') && !hdpStr.includes('2.5')) base = 3.5;
                else if (hdpStr.includes('2.5') || hdpStr.includes('3')) base = 4.0;
                
                const options = [base - 0.25, base, base + 0.25];
                const selected = options[Math.floor(Math.random() * options.length)];
                
                if (selected <= 2.0) return '2';
                if (selected === 2.25) return '2/2.5';
                if (selected === 2.5) return '2.5';
                if (selected === 2.75) return '2.5/3';
                if (selected === 3.0) return '3';
                if (selected === 3.25) return '3/3.5';
                if (selected === 3.5) return '3.5';
                if (selected === 3.75) return '3.5/4';
                if (selected === 4.0) return '4';
                if (selected === 4.25) return '4/4.5';
                if (selected >= 4.5) return '4.5';
                return '2.5/3';
              };

              hdps.forEach((hdpVal, index) => {
                const hdpOdds = calculateOddsWithAdvantage();
                const ouOdds = calculateOddsWithAdvantage();
                const ouVal = getOU(hdpVal);

                const matchId = `${home}-${away}-${dateLabel}`.replace(/\s+/g, '-').toLowerCase();

                currentLeague.matches.push({
                  id: `g7-${matchId}-${index}`,
                  date: dateLabel,
                  time: finalTime,
                  home: home,
                  away: away,
                  isHomeFavorite: isHomeFavorite,
                  isAwayFavorite: isAwayFavorite,
                  hdp: hdpVal,
                  homeOdds: hdpOdds.home,
                  awayOdds: hdpOdds.away,
                  ou: ouVal,
                  overOdds: ouOdds.home,
                  underOdds: ouOdds.away,
                  isLive: isLive,
                  isFinished: isFinished,
                  score: score,
                  minute: liveMinute,
                  prediction: prediction
                });
              });
            }
          });
          
          resolve(leagues.filter(l => l.matches.length > 0));
        } catch (e) {
          console.error("Error parsing Goal7", e);
          resolve([]);
        }
      });
    }).on('error', (e) => {
      console.error("Goal7 Fetch Error", e);
      resolve([]);
    });
  });
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(cors());
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });

  // Initial fetch
  const liveLeagues = await fetchLiveMatches();
  if (liveLeagues) {
    apiLeagues = [...liveLeagues];
  }
  
  // Fetch today's matches from Goal7
  console.log("Initial fetch from Goal7...");
  const today = new Date();
  const dateStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
  const todayLeagues = await fetchGoal7Matches('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%A7%E0%B8%B1%E0%B8%99%E0%B8%99%E0%B8%B5%E0%B9%89/', dateStr);
  if (todayLeagues && todayLeagues.length > 0) {
    console.log(`Fetched ${todayLeagues.length} leagues for today.`);
    apiLeagues = [...apiLeagues, ...todayLeagues];
  }

  // Fetch tomorrow's matches from Goal7
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowDateStr = `${tomorrow.getFullYear()}${String(tomorrow.getMonth() + 1).padStart(2, '0')}${String(tomorrow.getDate()).padStart(2, '0')}`;
  const tomorrowLeagues = await fetchGoal7Matches('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%9E%E0%B8%A3%E0%B8%B8%E0%B9%88%E0%B8%87%E0%B8%99%E0%B8%B5%E0%B9%89/', tomorrowDateStr);
  if (tomorrowLeagues && tomorrowLeagues.length > 0) {
    console.log(`Fetched ${tomorrowLeagues.length} leagues for tomorrow.`);
    apiLeagues = [...apiLeagues, ...tomorrowLeagues];
  }

  wss.on("connection", (ws) => {
    console.log("Client connected");
    
    // Send initial state
    ws.send(JSON.stringify({ type: "INIT", data: liveMatches }));
    if (apiLeagues.length > 0) {
      ws.send(JSON.stringify({ type: "API_LEAGUES", data: apiLeagues }));
    }

    ws.on("close", () => {
      console.log("Client disconnected");
    });
  });

  // Fetch API every 15 seconds
  setInterval(async () => {
    const newLeagues = await fetchLiveMatches();
    if (newLeagues && newLeagues.length > 0) {
      const updates: any[] = [];
      let hasNewMatches = false;

      newLeagues.forEach(newLeague => {
        const existingLeague = apiLeagues.find(l => l.id === newLeague.id);
        if (!existingLeague) {
          hasNewMatches = true;
        } else {
          newLeague.matches.forEach((newMatch: any) => {
            const existingMatch = existingLeague.matches.find((m: any) => m.id === newMatch.id);
            if (!existingMatch) {
              hasNewMatches = true;
            } else {
              // Preserve existing odds
              newMatch.homeOdds = existingMatch.homeOdds;
              newMatch.awayOdds = existingMatch.awayOdds;
              newMatch.overOdds = existingMatch.overOdds;
              newMatch.underOdds = existingMatch.underOdds;

              // Check if score, minute, or status changed
              if (existingMatch.score !== newMatch.score || 
                  existingMatch.minute !== newMatch.minute || 
                  existingMatch.isLive !== newMatch.isLive || 
                  existingMatch.isFinished !== newMatch.isFinished) {
                
                existingMatch.score = newMatch.score;
                existingMatch.minute = newMatch.minute;
                existingMatch.isLive = newMatch.isLive;
                existingMatch.isFinished = newMatch.isFinished;
                
                updates.push({
                  id: existingMatch.id,
                  score: existingMatch.score,
                  minute: existingMatch.minute,
                  isLive: existingMatch.isLive,
                  isFinished: existingMatch.isFinished
                });
              }
            }
          });
        }
      });

      if (hasNewMatches) {
        // Update global apiLeagues
        const updatedIds = newLeagues.map((l: any) => l.id);
        apiLeagues = [...newLeagues, ...apiLeagues.filter(l => !updatedIds.includes(l.id))];

        const payload = JSON.stringify({ type: "API_LEAGUES", data: newLeagues });
        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(payload);
          }
        });
      } else if (updates.length > 0) {
        const payload = JSON.stringify({ type: "UPDATE", data: updates });
        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(payload);
          }
        });
      }
    }
  }, 15000);

  // Fetch today's and tomorrow's matches every 15 seconds for live updates
  setInterval(async () => {
    const today = new Date();
    const dateStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
    const newTodayLeagues = await fetchGoal7Matches('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%A7%E0%B8%B1%E0%B8%99%E0%B8%99%E0%B8%B5%E0%B9%89/', dateStr) || [];
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowDateStr = `${tomorrow.getFullYear()}${String(tomorrow.getMonth() + 1).padStart(2, '0')}${String(tomorrow.getDate()).padStart(2, '0')}`;
    const newTomorrowLeagues = await fetchGoal7Matches('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%9E%E0%B8%A3%E0%B8%B8%E0%B9%88%E0%B8%87%E0%B8%99%E0%B8%B5%E0%B9%89/', tomorrowDateStr) || [];

    const newLeagues = [...newTodayLeagues, ...newTomorrowLeagues];

    if (newLeagues.length > 0) {
      const updates: any[] = [];
      let hasNewMatches = false;

      newLeagues.forEach(newLeague => {
        const existingLeague = apiLeagues.find(l => l.id === newLeague.id);
        if (!existingLeague) {
          hasNewMatches = true;
        } else {
          newLeague.matches.forEach((newMatch: any) => {
            const existingMatch = existingLeague.matches.find((m: any) => m.id === newMatch.id);
            if (!existingMatch) {
              hasNewMatches = true;
            } else {
              // Preserve existing odds
              newMatch.homeOdds = existingMatch.homeOdds;
              newMatch.awayOdds = existingMatch.awayOdds;
              newMatch.overOdds = existingMatch.overOdds;
              newMatch.underOdds = existingMatch.underOdds;

              // Check if score, minute, or status changed
              if (existingMatch.score !== newMatch.score || 
                  existingMatch.minute !== newMatch.minute || 
                  existingMatch.isLive !== newMatch.isLive || 
                  existingMatch.isFinished !== newMatch.isFinished) {
                
                existingMatch.score = newMatch.score;
                existingMatch.minute = newMatch.minute;
                existingMatch.isLive = newMatch.isLive;
                existingMatch.isFinished = newMatch.isFinished;
                
                updates.push({
                  id: existingMatch.id,
                  score: existingMatch.score,
                  minute: existingMatch.minute,
                  isLive: existingMatch.isLive,
                  isFinished: existingMatch.isFinished
                });
              }
            }
          });
        }
      });

      if (hasNewMatches) {
        // If there are new leagues or matches, update the whole state and send API_LEAGUES
        const updatedIds = newLeagues.map((l: any) => l.id);
        apiLeagues = [...newLeagues, ...apiLeagues.filter(l => !updatedIds.includes(l.id))];
        
        const payload = JSON.stringify({ type: "API_LEAGUES", data: newLeagues });
        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(payload);
          }
        });
        console.log(`Broadcasted full API_LEAGUES to clients.`);
      } else if (updates.length > 0) {
        // If only existing matches changed, send UPDATE
        const payload = JSON.stringify({ type: "UPDATE", data: updates });
        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(payload);
          }
        });
        console.log(`Broadcasted ${updates.length} updates to clients.`);
      }
    }
  }, 15 * 1000); // Fetch every 15 seconds for live updates

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/initial-state", (req, res) => {
    res.json({
      liveMatches,
      apiLeagues
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`NODE_ENV: ${process.env.NODE_ENV}`);
  });
}

startServer();
