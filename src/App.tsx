import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Receipt, Trash2, X, TrendingUp, Clock, CheckCircle2, AlertCircle, ChevronRight, ChevronLeft, Trophy, Flame, Plus, Search, History, Ticket, Check, Minus, Newspaper, Activity, ChevronDown, ChevronUp } from 'lucide-react';

// --- Types ---
type BetType = 'home' | 'away' | 'over' | 'under';

interface Match {
  id: string;
  date?: string;
  time: string;
  home: string;
  away: string;
  isHomeFavorite?: boolean;
  isAwayFavorite?: boolean;
  hdp: string;
  homeOdds: number;
  awayOdds: number;
  ou: string;
  overOdds: number;
  underOdds: number;
  isLive?: boolean;
  isFinished?: boolean;
  score?: string;
  minute?: string | number;
}

interface League {
  id: string;
  name: string;
  country: string;
  matches: Match[];
}

interface SelectedBet {
  matchId: string;
  match: Match;
  type: BetType;
  odds: number;
  selection: string;
  market: string;
}

interface BetHistoryItem {
  id: string;
  date: string;
  bets: SelectedBet[];
  stake: string;
  totalOdds: string;
  potentialWin: string;
}

// --- Mock Data (90s Classic Teams) ---
const LEAGUES: League[] = [
  {
    id: "l1",
    name: "พรีเมียร์ลีก อังกฤษ",
    country: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    matches: [
      { id: "m1", time: "21:00", home: "แมนเชสเตอร์ ยูไนเต็ด", away: "อาร์เซน่อล", hdp: "0.5", homeOdds: 1.95, awayOdds: 1.85, ou: "2.5", overOdds: 1.90, underOdds: 1.90, isLive: true, score: "1 - 0", minute: "45'" },
      { id: "m2", time: "21:00", home: "แบล็คเบิร์น โรเวอร์ส", away: "นิวคาสเซิ่ล", hdp: "0", homeOdds: 1.90, awayOdds: 1.90, ou: "2.5/3", overOdds: 2.05, underOdds: 1.75 },
      { id: "m3", time: "23:30", home: "ลิเวอร์พูล", away: "ลีดส์ ยูไนเต็ด", hdp: "0.5/1", homeOdds: 1.80, awayOdds: 2.05, ou: "2.5", overOdds: 1.85, underOdds: 1.95 },
    ]
  },
  {
    id: "l2",
    name: "กัลโช่ เซเรีย อา อิตาลี",
    country: "🇮🇹",
    matches: [
      { id: "m4", time: "01:45", home: "ปาร์ม่า", away: "ยูเวนตุส", hdp: "-0.5", homeOdds: 2.10, awayOdds: 1.75, ou: "2", overOdds: 1.80, underOdds: 2.00, isFinished: true, score: "2 - 1" },
      { id: "m5", time: "20:00", home: "เอซี มิลาน", away: "อินเตอร์ มิลาน", hdp: "0", homeOdds: 1.85, awayOdds: 1.85, ou: "2.5", overOdds: 1.95, underOdds: 1.85 },
      { id: "m6", time: "20:00", home: "ฟิออเรนติน่า", away: "ลาซิโอ", hdp: "0.5", homeOdds: 1.95, awayOdds: 1.95, ou: "2.5", overOdds: 1.90, underOdds: 1.90 },
    ]
  },
  {
    id: "l3",
    name: "ลาลีกา สเปน",
    country: "🇪🇸",
    matches: [
      { id: "m7", time: "02:00", home: "บาร์เซโลน่า", away: "เรอัล มาดริด", hdp: "0.5", homeOdds: 1.85, awayOdds: 2.05, ou: "3", overOdds: 1.95, underOdds: 1.85 },
      { id: "m8", time: "22:00", home: "เดปอร์ติโบ ลา กอรุนญ่า", away: "บาเลนเซีย", hdp: "0", homeOdds: 1.90, awayOdds: 1.90, ou: "2.5", overOdds: 2.00, underOdds: 1.80 },
    ]
  }
];

const NEWS_TICKER = [
  "🔥 ด่วน! โรนัลโด้ (R9) ย้ายซบ อินเตอร์ มิลาน ด้วยค่าตัวสถิติโลก",
  "⚽️ แมนฯ ยูไนเต็ด คว้าทริปเปิ้ลแชมป์สุดยิ่งใหญ่",
  "👟 เดวิด เบ็คแฮม เปิดตัวรองเท้าสตั๊ด Predator รุ่นใหม่",
  "🏆 ปาร์ม่า ผงาดคว้าแชมป์ ยูฟ่า คัพ",
  "⭐️ อลัน เชียเรอร์ ซัดแฮตทริกพานิวคาสเซิ่ลถล่มคู่แข่ง"
];

// --- Components ---

const RedMarker = () => (
  <motion.svg 
    className="absolute inset-0 w-full h-full pointer-events-none text-red-500 z-10" 
    viewBox="0 0 100 100" 
    preserveAspectRatio="none"
    initial={{ scale: 0.8, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    exit={{ scale: 1.1, opacity: 0 }}
    transition={{ duration: 0.2, ease: "easeOut" }}
  >
    <motion.path
      d="M 10,50 C 10,20 40,10 70,15 C 90,20 95,40 90,70 C 80,95 30,95 15,80 C 5,65 5,40 20,25"
      fill="none"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="round"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 0.8 }}
      transition={{ duration: 0.4, ease: "easeOut", delay: 0.1 }}
    />
  </motion.svg>
);

function OddsDisplay({ value }: { value: number }) {
  const prevValue = useRef(value);
  const [flashClass, setFlashClass] = useState<string | null>(null);

  useEffect(() => {
    if (value > prevValue.current) {
      setFlashClass('bg-green-500 text-white scale-110 shadow-[0_0_15px_rgba(34,197,94,0.8)] z-10 animate-pulse');
    } else if (value < prevValue.current) {
      setFlashClass('bg-red-500 text-white scale-110 shadow-[0_0_15px_rgba(239,68,68,0.8)] z-10 animate-pulse');
    }
    
    prevValue.current = value;
    
    const timer = setTimeout(() => {
      setFlashClass(null);
    }, 1500);
    
    return () => clearTimeout(timer);
  }, [value]);

  const isNegative = value < 0;
  const textColor = isNegative ? 'text-red-500' : 'text-green-400';

  return (
    <span className={`font-mono font-bold text-base px-1.5 py-0.5 rounded transition-all duration-300 inline-block relative ${flashClass ? flashClass : textColor}`}>
      {value.toFixed(2)}
    </span>
  );
}

