import express from "express";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import http from "http";
import https from "https";
import * as cheerio from "cheerio";
import Database from "better-sqlite3";
import crypto from "crypto";

// Database Setup
const db = new Database('app.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    password_plain TEXT,
    line_id TEXT,
    credit REAL DEFAULT 10000,
    role TEXT DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Add password_plain column if it doesn't exist (for existing databases)
try {
  db.exec(`ALTER TABLE users ADD COLUMN password_plain TEXT`);
} catch (e) {
  // Column already exists, ignore
}

const hashPassword = (password: string) => crypto.createHash('sha256').update(password).digest('hex');

// Mock Data for Live Matches (Fallback)
let liveMatches: any[] = [];

let apiLeagues: any[] = [];

async function fetchGoal7Matches(url: string, dateLabel: string) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    
    if (!res.ok) {
      console.error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
      return [];
    }
    
    const data = await res.text();
    const $ = cheerio.load(data);
    const leagues: any[] = [];
    let currentLeague: any = null;

          $('tr').each((i, el) => {
            const isLeague = $(el).find('td.utable_league').length > 0;
            if (isLeague) {
              const leagueTd = $(el).find('td.utable_league');
              let leagueName = leagueTd.text().trim();
              let leagueLogo = leagueTd.find('img').attr('src');
              
              // ปรับ URL รูปภาพโลโก้ลีก
              if (leagueLogo && leagueLogo.startsWith('..')) {
                leagueLogo = 'https://goal7.co' + leagueLogo.substring(2);
              } else if (leagueLogo && leagueLogo.startsWith('/')) {
                leagueLogo = 'https://goal7.co' + leagueLogo;
              }

              leagueName = leagueName.replace('บ้านผลบอล โปรแกรมบอล ราคาบอล ', '').trim();
              const leagueId = `goal7-${leagueName.replace(/\s+/g, '-').toLowerCase()}-${dateLabel}`;
              currentLeague = {
                id: leagueId,
                name: leagueName,
                country: "🌍",
                logo: leagueLogo,
                matches: []
              };
              leagues.push(currentLeague);
              return;
            }

            const timeTd = $(el).find('td.utable_f1').eq(0);
            const time = timeTd.text().trim();
            const liveId = $(el).attr('data-live-id') || $(el).attr('id');
            
            if (time && currentLeague) {
              const homeSpan = $(el).find('td.utable_f2 span');
              const awaySpan = $(el).find('td.utable_f4 span');
              let home = homeSpan.text().trim() || $(el).find('td.utable_f2').text().trim();
              let away = awaySpan.text().trim() || $(el).find('td.utable_f4').text().trim();
              
              if (!home || !away || home.includes('เจ้าบ้าน')) return;

              home = home.replace(/\[\d+\]/g, '').trim();
              away = away.replace(/\[\d+\]/g, '').trim();
              
              const isHomeFavorite = homeSpan.hasClass('ured');
              const isAwayFavorite = awaySpan.hasClass('ured');

              const oddsTd = $(el).find('td.utable_f3.classodds');
              const oddsText = oddsTd.text().replace(/\u00a0/g, ' ').trim();
              const oddsParts = oddsText.split(/\s+/);
              
              const hdps = [];
              if (oddsParts[0]) hdps.push(oddsParts[0]);
              if (oddsParts[1] && oddsParts[1] !== oddsParts[0]) hdps.push(oddsParts[1]);
              if (hdps.length === 0) hdps.push('เสมอ');

              const score = $(el).find('td.utable_f5.classmore').text().trim();
              const prediction = $(el).find('td.utable_f6').text().trim();
              
              const timeTdFull = $(el).find('td.utable_f1');
              const stateText = timeTdFull.find('.state').text().trim().toUpperCase();
              const hasLiveImg = timeTdFull.find('img[alt="live"]').length > 0;
              
              // ดึงนาทีการแข่งขัน หรือสถานะสด (HT, LIVE, 90')
              let liveMinute = '';
              const fullTimeText = timeTdFull.text().trim();
              
              // ตรวจสอบสถานะครึ่งหลังให้ครอบคลุมขึ้น
              const isSecondHalf = stateText.includes('ครึ่งหลัง') || stateText.includes('2ND') || fullTimeText.includes('2ND') || fullTimeText.includes('ครึ่งหลัง');

              // ถ้ามีคำว่า HT ในข้อความ ให้ใช้ HT
              if (fullTimeText.includes('HT')) {
                liveMinute = 'HT';
              } else {
                // พยายามดึงตัวเลขนาที (เช่น 45, 45+2, 90+5) จากข้อความทั้งหมด
                // ปรับปรุง Regex เพื่อไม่ให้จับเวลาเริ่มแข่ง (เช่น 12:00)
                const minuteMatch = fullTimeText.match(/(\d+\+?\d*)/);
                
                // ตรวจสอบว่าไม่ใช่เวลาเริ่มแข่ง (เช่น 12:00) โดยดูว่ามี : หรือไม่
                if (minuteMatch && !fullTimeText.includes(':')) {
                  let minuteVal = parseInt(minuteMatch[1]);
                  
                  // ถ้าเป็นครึ่งหลัง และนาทีที่ดึงมาได้น้อยกว่า 45 ให้บวก 45 เข้าไป
                  if (isSecondHalf && minuteVal <= 45) {
                    minuteVal += 45;
                  }
                  
                  liveMinute = minuteVal.toString();
                } else if (stateText && stateText !== time && stateText !== 'LIVE' && !stateText.includes(':')) {
                  liveMinute = stateText.replace("'", "");
                } else if (hasLiveImg) {
                  liveMinute = 'LIVE'; // เปลี่ยนเป็น LIVE ถ้ามีรูปแต่ไม่มีนาที
                }
              }

              const isFinished = stateText === 'FT' || stateText === 'จบ' || fullTimeText.includes('FT') || fullTimeText.includes('จบ');
              const isLive = !isFinished && (hasLiveImg || fullTimeText.includes('HT') || ['HT', 'LIVE', 'ครึ่งแรก', 'ครึ่งหลัง'].includes(stateText));
              const isPostponed = stateText === 'POSTP.' || stateText === 'เลื่อน' || stateText === 'ยกเลิก' || stateText === 'CANC.' || fullTimeText.includes('เลื่อน');
              
              const finalTime = isPostponed ? stateText : time;

              // Helper to calculate odds with a strict house advantage (Margin)
              const calculateOddsWithAdvantage = () => {
                const probA = 0.40 + (Math.random() * 0.20); 
                const probB = 1 - probA;
                const houseEdge = 0.045; 
                const probAWithMargin = probA + houseEdge;
                const probBWithMargin = probB + houseEdge;
                const decimalA = 1 / probAWithMargin;
                const decimalB = 1 / probBWithMargin;
                const toMalay = (decimal: number) => {
                  let malay = decimal < 2.0 ? (decimal - 1) : (-1 / (decimal - 1));
                  if (malay > 0.99) malay = 0.99;
                  if (malay < -0.99) malay = -0.99;
                  return parseFloat(malay.toFixed(2));
                };
                const isHomeA = Math.random() > 0.5;
                return {
                  home: isHomeA ? toMalay(decimalA) : toMalay(decimalB),
                  away: isHomeA ? toMalay(decimalB) : toMalay(decimalA)
                };
              };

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
                  liveId: liveId,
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
                  fullTimeText: fullTimeText,
                  score: score || "VS",
                  minute: liveMinute,
                  prediction: prediction,
                  leagueName: currentLeague.name,
                  leagueLogo: currentLeague.logo
                });
              });
            }
          });
          return leagues.filter(l => l.matches.length > 0);
  } catch (e) {
    console.error("Error fetching Goal7 data", e);
    return [];
  }
}

