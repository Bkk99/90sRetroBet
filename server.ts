import express from "express";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import http from "http";
import https from "https";
import * as cheerio from "cheerio";
import Database from "better-sqlite3";
import crypto from "crypto";
import * as sportService from "./src/services/sportService";
import { seedLeoLogosToDatabase } from "./src/services/seedLeoLogos";

// Database Setup
import fs from "fs";

let db: Database.Database;
try {
  db = new Database('app.db');
  // Test the connection
  db.pragma('integrity_check');
} catch (error: any) {
  if (error.message.includes('malformed')) {
    console.error("Database is corrupted! Attempting to recover by recreating...");
    const backupName = `app.db.corrupt.${Date.now()}`;
    if (fs.existsSync('app.db')) {
      fs.renameSync('app.db', backupName);
      console.log(`Corrupted database renamed to ${backupName}`);
    }
    db = new Database('app.db');
  } else {
    throw error;
  }
}

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    password_plain TEXT,
    line_id TEXT,
    credit REAL DEFAULT 10000,
    role TEXT DEFAULT 'user',
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type TEXT NOT NULL, -- 'deposit', 'withdrawal'
    amount REAL NOT NULL,
    status TEXT DEFAULT 'pending', -- 'pending', 'completed', 'rejected'
    method TEXT, -- 'bank_transfer', 'qr_code'
    bank_details TEXT, -- JSON string
    operator_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (operator_id) REFERENCES users (id)
  );

  CREATE TABLE IF NOT EXISTS bets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    match_data TEXT NOT NULL,
    stake REAL NOT NULL,
    odds REAL NOT NULL,
    potential_win REAL NOT NULL,
    status TEXT DEFAULT 'pending', -- 'pending', 'won', 'lost', 'cancelled'
    result_details TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    settled_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users (id)
  );

  CREATE TABLE IF NOT EXISTS promotions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    bonus_percent REAL,
    max_bonus REAL,
    turnover_req REAL,
    category TEXT,
    start_date DATETIME,
    end_date DATETIME,
    status TEXT DEFAULT 'active', -- 'active', 'inactive'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Migration: Add category column if it doesn't exist
try {
  db.prepare("ALTER TABLE promotions ADD COLUMN category TEXT").run();
} catch (e) {
  // Column might already exist
}

db.exec(`
  CREATE TABLE IF NOT EXISTS system_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    admin_phone TEXT NOT NULL,
    action TEXT NOT NULL,
    target_type TEXT,
    target_id TEXT,
    details TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin_roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    permissions TEXT NOT NULL -- JSON array of strings
  );
`);


// Helper functions
const hashPassword = (password: string) => crypto.createHash('sha256').update(password).digest('hex');