function LiveScoreDisplay({ score, className = "" }: { score: string | number, className?: string }) {
  const prevScore = useRef(score);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (score !== prevScore.current) {
      setFlash(true);
      prevScore.current = score;
      const timer = setTimeout(() => setFlash(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [score]);

  return (
    <span className={`${className} transition-all duration-500 ${flash ? 'bg-yellow-400 text-slate-900 px-1 rounded scale-110 inline-block' : ''}`}>
      {score}
    </span>
  );
}

export default function App() {
  const [leagues, setLeagues] = useState<League[]>(LEAGUES);
  const [bets, setBets] = useState<SelectedBet[]>([]);
  const [betHistory, setBetHistory] = useState<any[]>([]);
  const [isSlipOpen, setIsSlipOpen] = useState(false);
  const [isDesktopSlipOpen, setIsDesktopSlipOpen] = useState(true);
  const [stake, setStake] = useState<string>("100");
  const [tickerText, setTickerText] = useState("");
  const [dateFilter, setDateFilter] = useState<string>("ทั้งหมด");
  const [statusFilter, setStatusFilter] = useState<string>("ทั้งหมด");
  const [selectedMatchDetails, setSelectedMatchDetails] = useState<Match | null>(null);

  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toLocaleTimeString('th-TH'));

  // Helper functions for date filtering
  const getTodayDateStr = () => {
    const today = new Date();
    return `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`;
  };

  const getTomorrowDateStr = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return `${tomorrow.getFullYear()}${String(tomorrow.getMonth() + 1).padStart(2, '0')}${String(tomorrow.getDate()).padStart(2, '0')}`;
  };

  const todayStr = getTodayDateStr();
  const tomorrowStr = getTomorrowDateStr();

  // Filter leagues and matches based on selected filters
  const filteredLeagues = leagues.map(league => {
    const filteredMatches = league.matches.filter(match => {
      // Date Filter Logic
      // If match.date is undefined, we assume it's today (for mock data)
      const matchDate = match.date || todayStr;
      
      let passDate = true;
      if (dateFilter === "วันนี้") {
        passDate = matchDate === todayStr;
      } else if (dateFilter === "พรุ่งนี้") {
        passDate = matchDate === tomorrowStr;
      }

      // Status Filter Logic
      let passStatus = true;
      if (statusFilter === "กำลังแข่ง") {
        passStatus = !!match.isLive;
      } else if (statusFilter === "จบแล้ว") {
        passStatus = !!match.isFinished;
      } else if (statusFilter === "ยังไม่แข่ง") {
        passStatus = !match.isLive && !match.isFinished;
      }

      return passDate && passStatus;
    });

    return { ...league, matches: filteredMatches };
  }).filter(league => league.matches.length > 0);

  // Update selected match details if it changes in the background (via WebSocket)
  useEffect(() => {
    if (selectedMatchDetails) {
      for (const league of leagues) {
        const updatedMatch = league.matches.find(m => m.id === selectedMatchDetails.id);
        if (updatedMatch) {
          if (
            updatedMatch.score !== selectedMatchDetails.score || 
            updatedMatch.minute !== selectedMatchDetails.minute ||
            updatedMatch.homeOdds !== selectedMatchDetails.homeOdds ||
            updatedMatch.awayOdds !== selectedMatchDetails.awayOdds ||
            updatedMatch.overOdds !== selectedMatchDetails.overOdds ||
            updatedMatch.underOdds !== selectedMatchDetails.underOdds
          ) {
            setSelectedMatchDetails(updatedMatch);
          }
          break;
        }
      }
    }
  }, [leagues, selectedMatchDetails]);

  useEffect(() => {
    setTickerText(NEWS_TICKER.join("  |  "));

    // WebSocket Connection
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    // Use environment variable if provided (for separate frontend/backend hosting), otherwise use current host
    const backendUrl = (import.meta as any).env.VITE_BACKEND_URL;
    const wsUrl = backendUrl 
      ? backendUrl.replace(/^http/, 'ws') 
      : `${protocol}//${window.location.host}`;
    
    const apiUrl = backendUrl || '';

    // Initial fetch
    fetch(`${apiUrl}/api/initial-state`)
      .then(res => res.json())
      .then(data => {
        if (data.liveMatches) {
          // Handle live matches if needed (they are currently in leagues)
        }
        if (data.apiLeagues) {
          setLeagues(prevLeagues => {
            const updatedIds = data.apiLeagues.map((l: any) => l.id);
            const filtered = prevLeagues.filter(l => !updatedIds.includes(l.id));
            return [...data.apiLeagues, ...filtered];
          });
        }
      })
      .catch(err => console.error("Initial fetch error:", err));

    let ws: WebSocket;
    let reconnectTimer: NodeJS.Timeout;

    const connect = () => {
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log("WebSocket connected");
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'INIT' || message.type === 'UPDATE' || message.type === 'API_LEAGUES') {
            setLastUpdated(new Date().toLocaleTimeString('th-TH'));
          }
          
          if (message.type === 'INIT' || message.type === 'UPDATE') {
            const liveUpdates = message.data;
            const updateMap = new Map(liveUpdates.map((u: any) => [u.id, u]));
            
            setLeagues(prevLeagues => prevLeagues.map(league => {
              // Check if any match in this league needs an update
              const hasUpdate = league.matches.some(match => updateMap.has(match.id));
              if (!hasUpdate) return league;

              return {
                ...league,
                matches: league.matches.map(match => {
                  const update: any = updateMap.get(match.id);
                  if (update) {
                    return { 
                      ...match, 
                      score: update.score !== undefined ? update.score : match.score, 
                      minute: update.minute !== undefined ? update.minute : match.minute,
                      isLive: update.isLive !== undefined ? update.isLive : match.isLive,
                      isFinished: update.isFinished !== undefined ? update.isFinished : match.isFinished,
                      homeOdds: update.homeOdds || match.homeOdds,
                      awayOdds: update.awayOdds || match.awayOdds,
                      overOdds: update.overOdds || match.overOdds,
                      underOdds: update.underOdds || match.underOdds
                    };
                  }
                  return match;
                })
              };
            }));
          } else if (message.type === 'API_LEAGUES') {
            const apiLeagues = message.data;
            setLeagues(prevLeagues => {
              // Remove existing API leagues that are being updated
              const updatedIds = apiLeagues.map((l: any) => l.id);
              const filtered = prevLeagues.filter(l => !updatedIds.includes(l.id));
              return [...apiLeagues, ...filtered];
            });
          }
        } catch (err) {
          console.error("WebSocket message error:", err);
        }
      };

      ws.onclose = () => {
        console.log("WebSocket disconnected, reconnecting...");
        reconnectTimer = setTimeout(connect, 3000);
      };

      ws.onerror = (err) => {
        console.error("WebSocket error:", err);
        ws.close();
      };
    };

    connect();

    return () => {
      if (ws) ws.close();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, []);

  const handleBetClick = (match: Match, type: BetType, odds: number, selection: string, market: string) => {
    setBets(prev => {
      // Remove existing bet for this match if any
      const filtered = prev.filter(b => b.matchId !== match.id);
      
      // If clicking the same bet, just remove it (toggle off)
      const existingBet = prev.find(b => b.matchId === match.id && b.type === type);
      if (existingBet) {
        return filtered;
      }
      
      // Add new bet
      return [...filtered, { matchId: match.id, match, type, odds, selection, market }];
    });
    setIsSlipOpen(true);
  };

  const removeBet = (matchId: string) => {
    setBets(prev => prev.filter(b => b.matchId !== matchId));
  };

  const clearAllBets = () => {
    setBets([]);
  };

  const isSelected = (matchId: string, type: BetType) => {
    return bets.some(b => b.matchId === matchId && b.type === type);
  };

  const totalOdds = bets.reduce((acc, bet) => acc * bet.odds, 1).toFixed(2);
  const potentialWin = (parseFloat(stake || "0") * parseFloat(totalOdds)).toFixed(2);

  return (
    <div className="min-h-screen pb-32 md:pb-0 relative">
      <div className="scanlines"></div>
      
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-red-600 rounded flex items-center justify-center transform -skew-x-12">
              <span className="font-mono font-bold text-xl text-white italic">90s</span>
            </div>
            <h1 className="text-2xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-yellow-500 italic">
              RETRO<span className="text-white">BET</span>
            </h1>
          </div>
          
          <div className="hidden md:flex items-center gap-4 text-sm font-mono text-slate-400">
            <div className="flex items-center gap-1 text-xs text-slate-500 italic">อัพเดตล่าสุด: {lastUpdated}</div>
            <div className="flex items-center gap-1"><Clock size={16} /> {new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</div>
            <div className="px-3 py-1 bg-slate-800 rounded text-green-400 border border-slate-700">เครดิต: 10,000 ฿</div>
            <button 
              onClick={() => setIsDesktopSlipOpen(!isDesktopSlipOpen)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded transition-colors ${isDesktopSlipOpen ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
            >
              <Receipt size={16} />
              บิลสเต็ป
              {bets.length > 0 && (
                <span className={`text-xs font-bold px-1.5 rounded-full ${isDesktopSlipOpen ? 'bg-white text-red-600' : 'bg-red-600 text-white'}`}>
                  {bets.length}
                </span>
              )}
            </button>
          </div>
        </div>
        
        {/* News Ticker */}
        <div className="bg-red-600 text-white text-sm py-1 overflow-hidden flex items-center">
          <div className="px-4 font-bold bg-red-700 z-10 h-full flex items-center whitespace-nowrap">ข่าวล่าสุด</div>
          <div className="flex-1 overflow-hidden relative h-6">
            <motion.div 
              className="absolute whitespace-nowrap font-mono"
              animate={{ x: ["100%", "-100%"] }}
              transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
            >
              {tickerText}
            </motion.div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 flex">
        {/* Left Content - Matches */}
        <div className="flex-1 space-y-8 min-w-0">
          
          {/* Filters */}
          <div className="space-y-3">
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide snap-x">
              <span className="text-slate-400 text-sm py-2 px-2 shrink-0">วันที่:</span>
              {['ทั้งหมด', 'วันนี้', 'พรุ่งนี้'].map((filter) => (
                <button 
                  key={filter}
                  onClick={() => setDateFilter(filter)}
                  className={`px-4 py-1.5 text-sm rounded-full font-medium whitespace-nowrap transition-all snap-start ${
                    dateFilter === filter 
                      ? 'bg-red-600 text-white shadow-[0_0_10px_rgba(220,38,38,0.5)]' 
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide snap-x">
              <span className="text-slate-400 text-sm py-2 px-2 shrink-0">สถานะ:</span>
              {['ทั้งหมด', 'กำลังแข่ง', 'ยังไม่แข่ง', 'จบแล้ว'].map((filter) => (
                <button 
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`px-4 py-1.5 text-sm rounded-full font-medium whitespace-nowrap transition-all snap-start ${
                    statusFilter === filter 
                      ? 'bg-blue-600 text-white shadow-[0_0_10px_rgba(37,99,235,0.5)]' 
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {filteredLeagues.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Search size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg">ไม่พบการแข่งขันที่ตรงกับเงื่อนไข</p>
            </div>
          ) : (
            filteredLeagues.map(league => (
              <div key={league.id} className="space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-700">
                  <span className="text-xl">{league.country}</span>
                  <h2 className="text-lg font-semibold text-yellow-400">{league.name}</h2>
                </div>

              <div className="space-y-2">
                {/* Table Header */}
                <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 text-xs text-slate-400 font-mono uppercase tracking-wider bg-slate-800/50 rounded">
                  <div className="col-span-1">เวลา</div>
                  <div className="col-span-5">ทีมแข่งขัน</div>
                  <div className="col-span-3 text-center">แฮนดิแคป (HDP)</div>
                  <div className="col-span-3 text-center">สูง/ต่ำ (O/U)</div>
                </div>

                {/* Match Cards */}
                {league.matches.map(match => (
                  <div key={match.id} className={`bg-slate-800/80 border border-slate-700 rounded-lg overflow-hidden transition-colors ${match.isFinished ? 'opacity-60 grayscale' : 'hover:border-slate-600'}`}>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-0 md:gap-4 p-0 md:p-4 items-center">
                      
                      {/* Time & Teams */}
                      <div 
                        className="col-span-1 md:col-span-6 flex flex-col md:flex-row gap-3 p-3 md:p-0 border-b border-slate-700 md:border-0 cursor-pointer hover:bg-slate-700/50 transition-colors rounded"
                        onClick={() => setSelectedMatchDetails(match)}
                      >
                        <div className="flex items-center justify-between md:justify-start md:w-24 shrink-0 font-mono text-slate-400">
                          <div className="flex flex-col">
                            {match.isFinished ? (
                              <span className="text-slate-500 font-bold bg-slate-800 px-2 py-0.5 rounded text-xs w-fit">FT</span>
                            ) : match.isLive ? (
                              <div className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-1.5">
                                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_5px_rgba(239,68,68,0.8)]"></div>
                                  <span className="text-red-500 font-bold text-xs">LIVE</span>
                                </div>
                                {match.minute !== 'LIVE' && match.minute !== '' && (
                                  <span className="text-red-400 text-sm font-bold ml-3.5 italic">
                                    {match.minute !== undefined && match.minute !== null && !String(match.minute).includes("'") && !['HT', 'FT', 'จบ', 'LIVE'].some(term => String(match.minute).toUpperCase().includes(term)) ? `${match.minute}'` : match.minute}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-sm">{match.time}</span>
                            )}
                            {match.date && match.date !== todayStr && (
                              <span className="text-[10px] text-slate-500">
                                {match.date.slice(6, 8)}/{match.date.slice(4, 6)}
                              </span>
                            )}
                          </div>
                          {(match.isLive || match.isFinished) && <LiveScoreDisplay score={match.score || ''} className="md:hidden font-bold text-white text-lg" />}
                        </div>
                        
                        <div className="flex-1 space-y-2">
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <img 
                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(match.home)}&background=random&color=fff&rounded=true&bold=true&size=24`} 
                                alt={match.home}
                                className="w-5 h-5 md:w-6 md:h-6 rounded-full shadow-sm"
                                referrerPolicy="no-referrer"
                              />
                              <span className={`font-medium ${match.isHomeFavorite ? 'text-red-500' : 'text-white'}`}>{match.home}</span>
                            </div>
                            {(match.isLive || match.isFinished) && <LiveScoreDisplay score={match.score?.split('-')[0]?.trim() || ''} className="hidden md:block font-mono font-bold text-lg text-yellow-400" />}
                          </div>
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <img 
                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(match.away)}&background=random&color=fff&rounded=true&bold=true&size=24`} 
                                alt={match.away}
                                className="w-5 h-5 md:w-6 md:h-6 rounded-full shadow-sm"
                                referrerPolicy="no-referrer"
                              />
                              <span className={`font-medium ${match.isAwayFavorite ? 'text-red-500' : 'text-white'}`}>{match.away}</span>
                            </div>
                            {(match.isLive || match.isFinished) && <LiveScoreDisplay score={match.score?.split('-')[1]?.trim() || ''} className="hidden md:block font-mono font-bold text-lg text-yellow-400" />}
                          </div>
                        </div>
                      </div>

                      {/* Odds Grid */}
                      <div className={`col-span-1 md:col-span-6 grid ${match.ou ? 'grid-cols-2' : 'grid-cols-1'} gap-px bg-slate-700 p-px md:rounded overflow-hidden`}>
                        
                        {/* HDP */}
                        <div className="bg-slate-800 flex flex-col justify-center">
                          <div className="text-center py-1 bg-slate-900/50 text-xs text-slate-400 font-mono border-b border-slate-700">แฮนดิแคป (เต็มเวลา) {match.hdp}</div>
                          <div className="grid grid-cols-2 gap-px bg-slate-700">
                            <motion.button 
                              onClick={() => handleBetClick(match, 'home', match.homeOdds, match.home, `HDP ${match.hdp}`)}
                              disabled={match.isFinished}
                              animate={isSelected(match.id, 'home') ? { scale: 1.03, zIndex: 10, boxShadow: "0px 0px 15px rgba(239,68,68,0.3)" } : { scale: 1, zIndex: 1, boxShadow: "0px 0px 0px rgba(239,68,68,0)" }}
                              className={`relative p-2 disabled:hover:bg-slate-800 disabled:cursor-not-allowed transition-colors flex flex-col items-center justify-center group ${isSelected(match.id, 'home') ? 'bg-slate-700' : 'bg-slate-800 hover:bg-slate-700'}`}
                            >
                              <span className="text-xs text-slate-400 group-hover:text-white transition-colors mb-1">เจ้าบ้าน</span>
                              <div className="flex items-center justify-center gap-1 w-full bg-slate-900/80 py-1 rounded border border-slate-700 group-hover:border-red-500/50 transition-colors">
                                <span className="text-[10px] text-slate-400 group-hover:text-slate-300">เดิมพัน</span>
                                <OddsDisplay value={match.homeOdds} />
                              </div>
                              <AnimatePresence>
                                {isSelected(match.id, 'home') && <RedMarker />}
                              </AnimatePresence>
                            </motion.button>
                            <motion.button 
                              onClick={() => handleBetClick(match, 'away', match.awayOdds, match.away, `HDP ${match.hdp}`)}
                              disabled={match.isFinished}
                              animate={isSelected(match.id, 'away') ? { scale: 1.03, zIndex: 10, boxShadow: "0px 0px 15px rgba(239,68,68,0.3)" } : { scale: 1, zIndex: 1, boxShadow: "0px 0px 0px rgba(239,68,68,0)" }}
                              className={`relative p-2 disabled:hover:bg-slate-800 disabled:cursor-not-allowed transition-colors flex flex-col items-center justify-center group ${isSelected(match.id, 'away') ? 'bg-slate-700' : 'bg-slate-800 hover:bg-slate-700'}`}
                            >
                              <span className="text-xs text-slate-400 group-hover:text-white transition-colors mb-1">ทีมเยือน</span>
                              <div className="flex items-center justify-center gap-1 w-full bg-slate-900/80 py-1 rounded border border-slate-700 group-hover:border-red-500/50 transition-colors">
                                <span className="text-[10px] text-slate-400 group-hover:text-slate-300">เดิมพัน</span>
                                <OddsDisplay value={match.awayOdds} />
                              </div>
                              <AnimatePresence>
                                {isSelected(match.id, 'away') && <RedMarker />}
                              </AnimatePresence>
                            </motion.button>
                          </div>
                        </div>

                        {/* O/U */}
                        {match.ou && (
                          <div className="bg-slate-800 flex flex-col justify-center">
                            <div className="text-center py-1 bg-slate-900/50 text-xs text-slate-400 font-mono border-b border-slate-700">สูง/ต่ำ (เต็มเวลา) {match.ou}</div>
                            <div className="grid grid-cols-2 gap-px bg-slate-700">
                              <motion.button 
                                onClick={() => handleBetClick(match, 'over', match.overOdds, 'สูง (Over)', `O/U ${match.ou}`)}
                                disabled={match.isFinished}
                                animate={isSelected(match.id, 'over') ? { scale: 1.03, zIndex: 10, boxShadow: "0px 0px 15px rgba(239,68,68,0.3)" } : { scale: 1, zIndex: 1, boxShadow: "0px 0px 0px rgba(239,68,68,0)" }}
                                className={`relative p-2 disabled:hover:bg-slate-800 disabled:cursor-not-allowed transition-colors flex flex-col items-center justify-center group ${isSelected(match.id, 'over') ? 'bg-slate-700' : 'bg-slate-800 hover:bg-slate-700'}`}
                              >
                                <span className="text-xs text-slate-400 group-hover:text-white transition-colors mb-1">สูง</span>
                                <div className="flex items-center justify-center gap-1 w-full bg-slate-900/80 py-1 rounded border border-slate-700 group-hover:border-red-500/50 transition-colors">
                                  <span className="text-[10px] text-slate-400 group-hover:text-slate-300">เดิมพัน</span>
                                  <OddsDisplay value={match.overOdds} />
                                </div>
                                <AnimatePresence>
                                  {isSelected(match.id, 'over') && <RedMarker />}
                                </AnimatePresence>
                              </motion.button>
                              <motion.button 
                                onClick={() => handleBetClick(match, 'under', match.underOdds, 'ต่ำ (Under)', `O/U ${match.ou}`)}
                                disabled={match.isFinished}
                                animate={isSelected(match.id, 'under') ? { scale: 1.03, zIndex: 10, boxShadow: "0px 0px 15px rgba(239,68,68,0.3)" } : { scale: 1, zIndex: 1, boxShadow: "0px 0px 0px rgba(239,68,68,0)" }}
                                className={`relative p-2 disabled:hover:bg-slate-800 disabled:cursor-not-allowed transition-colors flex flex-col items-center justify-center group ${isSelected(match.id, 'under') ? 'bg-slate-700' : 'bg-slate-800 hover:bg-slate-700'}`}
                              >
                                <span className="text-xs text-slate-400 group-hover:text-white transition-colors mb-1">ต่ำ</span>
                                <div className="flex items-center justify-center gap-1 w-full bg-slate-900/80 py-1 rounded border border-slate-700 group-hover:border-red-500/50 transition-colors">
                                  <span className="text-[10px] text-slate-400 group-hover:text-slate-300">เดิมพัน</span>
                                  <OddsDisplay value={match.underOdds} />
                                </div>
                                <AnimatePresence>
                                  {isSelected(match.id, 'under') && <RedMarker />}
                                </AnimatePresence>
                              </motion.button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            ))
          )}
        </div>

        {/* Right Content - Bet Slip (Desktop) */}
        <AnimatePresence initial={false}>
          {isDesktopSlipOpen && (
            <motion.div 
              initial={{ width: 0, opacity: 0, marginLeft: 0 }}
              animate={{ width: 320, opacity: 1, marginLeft: "1.5rem" }}
              exit={{ width: 0, opacity: 0, marginLeft: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="hidden md:block shrink-0 overflow-hidden"
            >
              <div className="sticky top-24 w-80">
                <BetSlip 
                  bets={bets} 
                  removeBet={removeBet} 
                  clearAllBets={clearAllBets}
                  stake={stake} 
                  setStake={setStake} 
                  totalOdds={totalOdds} 
                  potentialWin={potentialWin} 
                  betHistory={betHistory}
                  setBetHistory={setBetHistory}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Bet Slip Toggle */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 p-4 bg-slate-900 border-t border-slate-800 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Receipt className="text-slate-300" />
            {bets.length > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {bets.length}
              </span>
            )}
          </div>
          <div>
            <div className="text-sm text-slate-400">บิลสเต็ป</div>
            <div className="font-mono text-green-400 font-bold">@ {bets.length > 0 ? totalOdds : '0.00'}</div>
          </div>
        </div>
        <button 
          onClick={() => setIsSlipOpen(true)}
          className="px-6 py-2 bg-red-600 text-white rounded font-bold shadow-[0_0_10px_rgba(220,38,38,0.5)]"
        >
          เปิดบิล
        </button>
      </div>

      {/* Mobile Bet Slip Modal */}
      <AnimatePresence>
        {isSlipOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSlipOpen(false)}
              className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex flex-col justify-end"
            >
              <div className="flex justify-end p-2 pointer-events-none">
                <button onClick={() => setIsSlipOpen(false)} className="p-2 bg-slate-800 rounded-full text-white pointer-events-auto shadow-lg">
                  <X size={20} />
                </button>
              </div>
              <div className="pointer-events-auto">
                <BetSlip 
                  bets={bets} 
                  removeBet={removeBet} 
                  clearAllBets={clearAllBets}
                  stake={stake} 
                  setStake={setStake} 
                  totalOdds={totalOdds} 
                  potentialWin={potentialWin} 
                  betHistory={betHistory}
                  setBetHistory={setBetHistory}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Match Details Modal */}
      <AnimatePresence>
        {selectedMatchDetails && (
          <MatchDetailsModal 
            match={selectedMatchDetails} 
            onClose={() => setSelectedMatchDetails(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- BetSlip Component ---
function BetSlip({ bets, removeBet, clearAllBets, stake, setStake, totalOdds, potentialWin, betHistory, setBetHistory }: any) {
  const [showSuccess, setShowSuccess] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState<'current' | 'history'>('current');
  const [selectedHistory, setSelectedHistory] = useState<BetHistoryItem | null>(null);
  const [isBetsCollapsed, setIsBetsCollapsed] = useState(false);

  const handleSubmit = () => {
    const newHistoryItem: BetHistoryItem = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleDateString('th-TH') + ' ' + new Date().toLocaleTimeString('th-TH'),
      bets: [...bets],
      stake,
      totalOdds,
      potentialWin
    };
    
    setBetHistory([newHistoryItem, ...betHistory]);
    setShowSuccess(true);
    
    setTimeout(() => {
      setShowSuccess(false);
      clearAllBets();
      setStake("100");
      setActiveTab('history');
    }, 2000);
  };

  return (
    <div 
      className="bg-[#fef08a] text-slate-900 rounded-t-2xl md:rounded shadow-2xl relative pt-4 pb-6 px-4 font-mono paper-texture overflow-hidden flex flex-col max-h-[85vh] md:max-h-[calc(100vh-8rem)]"
      style={{ backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, rgba(0,0,0,0.04) 28px)' }}
    >
      <div className="receipt-top z-10"></div>
      
      {/* Success Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="absolute inset-0 z-50 bg-[#fef08a]/90 backdrop-blur-sm flex flex-col items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 10 }}
              className="text-green-600 mb-4"
            >
              <CheckCircle2 size={64} />
            </motion.div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2 font-sans">ส่งบิลสำเร็จ!</h2>
            <p className="text-sm text-slate-600">ขอให้โชคดี</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirm Overlay */}
      <AnimatePresence>
        {showConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm"
            >
              <h3 className="text-xl font-bold text-slate-800 mb-4 text-center">
                Confirm Bet
              </h3>
              <div className="space-y-3 mb-6 text-sm text-slate-600">
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span>Total Odds:</span>
                  <span className="font-bold text-slate-800">{totalOdds}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span>Stake:</span>
                  <span className="font-bold text-slate-800">{stake} ฿</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="font-bold text-slate-800">Potential Win:</span>
                  <span className="font-bold text-green-600 text-lg">{potentialWin} ฿</span>
                </div>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-2.5 rounded transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    setShowConfirm(false);
                    handleSubmit();
                  }}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded transition-colors"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Watermark Logo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 rounded">
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.05]">
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-64 h-64 -rotate-12">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </div>
      </div>

      <div className="relative z-10 flex flex-col flex-1 min-h-0">
        <div className="text-center border-b-2 border-dashed border-slate-400 pb-4 mb-4 shrink-0">
          <h3 className="text-xl font-bold tracking-widest uppercase">ใบเสร็จรับเงิน</h3>
          <p className="text-xs text-slate-600 mt-1">STAR SOCCER BETTING</p>
          <p className="text-xs text-slate-600">{new Date().toLocaleDateString('th-TH')} {new Date().toLocaleTimeString('th-TH')}</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4 shrink-0">
          <button 
            onClick={() => { setActiveTab('current'); setSelectedHistory(null); }} 
            className={`flex-1 py-1.5 text-sm font-bold rounded border border-slate-400 transition-colors ${activeTab === 'current' ? 'bg-slate-800 text-white' : 'bg-transparent text-slate-700 hover:bg-slate-200'}`}
          >
            บิลปัจจุบัน
          </button>
          <button 
            onClick={() => { setActiveTab('history'); setSelectedHistory(null); }} 
            className={`flex-1 py-1.5 text-sm font-bold rounded border border-slate-400 transition-colors ${activeTab === 'history' ? 'bg-slate-800 text-white' : 'bg-transparent text-slate-700 hover:bg-slate-200'}`}
          >
            ประวัติ ({betHistory?.length || 0})
          </button>
        </div>

        <div className="overflow-y-auto flex-1 pr-1 scrollbar-hide">
          {activeTab === 'current' ? (
            <>
              {bets.length === 0 ? (
                <div className="py-12 text-center text-slate-500 flex flex-col items-center justify-center h-full">
                  <div className="relative mb-4">
                    <div className="absolute inset-0 bg-slate-400 rounded-full animate-ping opacity-20"></div>
                    <div className="bg-slate-200 p-4 rounded-full relative z-10 border-2 border-slate-300">
                      <Ticket size={48} className="text-slate-400 -rotate-12" />
                    </div>
                    <div className="absolute -top-2 -right-2 bg-white rounded-full p-1.5 shadow-sm border border-slate-300 z-20">
                      <Plus size={16} className="text-slate-500" />
                    </div>
                  </div>
                  <h4 className="font-bold text-slate-700 text-lg mb-1">ยังไม่มีรายการกาบอล</h4>
                  <p className="text-xs text-slate-500 max-w-[200px] leading-relaxed">
                    เลือกคู่บอลที่สนใจจากรายการด้านซ้ายเพื่อเริ่มจัดสเต็ปของคุณ
                  </p>
                </div>
              ) : (
                <div className="space-y-4 mb-6">
                  <button 
                    onClick={handleSubmit}
                    disabled={bets.length === 0 || !stake || parseFloat(stake) <= 0}
                    className="w-full bg-red-600 hover:bg-red-700 disabled:bg-slate-400 text-white font-sans font-bold text-sm py-2 rounded shadow-md transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={16} /> เดิมพันทั้งหมด
                  </button>

                  <div 
                    className="flex justify-between items-center text-sm font-bold border-b border-slate-400 pb-2 cursor-pointer hover:bg-black/5 p-1 rounded transition-colors"
                    onClick={() => setIsBetsCollapsed(!isBetsCollapsed)}
                  >
                    <div className="flex items-center gap-2">
                      <span>สเต็ป {bets.length}</span>
                      {isBetsCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={(e) => { e.stopPropagation(); clearAllBets(); }}
                        className="text-xs text-red-600 hover:text-red-800 flex items-center gap-1 transition-colors bg-white/50 px-2 py-1 rounded"
                      >
                        <Trash2 size={12} /> ล้างทั้งหมด
                      </button>
                      <span>ราคา</span>
                    </div>
                  </div>
                  
                  <AnimatePresence initial={false}>
                    {!isBetsCollapsed && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        {bets.map((bet: SelectedBet) => (
                          <motion.div 
                            key={bet.matchId}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="relative border-b border-dashed border-slate-300 pb-3 pt-2"
                          >
                            <button 
                              onClick={() => removeBet(bet.matchId)}
                              className="absolute -left-2 top-1 text-red-500 hover:text-red-700 bg-[#fef08a] p-1 z-20 rounded-full"
                            >
                              <X size={16} />
                            </button>
                            <div className="pl-5">
                              <div className="text-xs text-slate-600 truncate">{bet.match.home} vs {bet.match.away}</div>
                              <div className="flex justify-between items-end mt-1">
                                <div>
                                  <div className="font-bold text-sm text-red-700 flex items-center gap-1">
                                    <CheckCircle2 size={14} /> {bet.selection}
                                  </div>
                                  <div className="text-xs text-slate-500">{bet.market}</div>
                                </div>
                                <div className="font-bold text-lg">{bet.odds.toFixed(2)}</div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </>
          ) : selectedHistory ? (
            <div className="space-y-4">
              <button 
                onClick={() => setSelectedHistory(null)}
                className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900 font-bold mb-2"
              >
                <ChevronLeft size={16} /> กลับไปหน้าประวัติ
              </button>
              
              <div className="bg-white/50 p-3 rounded border border-slate-300 space-y-2">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>รหัสบิล: #{selectedHistory.id}</span>
                  <span>{selectedHistory.date}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-300 pb-2">
                  <span className="font-bold">สเต็ป {selectedHistory.bets.length}</span>
                  <span className="font-bold text-green-700">@{selectedHistory.totalOdds}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>เงินเดิมพัน:</span>
                  <span className="font-bold">{selectedHistory.stake} ฿</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>จ่ายสูงสุด:</span>
                  <span className="font-bold text-red-600">{selectedHistory.potentialWin} ฿</span>
                </div>
              </div>

              <div className="space-y-3 mt-4">
                {selectedHistory.bets.map((bet: SelectedBet, idx: number) => (
                  <div key={idx} className="border-b border-dashed border-slate-300 pb-3">
                    <div className="text-xs text-slate-600 truncate">{bet.match.home} vs {bet.match.away}</div>
                    <div className="flex justify-between items-end mt-1">
                      <div>
                        <div className="font-bold text-sm text-red-700 flex items-center gap-1">
                          <CheckCircle2 size={14} /> {bet.selection}
                        </div>
                        <div className="text-xs text-slate-500">{bet.market}</div>
                      </div>
                      <div className="font-bold text-lg">{bet.odds.toFixed(2)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {(!betHistory || betHistory.length === 0) ? (
                <div className="py-12 text-center text-slate-500 flex flex-col items-center justify-center h-full">
                  <div className="relative mb-4">
                    <div className="bg-slate-200 p-4 rounded-full relative z-10 border-2 border-slate-300">
                      <History size={48} className="text-slate-400" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1.5 shadow-sm border border-slate-300 z-20">
                      <Search size={16} className="text-slate-500" />
                    </div>
                  </div>
                  <h4 className="font-bold text-slate-700 text-lg mb-1">ยังไม่มีประวัติการเดิมพัน</h4>
                  <p className="text-xs text-slate-500 max-w-[200px] leading-relaxed">
                    บิลที่คุณส่งแล้วจะมาแสดงอยู่ที่นี่
                  </p>
                </div>
              ) : (
                betHistory.map((item: BetHistoryItem) => (
                  <div 
                    key={item.id} 
                    onClick={() => setSelectedHistory(item)}
                    className="bg-white/60 p-3 rounded border border-slate-400 cursor-pointer hover:bg-white transition-colors"
                  >
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>{item.date}</span>
                      <span>#{item.id}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-sm">สเต็ป {item.bets.length}</span>
                      <span className="font-bold text-green-700">@{item.totalOdds}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-600">เดิมพัน: <span className="font-bold text-slate-900">{item.stake}</span></span>
                      <span className="text-red-600 font-bold">ชนะ: {item.potentialWin}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {activeTab === 'current' && (
          <div className="shrink-0 mt-4">
            <div className="bg-white/50 p-3 rounded border border-slate-300 space-y-3 relative z-10">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold">อัตราจ่ายรวม:</span>
                <span className="text-xl font-bold text-green-700">@{bets.length > 0 ? totalOdds : '0.00'}</span>
              </div>
              
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">จำนวนเงิน (บาท):</label>
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    value={stake}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '' || parseFloat(val) >= 0) {
                        setStake(val);
                      }
                    }}
                    min="0"
                    step="0.01"
                    className="w-full bg-white border border-slate-400 rounded px-3 py-2 text-right font-bold text-lg focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                    placeholder="0.00"
                  />
                </div>
                <div className="grid grid-cols-4 gap-1 mt-2">
                  {['50', '100', '500', '1000'].map(amt => (
                    <button 
                      key={amt}
                      onClick={() => {
                        const currentStake = parseFloat(stake) || 0;
                        setStake((currentStake + parseFloat(amt)).toString());
                      }}
                      className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs py-1 rounded border border-slate-300 transition-colors"
                    >
                      +{amt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-slate-300">
                <span className="text-sm font-bold">จ่ายสูงสุด:</span>
                <span className="text-xl font-bold text-red-600">{bets.length > 0 ? potentialWin : '0.00'}</span>
              </div>
            </div>

            <button 
              onClick={() => setShowConfirm(true)}
              disabled={bets.length === 0 || !stake || parseFloat(stake) <= 0}
              className="w-full mt-4 bg-red-600 hover:bg-red-700 disabled:bg-slate-400 text-white font-sans font-bold text-lg py-3 rounded shadow-md transition-colors flex items-center justify-center gap-2 relative z-10"
            >
              <CheckCircle2 /> ส่งบิลสเต็ป
            </button>
            
            <div className="text-center mt-4 text-[10px] text-slate-500">
              * โปรดตรวจสอบรายการก่อนส่งบิล<br/>
              ** บิลที่ส่งแล้วไม่สามารถยกเลิกได้
            </div>
          </div>
        )}
      </div>

      <div className="receipt-bottom z-10"></div>
    </div>
  );
}

function MatchDetailsModal({ match, onClose }: { match: Match, onClose: () => void }) {
  const [newsData, setNewsData] = useState<any>(null);
  const [loadingNews, setLoadingNews] = useState(true);

  useEffect(() => {
    // Simulate fetching data from a sports news API
    setLoadingNews(true);
    const timer = setTimeout(() => {
      setNewsData({
        homeNews: `${match.home} comes into this match with high confidence. Their key playmaker is fully fit after a minor knock last week. The manager is expected to stick with the 4-3-3 formation that has brought them recent success.`,
        awayNews: `${match.away} is facing some injury concerns in defense. Their starting center-back is doubtful, which might force a tactical reshuffle. They will likely rely on counter-attacks to exploit the spaces.`,
        headToHead: `In their last 5 encounters, ${match.home} has won 3 times, ${match.away} has won once, and there has been 1 draw. The last meeting ended in a thrilling 2-2 draw.`,
        homeFormAnalysis: `Strong home record with 4 wins in the last 5 matches. Attack is firing on all cylinders, averaging 2.5 goals per game.`,
        awayFormAnalysis: `Struggling on the road recently. They have conceded first in 4 of their last 5 away fixtures, making it difficult to secure points.`
      });
      setLoadingNews(false);
    }, 800);

    return () => clearTimeout(timer);
  }, [match.home, match.away]);

  // Mock data generation if not present
  const stats = {
    possession: [54, 46],
    shots: [12, 8],
    shotsOnTarget: [5, 3],
    corners: [6, 4],
    yellowCards: [2, 1],
    redCards: [0, 0]
  };

  const form = {
    home: ['W', 'W', 'D', 'L', 'W'],
    away: ['D', 'L', 'W', 'W', 'D']
  };

  const renderFormIcon = (result: string, isLast: boolean) => {
    const baseClasses = "w-6 h-6 flex items-center justify-center text-white rounded-full shadow-md border-2 group-hover:scale-110 transition-transform relative z-10";
    let icon, colorClasses, title;
    
    switch(result) {
      case 'W':
        icon = <Check size={14} strokeWidth={3} />;
        colorClasses = "bg-green-500 border-green-600";
        title = "ชนะ (Win)";
        break;
      case 'D':
        icon = <Minus size={14} strokeWidth={3} />;
        colorClasses = "bg-slate-500 border-slate-600";
        title = "เสมอ (Draw)";
        break;
      case 'L':
        icon = <X size={14} strokeWidth={3} />;
        colorClasses = "bg-red-500 border-red-600";
        title = "แพ้ (Loss)";
        break;
      default: return null;
    }

    return (
      <div className="group relative flex items-center cursor-help" title={title}>
        <span className={`${baseClasses} ${colorClasses}`}>
          {icon}
        </span>
        {!isLast && <div className="w-2 h-0.5 bg-slate-600 -ml-0.5 relative z-0"></div>}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="bg-slate-800 p-4 flex justify-between items-center border-b border-slate-700">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <TrendingUp className="text-red-500" size={20} />
            สถิติการแข่งขัน
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {/* Score/Teams */}
          <div className="flex justify-between items-center mb-8">
            <div className="text-center flex-1 flex flex-col items-center">
              <img 
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(match.home)}&background=random&color=fff&rounded=true&bold=true&size=64`} 
                alt={match.home}
                className="w-16 h-16 rounded-full shadow-lg mb-3 border-2 border-slate-700"
                referrerPolicy="no-referrer"
              />
              <div className={`text-2xl font-bold mb-2 ${match.isHomeFavorite ? 'text-red-500' : 'text-white'}`}>{match.home}</div>
              <div className="flex justify-center items-center">
                {form.home.map((f, i) => <React.Fragment key={i}>{renderFormIcon(f, i === form.home.length - 1)}</React.Fragment>)}
              </div>
            </div>
            
            <div className="px-6 text-center shrink-0">
              <div className="text-3xl font-mono font-bold text-yellow-400 mb-1">
                <LiveScoreDisplay score={match.score || 'VS'} />
              </div>
              <div className="text-xs text-slate-400 font-mono">
                {match.isFinished ? 'FT' : match.isLive ? <LiveScoreDisplay score={match.minute || ''} /> : match.time}
              </div>
            </div>

            <div className="text-center flex-1 flex flex-col items-center">
              <img 
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(match.away)}&background=random&color=fff&rounded=true&bold=true&size=64`} 
                alt={match.away}
                className="w-16 h-16 rounded-full shadow-lg mb-3 border-2 border-slate-700"
                referrerPolicy="no-referrer"
              />
              <div className={`text-2xl font-bold mb-2 ${match.isAwayFavorite ? 'text-red-500' : 'text-white'}`}>{match.away}</div>
              <div className="flex justify-center items-center">
                {form.away.map((f, i) => <React.Fragment key={i}>{renderFormIcon(f, i === form.away.length - 1)}</React.Fragment>)}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="space-y-6 mb-8">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-2">Match Stats</h4>
            
            <StatBar label="Possession %" home={stats.possession[0]} away={stats.possession[1]} />
            <StatBar label="Shots" home={stats.shots[0]} away={stats.shots[1]} />
            <StatBar label="Shots on Target" home={stats.shotsOnTarget[0]} away={stats.shotsOnTarget[1]} />
            <StatBar label="Corners" home={stats.corners[0]} away={stats.corners[1]} />
            <StatBar label="Yellow Cards" home={stats.yellowCards[0]} away={stats.yellowCards[1]} reverseColors />
            <StatBar label="Red Cards" home={stats.redCards[0]} away={stats.redCards[1]} reverseColors />
          </div>

          {/* Team News & Form Analysis */}
          <div className="space-y-6">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <Newspaper size={16} />
              Team News & Form Analysis
            </h4>

            {loadingNews ? (
              <div className="flex flex-col items-center justify-center py-8 text-slate-500">
                <div className="w-8 h-8 border-4 border-slate-600 border-t-red-500 rounded-full animate-spin mb-4"></div>
                <p className="text-sm">Fetching latest news and analysis...</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                    <h5 className="font-bold text-white mb-2 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      {match.home} News
                    </h5>
                    <p className="text-sm text-slate-300 leading-relaxed">{newsData.homeNews}</p>
                    
                    <div className="mt-4 pt-4 border-t border-slate-700/50">
                      <h6 className="text-xs font-bold text-slate-400 uppercase mb-1">Recent Form</h6>
                      <p className="text-sm text-slate-300">{newsData.homeFormAnalysis}</p>
                    </div>
                  </div>

                  <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                    <h5 className="font-bold text-white mb-2 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      {match.away} News
                    </h5>
                    <p className="text-sm text-slate-300 leading-relaxed">{newsData.awayNews}</p>
                    
                    <div className="mt-4 pt-4 border-t border-slate-700/50">
                      <h6 className="text-xs font-bold text-slate-400 uppercase mb-1">Recent Form</h6>
                      <p className="text-sm text-slate-300">{newsData.awayFormAnalysis}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                  <h5 className="font-bold text-white mb-2 flex items-center gap-2">
                    <Activity size={16} className="text-yellow-500" />
                    Head-to-Head Analysis
                  </h5>
                  <p className="text-sm text-slate-300 leading-relaxed">{newsData.headToHead}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function StatBar({ label, home, away, reverseColors = false }: { label: string, home: number, away: number, reverseColors?: boolean }) {
  const total = home + away || 1;
  const homePercent = (home / total) * 100;
  const awayPercent = (away / total) * 100;

  const homeColor = reverseColors ? (home > away ? 'bg-red-500' : 'bg-slate-500') : (home > away ? 'bg-green-500' : 'bg-slate-500');
  const awayColor = reverseColors ? (away > home ? 'bg-red-500' : 'bg-slate-500') : (away > home ? 'bg-green-500' : 'bg-slate-500');

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="font-bold text-white">{home}</span>
        <span className="text-slate-400">{label}</span>
        <span className="font-bold text-white">{away}</span>
      </div>
      <div className="flex h-2 bg-slate-800 rounded-full overflow-hidden gap-1">
        <div className={`h-full ${homeColor} rounded-l-full`} style={{ width: `${homePercent}%` }} />
        <div className={`h-full ${awayColor} rounded-r-full`} style={{ width: `${awayPercent}%` }} />
      </div>
    </div>
  );
}