function thaiDateToTimestamp(y: number, mo: number, d: number, hh: number, mm: number, ss: number) {
  return Date.UTC(y, mo, d, hh - 7, mm, ss);
}

function calculateLiveMinute(part: string, timer: string) {
  if (!timer) {
      if (part == "2") return "HT";
      if (part == "-12") return "ยุติ";
      if (part == "4") return "ต่อเวลา";
      if (part == "-10") return "ยกเลิก";
      if (part == "-14") return "เลื่อน";
      if (part == "-1") return "FT";
      return "";
  }

  if (part == "1") {
      const t = timer.split("-");
      if (t.length < 6) return "";
      const y  = parseInt(t[0], 10) - 543;
      const d  = parseInt(t[1], 10);
      const mo = parseInt(t[2], 10) - 1;
      const hh = parseInt(t[3], 10);
      const mm = parseInt(t[4], 10);
      const ss = parseInt(t[5], 10);
      
      const startStamp = thaiDateToTimestamp(y, mo, d, hh, mm, ss);
      const nowStamp = new Date().getTime();
      let diff = Math.round((nowStamp - startStamp) / 1000);
      const m = Math.max(0, Math.floor(diff / 60)); 
      return (m > 45) ? "45+" : m.toString();
  }
  
  if (part == "3") {
      const t = timer.split("-");
      if (t.length < 6) return "";
      const y = parseInt(t[0], 10) - 543; 
      const d = parseInt(t[1], 10);
      const mo = parseInt(t[2], 10) - 1;
      const hh = parseInt(t[3], 10);
      const ii = parseInt(t[4], 10);
      const ss = parseInt(t[5], 10);
      
      const startStamp = thaiDateToTimestamp(y, mo, d, hh, ii, ss);
      const nowStamp = new Date().getTime();
      let diff = Math.round((nowStamp - startStamp) / 1000);
      const mi = Math.max(0, Math.floor(diff / 60));
      const goTime = mi + 45;
      return (goTime > 90) ? "90+" : goTime.toString();
  }

  if (part == "2") return "HT";
  if (part == "-1") return "FT";
  if (part == "4") return "ต่อเวลา";
  if (part == "-10") return "ยกเลิก";
  if (part == "-14") return "เลื่อน";
  if (part == "-12") return "ยุติ";
  return "";
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(cors());
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });

  const fetchAllGoal7Data = async () => {
    console.log("Fetching all data from Goal7...");
    // Use Thailand time (UTC+7)
    const now = new Date();
    const today = new Date(now.getTime() + (7 * 60 * 60 * 1000));
    const dateStr = `${today.getUTCFullYear()}${String(today.getUTCMonth() + 1).padStart(2, '0')}${String(today.getUTCDate()).padStart(2, '0')}`;
    
    const tomorrow = new Date(today.getTime() + (24 * 60 * 60 * 1000));
    const tomorrowDateStr = `${tomorrow.getUTCFullYear()}${String(tomorrow.getUTCMonth() + 1).padStart(2, '0')}${String(tomorrow.getUTCDate()).padStart(2, '0')}`;

    const yesterday = new Date(today.getTime() - (24 * 60 * 60 * 1000));
    const yesterdayDateStr = `${yesterday.getUTCFullYear()}${String(yesterday.getUTCMonth() + 1).padStart(2, '0')}${String(yesterday.getUTCDate()).padStart(2, '0')}`;

    try {
      const [goal7Today, goal7Tomorrow, goal7Yesterday, goal7Live] = await Promise.all([
        fetchGoal7Matches('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%A7%E0%B8%B1%E0%B8%99%E0%B8%99%E0%B8%B5%E0%B9%89/', dateStr),
        fetchGoal7Matches('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%9E%E0%B8%A3%E0%B8%B8%E0%B9%88%E0%B8%87%E0%B8%99%E0%B8%B5%E0%B9%89/', tomorrowDateStr),
        fetchGoal7Matches('https://goal7.co/%E0%B8%9C%E0%B8%A5%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B9%80%E0%B8%A1%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%84%E0%B8%B7%E0%B8%99/', yesterdayDateStr),
        fetchGoal7Matches('https://goal7.co/%E0%B8%9C%E0%B8%A5%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%AA%E0%B8%94/', dateStr) // Live page
      ]);

      const allLeagues = [...(goal7Today || []), ...(goal7Tomorrow || []), ...(goal7Yesterday || []), ...(goal7Live || [])];
      
      // Deduplicate leagues by ID
      const uniqueLeaguesMap = new Map();
      allLeagues.forEach(l => {
        if (!uniqueLeaguesMap.has(l.id)) {
          uniqueLeaguesMap.set(l.id, l);
        } else {
          // Merge matches
          const existing = uniqueLeaguesMap.get(l.id);
          if (!existing.logo || existing.logo.includes('blank') || existing.logo === '') {
            if (l.logo && !l.logo.includes('blank') && l.logo !== '') {
              existing.logo = l.logo;
            }
          }
          l.matches.forEach((m: any) => {
            if (!existing.matches.find((em: any) => em.id === m.id)) {
              existing.matches.push(m);
            }
          });
        }
      });

      return Array.from(uniqueLeaguesMap.values());
    } catch (error) {
      console.error("Error fetching Goal7 data:", error);
      return [];
    }
  };

  // Initial fetch
  apiLeagues = await fetchAllGoal7Data();
  console.log(`Initial fetch: ${apiLeagues.length} leagues.`);

  const fetchGoal7LiveUpdates = async () => {
    try {
      const res = await fetch('https://goal7.co/data/update2_backup_json.php', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });
      
      if (!res.ok) {
        console.error(`Failed to fetch live updates: ${res.status} ${res.statusText}`);
        return;
      }
      
      const data = await res.text();
      const liveData = JSON.parse(data);
      const updates: any[] = [];
      
      liveData.forEach((val: any[]) => {
              const liveId = val[0];
              const score1 = val[1];
              const score2 = val[2];
              const part = val[7];
              const timer = val[8];
              
              const isFinished = part === "-1" || part === "-12" || part === "-10" || part === "-14";
              const isLive = part === "1" || part === "2" || part === "3" || part === "4";
              const liveMinute = calculateLiveMinute(part, timer);
              const score = `${score1} - ${score2}`;

              // Find match in apiLeagues
              apiLeagues.forEach(league => {
                league.matches.forEach((match: any) => {
                  if (match.liveId === liveId) {
                    const changed = 
                      match.score !== score || 
                      match.minute !== liveMinute || 
                      match.isLive !== isLive || 
                      match.isFinished !== isFinished;

                    if (changed) {
                      match.score = score;
                      match.minute = liveMinute;
                      match.isLive = isLive;
                      match.isFinished = isFinished;
                      
                      updates.push({
                        id: match.id,
                        score: match.score,
                        minute: match.minute,
                        isLive: match.isLive,
                        isFinished: match.isFinished
                      });
                    }
                  }
                });
              });
            });

            if (updates.length > 0) {
              broadcast({ type: "UPDATE", data: updates });
            }
    } catch (e) {
      console.error("Error parsing live updates", e);
    }
  };

  await fetchGoal7LiveUpdates();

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

  // Consolidated Update Loop
  const runUpdateLoop = async () => {
    try {
      const allNewLeagues = await fetchAllGoal7Data();
      
      if (allNewLeagues.length === 0) return;

      const updates: any[] = [];
      let hasStructuralChanges = false;

      allNewLeagues.forEach(newLeague => {
        const existingLeague = apiLeagues.find(l => l.id === newLeague.id);
        if (!existingLeague) {
          hasStructuralChanges = true;
        } else {
          newLeague.matches.forEach((newMatch: any) => {
            const existingMatch = existingLeague.matches.find((m: any) => m.id === newMatch.id);
            if (!existingMatch) {
              hasStructuralChanges = true;
            } else {
              // Preserve existing odds if they are not provided in the new data
              // (Goal7 provides odds, API might not)
              if (newMatch.homeOdds === 1.95 && existingMatch.homeOdds !== 1.95) {
                 newMatch.homeOdds = existingMatch.homeOdds;
                 newMatch.awayOdds = existingMatch.awayOdds;
                 newMatch.overOdds = existingMatch.overOdds;
                 newMatch.underOdds = existingMatch.underOdds;
              }

              // Check for changes
              const changed = 
                existingMatch.score !== newMatch.score || 
                existingMatch.minute !== newMatch.minute || 
                existingMatch.isLive !== newMatch.isLive || 
                existingMatch.isFinished !== newMatch.isFinished;

              if (changed) {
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

      if (hasStructuralChanges) {
        apiLeagues = allNewLeagues;
        broadcast({ type: "API_LEAGUES", data: allNewLeagues });
      } else if (updates.length > 0) {
        broadcast({ type: "UPDATE", data: updates });
      }
    } catch (error) {
      console.error("Update loop error:", error);
    }
  };

  function broadcast(payload: any) {
    const message = JSON.stringify(payload);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  };

  // Run full update loop every 5 minutes
  setInterval(runUpdateLoop, 300000);
  
  // Run live update loop every 10 seconds
  setInterval(fetchGoal7LiveUpdates, 10000);

  // API routes FIRST
  app.use(express.json());

  app.post("/api/register", (req, res) => {
    const { phone, password, lineId } = req.body;
    if (!phone || !password) {
      return res.status(400).json({ error: "กรุณากรอกเบอร์โทรศัพท์และรหัสผ่าน" });
    }
    try {
      const stmt = db.prepare("INSERT INTO users (phone, password, password_plain, line_id, role) VALUES (?, ?, ?, ?, ?)");
      const role = (phone === '0000000000' || phone === 'admin') ? 'admin' : 'user'; // Simple admin setup
      const info = stmt.run(phone, hashPassword(password), password, lineId || null, role);
      const user = db.prepare("SELECT id, phone, line_id, credit, role FROM users WHERE id = ?").get(info.lastInsertRowid);
      res.json({ user });
    } catch (error: any) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        res.status(400).json({ error: "เบอร์โทรศัพท์นี้ถูกใช้งานแล้ว" });
      } else {
        res.status(500).json({ error: "เกิดข้อผิดพลาดในการสมัครสมาชิก" });
      }
    }
  });

  app.post("/api/login", (req, res) => {
    const { phone, password } = req.body;
    if (!phone || !password) {
      return res.status(400).json({ error: "กรุณากรอกเบอร์โทรศัพท์และรหัสผ่าน" });
    }
    const user = db.prepare("SELECT id, phone, line_id, credit, role, password_plain FROM users WHERE phone = ? AND password = ?").get(phone, hashPassword(password)) as any;
    if (user) {
      // If password_plain is null, update it now for existing users
      if (user.password_plain === null) {
        try {
          db.prepare("UPDATE users SET password_plain = ? WHERE id = ?").run(password, user.id);
          user.password_plain = password;
        } catch (e) {
          console.error("Failed to update password_plain on login:", e);
        }
      }
      res.json({ user });
    } else {
      res.status(401).json({ error: "เบอร์โทรศัพท์หรือรหัสผ่านไม่ถูกต้อง" });
    }
  });

  app.get("/api/admin/users", (req, res) => {
    // In a real app, verify admin token here
    const users = db.prepare("SELECT id, phone, password_plain, line_id, credit, role, created_at FROM users ORDER BY created_at DESC LIMIT 200").all();
    res.json({ users });
  });

  app.post("/api/admin/reset-password", (req, res) => {
    const { adminPhone, userId, newPassword } = req.body;
    if (!adminPhone || !userId || !newPassword) {
      return res.status(400).json({ error: "ข้อมูลไม่ครบถ้วน" });
    }
    
    const admin = db.prepare("SELECT role FROM users WHERE phone = ?").get(adminPhone) as any;
    if (!admin || admin.role !== 'admin') {
      return res.status(403).json({ error: "ไม่มีสิทธิ์ใช้งาน" });
    }
    
    try {
      db.prepare("UPDATE users SET password = ?, password_plain = ? WHERE id = ?").run(hashPassword(newPassword), newPassword, userId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "เกิดข้อผิดพลาดในการรีเซ็ทรหัสผ่าน" });
    }
  });

  // Utility route to reset admin password if locked out
  app.get("/api/admin/reset-master", (req, res) => {
    const masterPhone = 'Admin';
    const defaultPass = 'Bankk2599++';
    try {
      const user = db.prepare("SELECT id FROM users WHERE phone = ?").get(masterPhone) as any;
      if (user) {
        db.prepare("UPDATE users SET password = ?, password_plain = ?, role = 'admin' WHERE id = ?").run(hashPassword(defaultPass), defaultPass, user.id);
        res.send(`Admin password reset to: ${defaultPass}. Please login and change it immediately.`);
      } else {
        db.prepare("INSERT INTO users (phone, password, password_plain, role) VALUES (?, ?, ?, ?)").run(masterPhone, hashPassword(defaultPass), defaultPass, 'admin');
        res.send(`Admin user created with password: ${defaultPass}. Please login and change it immediately.`);
      }
    } catch (error) {
      res.status(500).send("Error resetting admin password");
    }
  });

  app.post("/api/user/topup", (req, res) => {
    const { userId, amount } = req.body;
    if (!userId || !amount || amount <= 0) {
      return res.status(400).json({ error: "ข้อมูลไม่ถูกต้อง" });
    }
    
    try {
      const user = db.prepare("SELECT credit FROM users WHERE id = ?").get(userId) as any;
      if (!user) {
        return res.status(404).json({ error: "ไม่พบผู้ใช้งาน" });
      }
      
      const newCredit = user.credit + amount;
      db.prepare("UPDATE users SET credit = ? WHERE id = ?").run(newCredit, userId);
      res.json({ success: true, newCredit });
    } catch (error) {
      res.status(500).json({ error: "เกิดข้อผิดพลาดในการเติมเงิน" });
    }
  });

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