// Seed default roles if they don't exist
const seedRoles = () => {
  const roles = [
    {
      name: 'super_admin',
      permissions: JSON.stringify(['dashboard', 'users', 'transactions', 'bets', 'matches', 'promotions', 'reports', 'admins', 'audit', 'settings', 'manage_users', 'manage_credits', 'manage_roles', 'settle_bets', 'manage_transactions'])
    },
    {
      name: 'manager',
      permissions: JSON.stringify(['dashboard', 'users', 'transactions', 'bets', 'matches', 'promotions', 'reports', 'manage_users', 'manage_transactions'])
    },
    {
      name: 'staff',
      permissions: JSON.stringify(['dashboard', 'users', 'transactions', 'bets', 'matches'])
    }
  ];

  const insertRole = db.prepare("INSERT OR REPLACE INTO admin_roles (name, permissions) VALUES (?, ?)");
  roles.forEach(role => insertRole.run(role.name, role.permissions));

  // Seed default settings
  const settings = [
    { key: 'min_deposit', value: '100' },
    { key: 'max_withdrawal', value: '50000' },
    { key: 'site_name', value: '90Retrobet' },
    { key: 'maintenance_mode', value: 'false' },
    { key: 'default_credit', value: '10000' }
  ];
  const insertSetting = db.prepare("INSERT OR IGNORE INTO system_settings (key, value) VALUES (?, ?)");
  settings.forEach(s => insertSetting.run(s.key, s.value));

  // Seed a sample promotion
  const promoCount = db.prepare("SELECT COUNT(*) as count FROM promotions").get() as any;
  if (promoCount.count === 0) {
    db.prepare(`
      INSERT INTO promotions (title, description, bonus_percent, max_bonus, turnover_req, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run('โปรโมชั่นสมาชิกใหม่', 'ฝากครั้งแรกรับโบนัส 100%', 100, 1000, 5, 'active');
  }

  // Seed specific Super Admin
  const adminPhone = '0933701688';
  const adminPass = 'Bankk2599++';
  const existingAdmin = db.prepare("SELECT id FROM users WHERE phone = ?").get(adminPhone) as any;
  if (existingAdmin) {
    db.prepare("UPDATE users SET role = 'super_admin' WHERE id = ?").run(existingAdmin.id);
  } else {
    db.prepare("INSERT INTO users (phone, password, password_plain, role) VALUES (?, ?, ?, ?)")
      .run(adminPhone, hashPassword(adminPass), adminPass, 'super_admin');
  }
};
seedRoles();
seedLeoLogosToDatabase(db);

// Add status column if it doesn't exist
try {
  db.exec(`ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active'`);
} catch (e) {}

// Add password_plain column if it doesn't exist (for existing databases)
try {
  db.exec(`ALTER TABLE users ADD COLUMN password_plain TEXT`);
} catch (e) {
  // Column already exists, ignore
}

// Mock Data for Live Matches (Fallback)
let liveMatches: any[] = [];

let apiLeagues: any[] = [];

// Team Logo Cache
const teamLogoCache = new Map<string, string>();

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

              home = home.replace(/\[.*?\]/g, '').trim();
              away = away.replace(/\[.*?\]/g, '').trim();
              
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
              const calculateOddsWithAdvantage = (isFavA = false) => {
                let probA = 0.50 + (Math.random() * 0.04); // Random between 0.50 and 0.54
                if (!isFavA) {
                  probA = 0.50 - (Math.random() * 0.04); // Random between 0.46 and 0.50
                }
                const probB = 1 - probA;
                const houseEdge = 0.035; 
                const probAWithMargin = probA + houseEdge;
                const probBWithMargin = probB + houseEdge;
                const decimalA = 1 / probAWithMargin;
                const decimalB = 1 / probBWithMargin;
                const toMalay = (decimal) => {
                  let malay = decimal < 2.0 ? (decimal - 1) : (-1 / (decimal - 1));
                  if (malay > 0.99) malay = 0.99;
                  if (malay < -0.99) malay = -0.99;
                  return parseFloat(malay.toFixed(2));
                };
                
                return {
                  home: toMalay(decimalA),
                  away: toMalay(decimalB)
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
                const hdpOdds = calculateOddsWithAdvantage(isHomeFavorite);
                const ouOdds = calculateOddsWithAdvantage(false);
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
  const PORT = 3000;

  app.use(cors());
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/ws" });

async function fetchEspnMatches(leagueId: string, dateLabel: string) {
  try {
    const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/${leagueId}/scoreboard`;
    const res = await fetch(url);
    if (!res.ok) return [];

    const data = await res.json();
    const espnLeagueName = data.leagues?.[0]?.name || leagueId;
    const espnLeagueLogo = data.leagues?.[0]?.logos?.[0]?.href || "";

    const league: any = {
      id: `espn-${leagueId}-${dateLabel}`,
      name: espnLeagueName,
      country: "🌍",
      logo: espnLeagueLogo,
      matches: []
    };

    if (!data.events) return [];

    data.events.forEach((event: any) => {
      const competition = event.competitions?.[0];
      if (!competition) return;

      const homeCompetitor = competition.competitors.find((c: any) => c.homeAway === 'home');
      const awayCompetitor = competition.competitors.find((c: any) => c.homeAway === 'away');

      if (!homeCompetitor || !awayCompetitor) return;

      const home = homeCompetitor.team.displayName;
      const away = awayCompetitor.team.displayName;
      const score = `${homeCompetitor.score || 0} - ${awayCompetitor.score || 0}`;
      const status = event.status?.type?.name;
      const isLive = status === 'STATUS_IN_PROGRESS';
      const isFinished = status === 'STATUS_FINAL';
      const minute = event.status?.displayValue || "";
      const time = event.date ? new Date(event.date).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false }) : "";

      // Mock Odds Generator (ESPN usually doesn't provide Malay odds directly in this endpoint)
      const calculateOddsWithAdvantage = (isFavA = false) => {
        let probA = 0.50 + (Math.random() * 0.04);
        if (!isFavA) probA = 0.50 - (Math.random() * 0.04);
        const probB = 1 - probA;
        const houseEdge = 0.035;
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
        return { home: toMalay(decimalA), away: toMalay(decimalB) };
      };

      const hdpOdds = calculateOddsWithAdvantage(Math.random() > 0.5);
      const ouOdds = calculateOddsWithAdvantage(false);
      const matchId = `espn-${event.id}`;

      league.matches.push({
        id: matchId,
        liveId: event.id,
        date: dateLabel,
        time: time,
        home: home,
        away: away,
        isHomeFavorite: Math.random() > 0.5,
        isAwayFavorite: false,
        hdp: "0.5",
        homeOdds: hdpOdds.home,
        awayOdds: hdpOdds.away,
        ou: "2.5",
        overOdds: ouOdds.home,
        underOdds: ouOdds.away,
        isLive: isLive,
        isFinished: isFinished,
        fullTimeText: minute,
        score: isLive || isFinished ? score : "VS",
        minute: isLive ? minute : "",
        prediction: "N/A",
        leagueName: league.name,
        leagueLogo: league.logo,
        source: 'ESPN'
      });
    });

    return league.matches.length > 0 ? [league] : [];
  } catch (e) {
    console.error(`Error fetching ESPN data for ${leagueId}:`, e);
    return [];
  }
}

// Statistics for reporting
let espnStats = {
  newMatches: 0,
  duplicates: 0,
  totalMatches: 0,
  newLeagues: [] as string[]
};

async function fetchAllSportsData() {
  console.log("Fetching all sports data (Goal7 + ESPN)...");
  const now = new Date();
  const today = new Date(now.getTime() + (7 * 60 * 60 * 1000));
  const dateStr = `${today.getUTCFullYear()}${String(today.getUTCMonth() + 1).padStart(2, '0')}${String(today.getUTCDate()).padStart(2, '0')}`;
  
  const tomorrow = new Date(today.getTime() + (24 * 60 * 60 * 1000));
  const tomorrowDateStr = `${tomorrow.getUTCFullYear()}${String(tomorrow.getUTCMonth() + 1).padStart(2, '0')}${String(tomorrow.getUTCDate()).padStart(2, '0')}`;

  const yesterday = new Date(today.getTime() - (24 * 60 * 60 * 1000));
  const yesterdayDateStr = `${yesterday.getUTCFullYear()}${String(yesterday.getUTCMonth() + 1).padStart(2, '0')}${String(yesterday.getUTCDate()).padStart(2, '0')}`;

  try {
    const espnLeaguesToFetch = ['eng.1', 'esp.1', 'ger.1', 'ita.1', 'fra.1', 'uefa.champions'];
    
    const [goal7Today, goal7Tomorrow, goal7Yesterday, goal7Live, ...espnResults] = await Promise.all([
      fetchGoal7Matches('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%A7%E0%B8%B1%E0%B8%99%E0%B8%99%E0%B8%B5%E0%B9%89/', dateStr),
      fetchGoal7Matches('https://goal7.co/%E0%B9%82%E0%B8%84%E0%B9%8A%E0%B8%94%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%9E%E0%B8%A3%E0%B8%B8%E0%B9%88%E0%B8%87%E0%B8%99%E0%B8%B5%E0%B9%89/', tomorrowDateStr),
      fetchGoal7Matches('https://goal7.co/%E0%B8%9C%E0%B8%A5%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B9%80%E0%B8%A1%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%84%E0%B8%B7%E0%B8%99/', yesterdayDateStr),
      fetchGoal7Matches('https://goal7.co/%E0%B8%9C%E0%B8%A5%E0%B8%9A%E0%B8%AD%E0%B8%A5%E0%B8%AA%E0%B8%94/', dateStr),
      ...espnLeaguesToFetch.map(id => fetchEspnMatches(id, dateStr))
    ]);

    const goal7Leagues = [...(goal7Today || []), ...(goal7Tomorrow || []), ...(goal7Yesterday || []), ...(goal7Live || [])];
    const espnLeagues = espnResults.flat();

    const uniqueLeaguesMap = new Map();
    
    // Process Goal7
    goal7Leagues.forEach(l => {
      if (!uniqueLeaguesMap.has(l.id)) {
        uniqueLeaguesMap.set(l.id, l);
      } else {
        const existing = uniqueLeaguesMap.get(l.id);
        l.matches.forEach((m: any) => {
          if (!existing.matches.find((em: any) => em.id === m.id)) {
            existing.matches.push(m);
          }
        });
      }
    });

    let newCount = 0;
    let dupCount = 0;
    let newLeaguesList: string[] = [];

    // Process ESPN with deduplication
    espnLeagues.forEach(espnLeague => {
      const filteredMatches = espnLeague.matches.filter((espnMatch: any) => {
        let isDuplicate = false;
        uniqueLeaguesMap.forEach(existingLeague => {
          if (existingLeague.matches.some((m: any) => 
            (m.home.toLowerCase().includes(espnMatch.home.toLowerCase()) || espnMatch.home.toLowerCase().includes(m.home.toLowerCase())) &&
            (m.away.toLowerCase().includes(espnMatch.away.toLowerCase()) || espnMatch.away.toLowerCase().includes(m.away.toLowerCase()))
          )) {
            isDuplicate = true;
          }
        });
        
        if (isDuplicate) {
          dupCount++;
          return false;
        }
        newCount++;
        return true;
      });

      if (filteredMatches.length > 0) {
        const newLeagueId = `espn-${espnLeague.name.replace(/\s+/g, '-').toLowerCase()}`;
        if (!uniqueLeaguesMap.has(newLeagueId)) {
          uniqueLeaguesMap.set(newLeagueId, { ...espnLeague, matches: filteredMatches, id: newLeagueId });
          newLeaguesList.push(espnLeague.name);
        } else {
          const existing = uniqueLeaguesMap.get(newLeagueId);
          existing.matches.push(...filteredMatches);
        }
      }
    });

    const finalLeagues = Array.from(uniqueLeaguesMap.values());
    let totalMatches = 0;
    finalLeagues.forEach(l => totalMatches += l.matches.length);

    espnStats = {
      newMatches: newCount,
      duplicates: dupCount,
      totalMatches: totalMatches,
      newLeagues: newLeaguesList
    };

    console.log(`Integrated ESPN: ${newCount} added, ${dupCount} dups. Total: ${totalMatches}`);
    return finalLeagues;
  } catch (error) {
    console.error("Error fetching sports data:", error);
    return [];
  }
}

  // Initial fetch
  apiLeagues = await fetchAllSportsData();
  console.log(`Initial fetch: ${apiLeagues.length} leagues.`);

  // Ensure permanent admin exists
  const adminPhone = '0933701688';
  const adminPass = 'Bankk2599++';
  try {
    const existingAdmin = db.prepare("SELECT id FROM users WHERE phone = ?").get(adminPhone);
    if (!existingAdmin) {
      db.prepare("INSERT INTO users (phone, password, password_plain, role) VALUES (?, ?, ?, ?)")
        .run(adminPhone, hashPassword(adminPass), adminPass, 'super_admin');
      console.log(`Permanent admin ${adminPhone} created.`);
    } else {
      // Update password just in case it was changed
      db.prepare("UPDATE users SET password = ?, password_plain = ?, role = 'super_admin' WHERE phone = ?")
        .run(hashPassword(adminPass), adminPass, adminPhone);
      console.log(`Permanent admin ${adminPhone} updated.`);
    }
  } catch (e) {
    console.error("Error ensuring permanent admin:", e);
  }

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
      const allNewLeagues = await fetchAllSportsData();
      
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
      const defaultCredit = db.prepare("SELECT value FROM system_settings WHERE key = 'default_credit'").get() as any;
      const credit = defaultCredit ? parseFloat(defaultCredit.value) : 10000;
      
      const stmt = db.prepare("INSERT INTO users (phone, password, password_plain, line_id, role, credit) VALUES (?, ?, ?, ?, ?, ?)");
      const role = (phone === '0000000000' || phone === 'admin') ? 'admin' : 'user'; // Simple admin setup
      const info = stmt.run(phone, hashPassword(password), password, lineId || null, role, credit);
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
    const user = db.prepare("SELECT id, phone, line_id, credit, role, status, password_plain FROM users WHERE phone = ? AND password = ?").get(phone, hashPassword(password)) as any;
    if (user) {
      if (user.status === 'banned') {
        return res.status(403).json({ error: "บัญชีของคุณถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ" });
      }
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

  // Helper to check admin permissions
  const checkAdminPermission = (phone: string, requiredPermission: string) => {
    const user = db.prepare(`
      SELECT u.role, r.permissions 
      FROM users u 
      LEFT JOIN admin_roles r ON u.role = r.name 
      WHERE u.phone = ?
    `).get(phone) as any;
    
    if (!user) return false;
    if (user.role === 'super_admin') return true;
    if (!user.permissions) return false;
    
    const permissions = JSON.parse(user.permissions);
    return permissions.includes(requiredPermission);
  };

  app.get("/api/admin/espn-status", (req, res) => {
    res.json(espnStats);
  });

  app.get("/api/admin/users", (req, res) => {
    const { adminPhone } = req.query;
    if (!adminPhone || !checkAdminPermission(adminPhone as string, 'users')) {
      return res.status(403).json({ error: "ไม่มีสิทธิ์เข้าถึง" });
    }
    const users = db.prepare("SELECT id, phone, password_plain, line_id, credit, role, status, created_at FROM users ORDER BY created_at DESC LIMIT 200").all();
    res.json({ users });
  });

  app.get("/api/admin/permissions", (req, res) => {
    const { phone } = req.query;
    if (!phone) return res.status(400).json({ error: "Missing phone" });
    
    console.log(`Checking permissions for phone: ${phone}`);
    
    const user = db.prepare(`
      SELECT u.role, r.permissions 
      FROM users u 
      LEFT JOIN admin_roles r ON u.role = r.name 
      WHERE u.phone = ?
    `).get(phone) as any;
    
    if (!user) {
      console.log(`User not found for phone: ${phone}`);
      return res.json({ permissions: [] });
    }
    
    console.log(`User role: ${user.role}, Permissions found: ${!!user.permissions}`);
    
    if (user.role === 'super_admin') {
      return res.json({ permissions: ['dashboard', 'users', 'transactions', 'bets', 'matches', 'promotions', 'reports', 'admins', 'audit', 'settings', 'manage_users', 'manage_credits', 'manage_roles', 'settle_bets', 'manage_transactions'] });
    }
    
    if (!user.permissions) return res.json({ permissions: [] });
    res.json({ permissions: JSON.parse(user.permissions) });
  });

  app.post("/api/admin/toggle-ban", (req, res) => {
    const { adminPhone, userId, status } = req.body;
    if (!adminPhone || !userId || !status) {
      return res.status(400).json({ error: "ข้อมูลไม่ครบถ้วน" });
    }

    if (!checkAdminPermission(adminPhone, 'manage_users')) {
      return res.status(403).json({ error: "ไม่มีสิทธิ์ใช้งาน" });
    }

    try {
      db.prepare("UPDATE users SET status = ? WHERE id = ?").run(status, userId);
      
      // Log action
      const user = db.prepare("SELECT phone FROM users WHERE id = ?").get(userId) as any;
      db.prepare("INSERT INTO audit_logs (admin_phone, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)")
        .run(adminPhone, status === 'banned' ? 'BAN_USER' : 'UNBAN_USER', 'user', userId, `User: ${user?.phone}`);

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "เกิดข้อผิดพลาดในการเปลี่ยนสถานะ" });
    }
  });

  app.get("/api/admin/user-details/:id", (req, res) => {
    const { id } = req.params;
    const { adminPhone } = req.query;
    
    if (!adminPhone || !checkAdminPermission(adminPhone as string, 'users')) {
      return res.status(403).json({ error: "ไม่มีสิทธิ์เข้าถึง" });
    }

    try {
      const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
      const bets = db.prepare("SELECT * FROM bets WHERE user_id = ? ORDER BY created_at DESC LIMIT 50").all();
      const transactions = db.prepare("SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 50").all();
      
      res.json({ user, bets, transactions });
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch user details" });
    }
  });

  app.get("/api/admin/audit-logs", (req, res) => {
    const { adminPhone } = req.query;
    if (!adminPhone || !checkAdminPermission(adminPhone as string, 'audit')) {
      return res.status(403).json({ error: "ไม่มีสิทธิ์เข้าถึง" });
    }
    try {
      const logs = db.prepare("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 200").all();
      res.json({ logs });
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch audit logs" });
    }
  });

  app.post("/api/bets/place", (req, res) => {
    const { userId, bets, stake, odds, potentialWin } = req.body;
    if (!userId || !bets || !stake) {
      return res.status(400).json({ error: "ข้อมูลไม่ครบถ้วน" });
    }

    try {
      const user = db.prepare("SELECT credit, status FROM users WHERE id = ?").get(userId) as any;
      if (!user) return res.status(404).json({ error: "ไม่พบผู้ใช้งาน" });
      
      if (user.status === 'banned') {
        return res.status(403).json({ error: "บัญชีของคุณถูกระงับการใช้งาน" });
      }

      if (user.credit < stake) {
        return res.status(400).json({ error: "เครดิตไม่เพียงพอ" });
      }

      // Deduct credit
      db.prepare("UPDATE users SET credit = credit - ? WHERE id = ?").run(stake, userId);

      // Insert bet
      db.prepare("INSERT INTO bets (user_id, match_data, stake, odds, potential_win) VALUES (?, ?, ?, ?, ?)")
        .run(userId, JSON.stringify(bets), stake, odds, potentialWin);

      res.json({ success: true, newCredit: user.credit - stake });
    } catch (error) {
      res.status(500).json({ error: "เกิดข้อผิดพลาดในการวางเดิมพัน" });
    }
  });

  app.get("/api/bets/history/:userId", (req, res) => {
    const { userId } = req.params;
    try {
      const history = db.prepare("SELECT * FROM bets WHERE user_id = ? ORDER BY created_at DESC").all();
      // Parse match_data
      const parsedHistory = history.map((h: any) => ({
        ...h,
        bets: JSON.parse(h.match_data)
      }));
      res.json({ history: parsedHistory });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bet history" });
    }
  });

  app.get("/api/admin/stats", (req, res) => {
    const { adminPhone } = req.query;
    if (!adminPhone || !checkAdminPermission(adminPhone as string, 'dashboard')) {
      return res.status(403).json({ error: "ไม่มีสิทธิ์เข้าถึง" });
    }
    try {
      const totalMembers = db.prepare("SELECT COUNT(*) as count FROM users").get() as any;
      
      const today = new Date().toISOString().split('T')[0];
      const todayDeposits = db.prepare("SELECT SUM(amount) as total FROM transactions WHERE type = 'deposit' AND status = 'completed' AND date(created_at) = ?").get(today) as any;
      const todayWithdrawals = db.prepare("SELECT SUM(amount) as total FROM transactions WHERE type = 'withdrawal' AND status = 'completed' AND date(created_at) = ?").get(today) as any;
      
      const allDeposits = db.prepare("SELECT SUM(amount) as total FROM transactions WHERE type = 'deposit' AND status = 'completed'").get() as any;
      const allWithdrawals = db.prepare("SELECT SUM(amount) as total FROM transactions WHERE type = 'withdrawal' AND status = 'completed'").get() as any;
      
      const pendingTrans = db.prepare("SELECT COUNT(*) as count FROM transactions WHERE status = 'pending'").get() as any;
      const liveBets = db.prepare("SELECT COUNT(*) as count FROM bets WHERE status = 'pending'").get() as any;

      // Top 6 members by deposit
      const topMembers = db.prepare(`
        SELECT u.phone, SUM(t.amount) as total_deposit 
        FROM users u 
        JOIN transactions t ON u.id = t.user_id 
        WHERE t.type = 'deposit' AND t.status = 'completed'
        GROUP BY u.id 
        ORDER BY total_deposit DESC 
        LIMIT 6
      `).all();

      res.json({
        totalMembers: totalMembers.count,
        todayDeposits: todayDeposits.total || 0,
        todayWithdrawals: todayWithdrawals.total || 0,
        netProfit: (allDeposits.total || 0) - (allWithdrawals.total || 0),
        pendingTransactions: pendingTrans.count,
        pendingBets: liveBets.count,
        topMembers
      });
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  app.get("/api/admin/transactions", (req, res) => {
    const { adminPhone, status, type } = req.query;
    if (!adminPhone || !checkAdminPermission(adminPhone as string, 'transactions')) {
      return res.status(403).json({ error: "ไม่มีสิทธิ์เข้าถึง" });
    }
    try {
      let query = `
        SELECT t.*, u.phone, op.phone as operator_phone 
        FROM transactions t 
        JOIN users u ON t.user_id = u.id 
        LEFT JOIN users op ON t.operator_id = op.id
        WHERE 1=1
      `;
      const params: any[] = [];
      if (status) {
        query += " AND t.status = ?";
        params.push(status);
      }
      if (type) {
        query += " AND t.type = ?";
        params.push(type);
      }
      query += " ORDER BY t.created_at DESC LIMIT 100";
      
      const transactions = db.prepare(query).all(...params);
      res.json({ transactions });
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  app.post("/api/admin/approve-transaction", (req, res) => {
    const { adminPhone, transactionId } = req.body;
    if (!adminPhone || !transactionId) return res.status(400).json({ error: "Missing data" });
    if (!checkAdminPermission(adminPhone, 'manage_transactions')) return res.status(403).json({ error: "Forbidden" });

    try {
      const trans = db.prepare("SELECT * FROM transactions WHERE id = ?").get(transactionId) as any;
      if (!trans || trans.status !== 'pending') return res.status(400).json({ error: "Invalid transaction" });

      const admin = db.prepare("SELECT id FROM users WHERE phone = ?").get(adminPhone) as any;

      db.transaction(() => {
        db.prepare("UPDATE transactions SET status = 'completed', operator_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
          .run(admin.id, transactionId);
        
        if (trans.type === 'deposit') {
          db.prepare("UPDATE users SET credit = credit + ? WHERE id = ?").run(trans.amount, trans.user_id);
        } else {
          // Withdrawal credit is usually deducted at request time, but let's assume it's here if not already
          // For this app, let's assume it was deducted at request.
        }

        db.prepare("INSERT INTO audit_logs (admin_phone, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)")
          .run(adminPhone, 'APPROVE_TRANSACTION', 'transaction', transactionId, `Type: ${trans.type}, Amount: ${trans.amount}`);
      })();

      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Failed to approve" });
    }
  });

  app.post("/api/admin/reject-transaction", (req, res) => {
    const { adminPhone, transactionId, reason } = req.body;
    if (!adminPhone || !transactionId) return res.status(400).json({ error: "Missing data" });
    if (!checkAdminPermission(adminPhone, 'manage_transactions')) return res.status(403).json({ error: "Forbidden" });

    try {
      const trans = db.prepare("SELECT * FROM transactions WHERE id = ?").get(transactionId) as any;
      if (!trans || trans.status !== 'pending') return res.status(400).json({ error: "Invalid transaction" });

      const admin = db.prepare("SELECT id FROM users WHERE phone = ?").get(adminPhone) as any;

      db.transaction(() => {
        db.prepare("UPDATE transactions SET status = 'rejected', operator_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
          .run(admin.id, transactionId);
        
        if (trans.type === 'withdrawal') {
          // Refund credit on rejected withdrawal
          db.prepare("UPDATE users SET credit = credit + ? WHERE id = ?").run(trans.amount, trans.user_id);
        }

        db.prepare("INSERT INTO audit_logs (admin_phone, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)")
          .run(adminPhone, 'REJECT_TRANSACTION', 'transaction', transactionId, `Reason: ${reason || 'N/A'}`);
      })();

      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Failed to reject" });
    }
  });

  app.get("/api/admin/bets", (req, res) => {
    const { adminPhone, status } = req.query;
    if (!adminPhone || !checkAdminPermission(adminPhone as string, 'bets')) return res.status(403).json({ error: "Forbidden" });
    try {
      let query = "SELECT b.*, u.phone FROM bets b JOIN users u ON b.user_id = u.id WHERE 1=1";
      const params: any[] = [];
      if (status) {
        query += " AND b.status = ?";
        params.push(status);
      }
      query += " ORDER BY b.created_at DESC LIMIT 100";
      const bets = db.prepare(query).all(...params);
      res.json({ bets: bets.map((b: any) => ({ ...b, match_data: JSON.parse(b.match_data) })) });
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch bets" });
    }
  });

  app.post("/api/admin/settle-bet", (req, res) => {
    const { adminPhone, betId, status } = req.body;
    if (!adminPhone || !betId || !status) return res.status(400).json({ error: "Missing data" });
    if (!checkAdminPermission(adminPhone, 'settle_bets')) return res.status(403).json({ error: "Forbidden" });

    try {
      const bet = db.prepare("SELECT * FROM bets WHERE id = ?").get(betId) as any;
      if (!bet || bet.status !== 'pending') return res.status(400).json({ error: "Bet already settled" });

      db.transaction(() => {
        db.prepare("UPDATE bets SET status = ?, settled_at = CURRENT_TIMESTAMP WHERE id = ?").run(status, betId);
        
        if (status === 'won') {
          db.prepare("UPDATE users SET credit = credit + ? WHERE id = ?").run(bet.potential_win, bet.user_id);
          // Record winning transaction
          db.prepare("INSERT INTO transactions (user_id, type, amount, status) VALUES (?, 'deposit', ?, 'completed')")
            .run(bet.user_id, bet.potential_win);
        }

        db.prepare("INSERT INTO audit_logs (admin_phone, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)")
          .run(adminPhone, 'SETTLE_BET', 'bet', betId, `Result: ${status}`);
      })();

      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Failed to settle" });
    }
  });

  app.get("/api/admin/promotions", (req, res) => {
    const { adminPhone } = req.query;
    if (!adminPhone || !checkAdminPermission(adminPhone as string, 'promotions')) return res.status(403).json({ error: "Forbidden" });
    res.json({ promotions: db.prepare("SELECT * FROM promotions ORDER BY created_at DESC").all() });
  });

  app.post("/api/admin/promotions", (req, res) => {
    const { adminPhone, title, description, bonus_percent, max_bonus, turnover_req, category } = req.body;
    if (!adminPhone || !checkAdminPermission(adminPhone, 'promotions')) return res.status(403).json({ error: "Forbidden" });
    try {
      db.prepare("INSERT INTO promotions (title, description, bonus_percent, max_bonus, turnover_req, category) VALUES (?, ?, ?, ?, ?, ?)")
        .run(title, description, bonus_percent, max_bonus, turnover_req, category);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Failed to create promo" });
    }
  });

  app.put("/api/admin/promotions", (req, res) => {
    const { adminPhone, promo } = req.body;
    if (!adminPhone || !checkAdminPermission(adminPhone, 'promotions')) return res.status(403).json({ error: "Forbidden" });
    try {
      db.prepare("UPDATE promotions SET title = ?, description = ?, bonus_percent = ?, max_bonus = ?, turnover_req = ?, category = ?, status = ? WHERE id = ?")
        .run(promo.title, promo.description, promo.bonus_percent, promo.max_bonus, promo.turnover_req, promo.category, promo.status, promo.id);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Failed to update promo" });
    }
  });

  app.get("/api/admin/settings", (req, res) => {
    const { adminPhone } = req.query;
    if (!adminPhone || !checkAdminPermission(adminPhone as string, 'settings')) return res.status(403).json({ error: "Forbidden" });
    const settings = db.prepare("SELECT * FROM system_settings").all();
    const settingsMap: any = {};
    settings.forEach((s: any) => settingsMap[s.key] = s.value);
    res.json({ settings: settingsMap });
  });

  app.post("/api/admin/settings", (req, res) => {
    const { adminPhone, settings } = req.body;
    if (!adminPhone || !checkAdminPermission(adminPhone, 'settings')) return res.status(403).json({ error: "Forbidden" });
    try {
      const update = db.prepare("INSERT OR REPLACE INTO system_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)");
      db.transaction(() => {
        Object.entries(settings).forEach(([key, value]) => {
          update.run(key, String(value));
        });
      })();
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  app.post("/api/admin/add-admin", (req, res) => {
    const { adminPhone, phone, password, role } = req.body;
    if (!adminPhone || !phone || !password || !role) {
      return res.status(400).json({ error: "ข้อมูลไม่ครบถ้วน" });
    }
    
    if (!checkAdminPermission(adminPhone, 'manage_roles')) {
      return res.status(403).json({ error: "ไม่มีสิทธิ์ใช้งาน" });
    }
    
    try {
      // Check if user exists
      const existing = db.prepare("SELECT id FROM users WHERE phone = ?").get(phone) as any;
      if (existing) {
        return res.status(400).json({ error: "เบอร์โทรศัพท์นี้มีในระบบแล้ว" });
      }
      
      db.prepare("INSERT INTO users (phone, password, password_plain, role) VALUES (?, ?, ?, ?)")
        .run(phone, hashPassword(password), password, role);
      
      // Log action
      db.prepare("INSERT INTO audit_logs (admin_phone, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)")
        .run(adminPhone, 'ADD_ADMIN', 'user', phone, `New Admin: ${phone}, Role: ${role}`);

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "เกิดข้อผิดพลาดในการเพิ่มผู้ดูแลระบบ" });
    }
  });

  app.post("/api/admin/update-role", (req, res) => {
    const { adminPhone, userId, newRole } = req.body;
    if (!adminPhone || !userId || !newRole) {
      return res.status(400).json({ error: "ข้อมูลไม่ครบถ้วน" });
    }
    
    if (!checkAdminPermission(adminPhone, 'manage_roles')) {
      return res.status(403).json({ error: "ไม่มีสิทธิ์ใช้งาน" });
    }
    
    try {
      db.prepare("UPDATE users SET role = ? WHERE id = ?").run(newRole, userId);
      
      // Log action
      const user = db.prepare("SELECT phone FROM users WHERE id = ?").get(userId) as any;
      db.prepare("INSERT INTO audit_logs (admin_phone, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)")
        .run(adminPhone, 'UPDATE_ROLE', 'user', userId, `User: ${user?.phone}, New Role: ${newRole}`);

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "เกิดข้อผิดพลาดในการเปลี่ยนบทบาท" });
    }
  });

  app.post("/api/admin/reset-password", (req, res) => {
    const { adminPhone, userId, newPassword } = req.body;
    if (!adminPhone || !userId || !newPassword) {
      return res.status(400).json({ error: "ข้อมูลไม่ครบถ้วน" });
    }
    
    if (!checkAdminPermission(adminPhone, 'manage_users')) {
      return res.status(403).json({ error: "ไม่มีสิทธิ์ใช้งาน" });
    }
    
    try {
      db.prepare("UPDATE users SET password = ?, password_plain = ? WHERE id = ?").run(hashPassword(newPassword), newPassword, userId);
      
      // Log action
      const user = db.prepare("SELECT phone FROM users WHERE id = ?").get(userId) as any;
      db.prepare("INSERT INTO audit_logs (admin_phone, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)")
        .run(adminPhone, 'RESET_PASSWORD', 'user', userId, `User: ${user?.phone}`);

      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "เกิดข้อผิดพลาดในการรีเซ็ทรหัสผ่าน" });
    }
  });

  app.post("/api/admin/update-credit", (req, res) => {
    const { adminPhone, userId, amount, type } = req.body;
    if (!adminPhone || !userId || amount === undefined || !type) {
      return res.status(400).json({ error: "ข้อมูลไม่ครบถ้วน" });
    }

    if (!checkAdminPermission(adminPhone, 'manage_credits')) {
      return res.status(403).json({ error: "ไม่มีสิทธิ์ใช้งาน" });
    }

    try {
      const user = db.prepare("SELECT credit, phone FROM users WHERE id = ?").get(userId) as any;
      if (!user) return res.status(404).json({ error: "ไม่พบผู้ใช้งาน" });

      const newCredit = type === 'add' ? user.credit + amount : user.credit - amount;
      db.prepare("UPDATE users SET credit = ? WHERE id = ?").run(newCredit, userId);

      // Record transaction
      db.prepare("INSERT INTO transactions (user_id, type, amount, status) VALUES (?, ?, ?, ?)")
        .run(userId, type === 'add' ? 'deposit' : 'withdrawal', amount, 'completed');

      // Log action
      db.prepare("INSERT INTO audit_logs (admin_phone, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)")
        .run(adminPhone, 'UPDATE_CREDIT', 'user', userId, `User: ${user.phone}, Type: ${type}, Amount: ${amount}`);

      res.json({ success: true, newCredit });
    } catch (error) {
      res.status(500).json({ error: "เกิดข้อผิดพลาดในการปรับเครดิต" });
    }
  });

  // Utility route to reset admin password if locked out
  app.get("/api/admin/reset-master", (req, res) => {
    const masterPhone = 'Admin';
    const defaultPass = 'Bankk2599++';
    try {
      const user = db.prepare("SELECT id FROM users WHERE phone = ?").get(masterPhone) as any;
      if (user) {
        db.prepare("UPDATE users SET password = ?, password_plain = ?, role = 'super_admin' WHERE id = ?").run(hashPassword(defaultPass), defaultPass, user.id);
        res.send(`Admin password reset to: ${defaultPass}. Role: super_admin. Please login and change it immediately.`);
      } else {
        db.prepare("INSERT INTO users (phone, password, password_plain, role) VALUES (?, ?, ?, ?)").run(masterPhone, hashPassword(defaultPass), defaultPass, 'super_admin');
        res.send(`Admin user created with password: ${defaultPass}. Role: super_admin. Please login and change it immediately.`);
      }
    } catch (error) {
      res.status(500).send("Error resetting admin password");
    }
  });

  app.post("/api/user/topup", (req, res) => {
    const { userId, amount, method } = req.body;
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

      // Record transaction history
      const txMethod = method || 'qr_code';
      const insertTx = db.prepare(`
        INSERT INTO transactions (user_id, type, amount, status, method) 
        VALUES (?, 'deposit', ?, 'completed', ?)
      `);
      const info = insertTx.run(userId, amount, txMethod);

      res.json({ success: true, newCredit, transactionId: info.lastInsertRowid });
    } catch (error) {
      res.status(500).json({ error: "เกิดข้อผิดพลาดในการเติมเงิน" });
    }
  });

  app.get("/api/user/transactions/:userId", (req, res) => {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({ error: "Missing userId" });
    }
    try {
      const transactions = db.prepare(`
        SELECT id, user_id, type, amount, status, method, bank_details, created_at, updated_at 
        FROM transactions 
        WHERE user_id = ? 
        ORDER BY created_at DESC 
        LIMIT 100
      `).all(userId);
      res.json({ transactions });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user transactions" });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/log-ws", express.json(), (req, res) => {
    console.log("Frontend reported WS URL:", req.body.url);
    console.log("Frontend reported WS Error:", req.body.error);
    res.json({ status: "ok" });
  });

  app.get("/api/search-team", async (req, res) => {
    const { q } = req.query;
    if (!q || typeof q !== 'string') {
      return res.status(400).json({ error: "Missing team query" });
    }
    try {
      const team = await sportService.searchTeam(q);
      if (team) {
        return res.json(team);
      }
      res.status(404).json({ error: "Team not found" });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/team-logo", async (req, res) => {
    const { name } = req.query;
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: "Missing team name" });
    }

    if (teamLogoCache.has(name)) {
      return res.json({ logo: teamLogoCache.get(name) });
    }

    try {
      // 0. Primary Database check (team_logos table populated from Leo4815162342/football-logos)
      try {
        const cleanName = name.trim();
        const dbLogo = db.prepare("SELECT logo_url FROM team_logos WHERE LOWER(team_name) = LOWER(?) LIMIT 1").get(cleanName) as any;
        if (dbLogo && dbLogo.logo_url) {
          teamLogoCache.set(name, dbLogo.logo_url);
          return res.json({ logo: dbLogo.logo_url, source: 'database' });
        }

        // Substring search in database
        const likeLogo = db.prepare("SELECT logo_url FROM team_logos WHERE team_name LIKE ? LIMIT 1").get(`%${cleanName}%`) as any;
        if (likeLogo && likeLogo.logo_url) {
          teamLogoCache.set(name, likeLogo.logo_url);
          return res.json({ logo: likeLogo.logo_url, source: 'database_fuzzy' });
        }
      } catch (dbErr) {
        console.warn("DB logo lookup error:", dbErr);
      }

      // Primary: RapidAPI (Soccer API)
      const team = await sportService.searchTeam(name);
      if (team && team.id) {
        const logo = await sportService.getTeamLogo(team.id);
        teamLogoCache.set(name, logo);
        return res.json({ logo });
      }

      // Secondary Fallback: TheSportsDB API (Free, no auth)
      const tsdbRes = await fetch(`https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=${encodeURIComponent(name)}`);
      if (tsdbRes.ok) {
        const tsdbData = await tsdbRes.json();
        if (tsdbData && tsdbData.teams && tsdbData.teams.length > 0) {
          const logo = tsdbData.teams[0].strBadge;
          if (logo) {
            teamLogoCache.set(name, logo);
            return res.json({ logo });
          }
        }
      }

      res.status(404).json({ error: "Team not found" });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Logo Database Information & Search Endpoint
  app.get("/api/team-logos/database", (req, res) => {
    try {
      const count = db.prepare("SELECT COUNT(*) as total FROM team_logos").get() as any;
      const sample = db.prepare("SELECT team_name, logo_url, source FROM team_logos ORDER BY id DESC LIMIT 50").all();
      res.json({
        totalLogos: count?.total || 0,
        source: "https://github.com/Leo4815162342/football-logos.git",
        sample
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/player-ratings", async (req, res) => {
    const { playerId, tournamentId, seasonId } = req.query;
    try {
      const data = await sportService.getPlayerRatings(
        Number(playerId || 817181),
        Number(tournamentId || 132),
        Number(seasonId || 65360)
      );
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Error fetching player ratings" });
    }
  });

  app.get("/api/match-statistics", async (req, res) => {
    const { eventId } = req.query;
    try {
      const data = await sportService.getMatchStatistics(Number(eventId));
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Error fetching statistics" });
    }
  });

  app.get("/api/match-media", async (req, res) => {
    const { eventId } = req.query;
    try {
      const data = await sportService.getMatchMedia(Number(eventId));
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Error fetching media" });
    }
  });

  app.get("/api/soccer/:endpoint(*)", async (req, res) => {
    const { endpoint } = req.params;
    const query = new URLSearchParams(req.query as any).toString();
    const token = process.env.SOCCER_API_KEY;
    
    // Handle standings requests with rich fallback if token missing or API fails
    if (endpoint.startsWith("standings")) {
      const leagueId = endpoint.replace("standings/", "").replace("standings", "").trim() || "eng.1";
      if (token) {
        try {
          const url = `https://soccer-scores-live.p.rapidapi.com/soccer/${endpoint}${query ? `?${query}` : ''}`;
          const response = await fetch(url, {
            headers: {
              'x-rapidapi-key': token,
              'x-rapidapi-host': 'soccer-scores-live.p.rapidapi.com',
              'Content-Type': 'application/json'
            }
          });
          if (response.ok) {
            const data = await response.json();
            if (data && (data.table || Array.isArray(data))) {
              return res.json(data);
            }
          }
        } catch (error) {
          // Fall through to fallback
        }
      }
      const fallbackTable = sportService.getFallbackStandingsByLeagueId(leagueId);
      return res.json({ table: fallbackTable });
    }

    if (!token) {
      if (endpoint === 'leagues') {
        return res.json(apiLeagues || []);
      }
      if (endpoint === 'today') {
        return res.json(liveMatches || []);
      }
      return res.json({ status: 'ok', data: [] });
    }

    try {
      const url = `https://soccer-scores-live.p.rapidapi.com/soccer/${endpoint}${query ? `?${query}` : ''}`;
      const response = await fetch(url, {
        headers: {
          'x-rapidapi-key': token,
          'x-rapidapi-host': 'soccer-scores-live.p.rapidapi.com',
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        if (endpoint.startsWith("standings")) {
          const leagueId = endpoint.replace("standings/", "").trim();
          return res.json({ table: sportService.getFallbackStandingsByLeagueId(leagueId) });
        }
        return res.json({ status: 'ok', data: [] });
      }
      const data = await response.json();
      res.json(data);
    } catch (error) {
      if (endpoint.startsWith("standings")) {
        const leagueId = endpoint.replace("standings/", "").trim();
        return res.json({ table: sportService.getFallbackStandingsByLeagueId(leagueId) });
      }
      res.json({ status: 'ok', data: [] });
    }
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
      server: { 
        middlewareMode: true,
        hmr: false
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files with proper cache control (no-cache for index.html to avoid stale domain cache)
    app.use((req, res, next) => {
      if (req.path === '/' || req.path.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
      next();
    });
    app.use(express.static("dist"));
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`NODE_ENV: ${process.env.NODE_ENV}`);
  });
}

startServer();
