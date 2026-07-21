import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Receipt, Trash2, X, TrendingUp, Clock, CheckCircle2, AlertCircle, ChevronRight, ChevronLeft, 
  Trophy, Flame, Plus, Search, History, Ticket, Check, Minus, Newspaper, Activity, 
  ChevronDown, ChevronUp, Bell, Home, LogIn, UserPlus, User, Users, LogOut, Eye, EyeOff, 
  LayoutDashboard, Menu, Wallet, ArrowUpRight, ArrowDownLeft, Dices, RefreshCw, 
  Settings, Shield, Gift, BarChart3, FileText, CheckCircle, XCircle, Ban, Star, 
  CreditCard, Landmark, Filter, Calendar
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { Toaster, toast } from 'sonner';
import { searchTeam, getTeamLogo, getSoccerLeagues, getSoccerLeagueStandings, getSoccerMatchDetail } from './services/sportService';

// --- Types ---
type BetType = 'home' | 'away' | 'over' | 'under';

interface User {
  id: number;
  phone: string;
  line_id: string | null;
  credit: number;
  role: string;
}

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
  leagueName?: string;
  leagueLogo?: string;
  prediction?: string;
  fullTimeText?: string;
}

interface League {
  id: string;
  name: string;
  country: string;
  logo?: string;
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
  status?: 'win' | 'loss' | 'pending';
}

// --- Mock Data (Empty initial state, will be populated by API) ---
const LEAGUES: League[] = [];

const NEWS_TICKER = [
  "🔥 ด่วน! โรนัลโด้ (R9) ย้ายซบ อินเตอร์ มิลาน ด้วยค่าตัวสถิติโลก",
  "⚽️ แมนฯ ยูไนเต็ด คว้าทริปเปิ้ลแชมป์สุดยิ่งใหญ่",
  "👟 เดวิด เบ็คแฮม เปิดตัวรองเท้าสตั๊ด Predator รุ่นใหม่",
  "🏆 ปาร์ม่า ผงาดคว้าแชมป์ ยูฟ่า คัพ",
  "⭐️ อลัน เชียเรอร์ ซัดแฮตทริกพานิวคาสเซิ่ลถล่มคู่แข่ง"
];

// --- Global Cache ---
const logoCache = new Map<string, string | 'NOT_FOUND'>();

const LeagueList = ({ onSelect }: { onSelect: (league: any) => void }) => {
  const [apiLeagues, setApiLeagues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeagues = async () => {
      try {
        const data = await getSoccerLeagues();
        if (data && data.leagues) {
          setApiLeagues(data.leagues);
        }
      } catch (error) {
        console.error("Failed to fetch leagues", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLeagues();
  }, []);

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-white">Leagues</h2>
      {loading ? (
        <div className="text-slate-400 text-center py-8">Loading leagues...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {apiLeagues.map((league: any) => (
            <button 
              key={league.slug || league.id} 
              onClick={() => onSelect({ id: league.slug || league.id, name: league.name })} 
              className="bg-slate-800 p-4 rounded-xl text-white hover:bg-slate-700 flex items-center justify-between transition-colors border border-slate-700 hover:border-slate-500"
            >
              <div className="flex flex-col items-start">
                <span className="font-bold text-lg">{league.name}</span>
                <span className="text-sm text-slate-400">{league.country}</span>
              </div>
              <ChevronRight className="text-slate-500" size={20} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const StandingsView = ({ standings, leagueName }: { standings: any[], leagueName?: string }) => (
  <div className="space-y-4">
    <h2 className="text-2xl font-bold text-white">{leagueName || 'League'} Standings</h2>
    <div className="bg-slate-800 rounded-xl overflow-x-auto">
      <table className="w-full text-white min-w-[600px]">
        <thead>
          <tr className="bg-slate-700 text-sm text-slate-300">
            <th className="p-3 text-center w-12">#</th>
            <th className="p-3 text-left">Team</th>
            <th className="p-3 text-center w-12" title="Played">P</th>
            <th className="p-3 text-center w-12" title="Won">W</th>
            <th className="p-3 text-center w-12" title="Drawn">D</th>
            <th className="p-3 text-center w-12" title="Lost">L</th>
            <th className="p-3 text-center w-12" title="Goals For">GF</th>
            <th className="p-3 text-center w-12" title="Goals Against">GA</th>
            <th className="p-3 text-center w-12" title="Goal Difference">GD</th>
            <th className="p-3 text-center w-16 font-bold">Pts</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((team: any) => (
            <tr key={team.team?.id || team.team || team.rank} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
              <td className="p-3 text-center font-mono text-slate-400">{team.rank || team.position}</td>
              <td className="p-3">
                <div className="flex items-center gap-3">
                  <TeamLogo name={team.team || team.team_name} className="w-6 h-6" />
                  <span className="font-semibold">{team.team || team.team_name}</span>
                </div>
              </td>
              <td className="p-3 text-center text-slate-300">{team.played}</td>
              <td className="p-3 text-center text-green-400">{team.wins}</td>
              <td className="p-3 text-center text-slate-400">{team.draws}</td>
              <td className="p-3 text-center text-red-400">{team.losses}</td>
              <td className="p-3 text-center text-slate-300">{team.goalsFor}</td>
              <td className="p-3 text-center text-slate-300">{team.goalsAgainst}</td>
              <td className="p-3 text-center text-slate-300">{team.goalDifference}</td>
              <td className="p-3 text-center font-bold text-yellow-400">{team.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const MatchDetailView = ({ match, onBack }: { match: any, onBack: () => void }) => (
  <div className="space-y-6 text-white p-4">
    <button onClick={onBack} className="text-red-500 flex items-center gap-1">
      <ChevronLeft size={20} /> Back
    </button>
    
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
      <div className="flex justify-between items-center mb-6">
        <div className="flex flex-col items-center gap-2">
          <TeamLogo name={match.home} className="w-16 h-16" />
          <span className="font-bold text-lg">{match.home}</span>
        </div>
        <div className="text-4xl font-mono font-bold">{match.score}</div>
        <div className="flex flex-col items-center gap-2">
          <TeamLogo name={match.away} className="w-16 h-16" />
          <span className="font-bold text-lg">{match.away}</span>
        </div>
      </div>
      <div className="text-center text-slate-400">
        <p>{match.status} | {match.venue?.name}</p>
      </div>
    </div>

    {match.statistics && (
      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
        <h3 className="text-xl font-bold mb-4">Match Statistics</h3>
        <div className="space-y-4">
          {Object.keys(match.statistics.home || {}).map((stat) => (
            <div key={stat} className="grid grid-cols-3 gap-4 items-center">
              <div className="text-right font-mono">{match.statistics.home[stat]}</div>
              <div className="text-center text-sm text-slate-400 capitalize">{stat.replace(/([A-Z])/g, ' $1')}</div>
              <div className="text-left font-mono">{match.statistics.away[stat]}</div>
            </div>
          ))}
        </div>
      </div>
    )}

    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
      <h3 className="text-xl font-bold mb-4">Head-to-Head</h3>
      <p className="text-slate-400 italic">Head-to-head data is currently unavailable.</p>
    </div>
  </div>
);

const TeamDetailModal = ({ teamName, onClose }: { teamName: string, onClose: () => void }) => {
  const [teamInfo, setTeamInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeamInfo = async () => {
      setLoading(true);
      try {
        const team = await searchTeam(teamName);
        if (team && team.id) {
          // Assuming there's an API to get team details
          // For now, I'll simulate it or use searchTeam result if it has enough info
          setTeamInfo(team);
        }
      } catch (error) {
        console.error("Failed to fetch team info", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTeamInfo();
  }, [teamName]);

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-lg w-full space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
             <TeamLogo name={teamName} className="w-10 h-10" />
             <h3 className="text-xl font-bold text-white">{teamName}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={24} /></button>
        </div>
        {loading ? (
          <div className="text-slate-400 text-center py-8">Loading team info...</div>
        ) : teamInfo ? (
          <div className="space-y-4 text-slate-300">
            <p>Manager: {teamInfo.manager || 'N/A'}</p>
            <p>Recent Form: {teamInfo.form || 'N/A'}</p>
            <p>Key Players: {teamInfo.keyPlayers ? teamInfo.keyPlayers.join(', ') : 'N/A'}</p>
          </div>
        ) : (
          <p className="text-slate-400">Team information not found.</p>
        )}
      </div>
    </div>
  );
};

const PromotionModal = ({ onClose, onSave, promo }: { onClose: () => void, onSave: (promo: any) => void, promo?: any }) => {
  const [formData, setFormData] = useState(promo || { title: '', description: '', bonus_percent: 0, max_bonus: 0, turnover_req: 0, category: 'New User Bonus', status: 'active' });

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-lg w-full space-y-4">
        <h3 className="text-xl font-bold text-white">{promo ? 'แก้ไขโปรโมชั่น' : 'เพิ่มโปรโมชั่น'}</h3>
        <input type="text" placeholder="ชื่อโปรโมชั่น" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-2 bg-slate-800 rounded text-white" />
        <textarea placeholder="รายละเอียด" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-2 bg-slate-800 rounded text-white" />
        <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full p-2 bg-slate-800 rounded text-white">
          <option value="New User Bonus">New User Bonus</option>
          <option value="Deposit Bonus">Deposit Bonus</option>
          <option value="Turnover Bonus">Turnover Bonus</option>
        </select>
        <input type="number" placeholder="โบนัส (%)" value={formData.bonus_percent} onChange={e => setFormData({...formData, bonus_percent: Number(e.target.value)})} className="w-full p-2 bg-slate-800 rounded text-white" />
        <input type="number" placeholder="โบนัสสูงสุด" value={formData.max_bonus} onChange={e => setFormData({...formData, max_bonus: Number(e.target.value)})} className="w-full p-2 bg-slate-800 rounded text-white" />
        <input type="number" placeholder="เทิร์นโอเวอร์" value={formData.turnover_req} onChange={e => setFormData({...formData, turnover_req: Number(e.target.value)})} className="w-full p-2 bg-slate-800 rounded text-white" />
        <div className="flex gap-4">
          <button onClick={onClose} className="flex-1 py-2 bg-slate-700 text-white rounded">ยกเลิก</button>
          <button onClick={() => onSave(formData)} className="flex-1 py-2 bg-red-600 text-white rounded">บันทึก</button>
        </div>
      </div>
    </div>
  );
};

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

function TeamLogo({ name, className = "w-8 h-8" }: { name: string, className?: string }) {
  const cached = name ? logoCache.get(name) : null;
  const [logo, setLogo] = useState<string | null>(cached && cached !== 'NOT_FOUND' ? cached : null);
  const [error, setError] = useState(cached === 'NOT_FOUND');

  useEffect(() => {
    if (!name || logo || error) return;
    
    const fetchLogo = async () => {
      try {
        const team = await searchTeam(name);
        if (team && team.id) {
          const logoUrl = await getTeamLogo(team.id);
          if (logoUrl) {
            logoCache.set(name, logoUrl);
            setLogo(logoUrl);
            return;
          }
        }
        logoCache.set(name, 'NOT_FOUND');
        setError(true);
      } catch (err) {
        console.error("Error fetching team logo:", err);
        logoCache.set(name, 'NOT_FOUND');
        setError(true);
      }
    };

    fetchLogo();
  }, [name, logo, error]);

  // Generate initials for fallback
  const getInitials = (n: string) => {
    if (!n) return "?";
    const parts = n.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return n.substring(0, 2).toUpperCase();
  };

  if (error || !logo || !name) {
    return (
      <div 
        className={`${className} rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-400 shadow-inner overflow-hidden`}
        title={name}
      >
        <span className="truncate px-1">{getInitials(name)}</span>
      </div>
    );
  }

  return (
    <img 
      src={logo} 
      alt={name} 
      className={`${className} object-contain rounded-full bg-white/5 p-0.5`} 
      referrerPolicy="no-referrer"
      onError={() => setError(true)}
    />
  );
}

function OddsDisplay({ value }: { value: number }) {
  const prevValue = useRef(value);
  const [flashClass, setFlashClass] = useState('');

  useEffect(() => {
    if (value > prevValue.current) {
      setFlashClass('bg-green-500/30 text-green-300');
    } else if (value < prevValue.current) {
      setFlashClass('bg-red-500/30 text-red-300');
    }
    
    const timer = setTimeout(() => {
      setFlashClass('');
    }, 1500);

    prevValue.current = value;
    return () => clearTimeout(timer);
  }, [value]);

  const baseColor = value < 0 ? 'text-red-500' : 'text-white';

  return (
    <span className={`font-mono font-bold text-base px-1.5 py-0.5 rounded transition-all duration-300 inline-block ${flashClass || baseColor}`}>
      {value.toFixed(2)}
    </span>
  );
}

function Tooltip({ children, text, subtext }: { children: React.ReactNode, text: string, subtext?: string }) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div 
      className="relative flex items-center justify-center w-full h-full" 
      onMouseEnter={() => setIsVisible(true)} 
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full mb-2 z-[100] px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl pointer-events-none whitespace-nowrap text-center"
          >
            <div className="text-[10px] font-bold text-yellow-500 uppercase tracking-wider mb-0.5">{text}</div>
            {subtext && <div className="text-xs text-white font-bold">{subtext}</div>}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-[6px] border-transparent border-t-slate-900"></div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LeagueLogo({ src, alt, fallback }: { src?: string, alt: string, fallback: string }) {
  const [error, setError] = useState(false);

  if (!src || error) {
    return <span className="text-xl">{fallback}</span>;
  }

  return (
    <img 
      src={src} 
      alt={alt} 
      className="w-6 h-6 object-contain" 
      referrerPolicy="no-referrer"
      onError={() => setError(true)}
    />
  );
}

function LiveScoreDisplay({ score, className = "" }: { score: string | number, className?: string }) {
  return (
    <motion.span
      key={score}
      initial={{ backgroundColor: "transparent" }}
      animate={{ 
        scale: [1, 1.1, 1], 
        backgroundColor: ["transparent", "rgba(250, 204, 21, 0.3)", "transparent"] 
      }}
      transition={{ duration: 0.8 }}
      className={`px-1 rounded ${className}`}
    >
      {score}
    </motion.span>
  );
}

function TickingMatchMinute({ minute, time, isLive }: { minute?: string | number, time: string, isLive?: boolean }) {
  if (!isLive || !minute || minute === 'LIVE') return null;
  
  const showMinuteMark = typeof minute === 'number' || /^\d+\+?$/.test(minute.toString());

  return (
    <span className="text-red-500 font-black text-base animate-pulse ml-1">
      {minute}
      {showMinuteMark && <span className="text-xs font-normal ml-0.5">'</span>}
    </span>
  );
}

// Helper functions for date filtering (Using Thailand time UTC+7)
const getThaiDate = () => {
  const now = new Date();
  return new Date(now.getTime() + (7 * 60 * 60 * 1000));
};

export default function App() {
  const [leagues, setLeagues] = useState<any[]>([]);
  const [standings, setStandings] = useState<any[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<any | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [selectedLeagueForStandings, setSelectedLeagueForStandings] = useState<any | null>({ name: 'English Premier League', id: 'eng.1' });
  const [activeView, setActiveView] = useState<'main' | 'leagues' | 'standings' | 'matchDetail'>('main');
  const [bets, setBets] = useState<SelectedBet[]>([]);
  const [betHistory, setBetHistory] = useState<any[]>([]);
  const [isSlipOpen, setIsSlipOpen] = useState(false);
  const [isDesktopSlipOpen, setIsDesktopSlipOpen] = useState(true);
  const [stake, setStake] = useState<string>("100");
  const [notifiedMatches, setNotifiedMatches] = useState<Set<string>>(new Set());
  const [hasNewFinishedBets, setHasNewFinishedBets] = useState(false);
  const [activeTab, setActiveTab] = useState<'current' | 'history'>('current');
  const [tickerText, setTickerText] = useState("");
  const [matchFilter, setMatchFilter] = useState<'live' | 'today' | 'upcoming' | 'results'>('today');
  const [leagueFilter, setLeagueFilter] = useState<string>("ทั้งหมด");
  const [dateFilter, setDateFilter] = useState<string>('today');
  const [isLeaguePopupOpen, setIsLeaguePopupOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<'time' | 'league' | 'odds'>('time');
  const [selectedMatchDetails, setSelectedMatchDetails] = useState<Match | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [currentView, setCurrentView] = useState<'main' | 'admin'>('main');
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [showFishPrawnCrab, setShowFishPrawnCrab] = useState(false);

  const [lastUpdated, setLastUpdated] = useState<string>(() => {
    const thaiNow = getThaiDate();
    return thaiNow.getUTCHours().toString().padStart(2, '0') + ':' + 
           thaiNow.getUTCMinutes().toString().padStart(2, '0') + ':' + 
           thaiNow.getUTCSeconds().toString().padStart(2, '0');
  });

  // Helper functions for date filtering (Using Thailand time UTC+7)
  const getTodayDateStr = () => {
    const today = getThaiDate();
    return `${today.getUTCFullYear()}${String(today.getUTCMonth() + 1).padStart(2, '0')}${String(today.getUTCDate()).padStart(2, '0')}`;
  };

  const getTomorrowDateStr = () => {
    const tomorrow = new Date(getThaiDate().getTime() + (24 * 60 * 60 * 1000));
    return `${tomorrow.getUTCFullYear()}${String(tomorrow.getUTCMonth() + 1).padStart(2, '0')}${String(tomorrow.getUTCDate()).padStart(2, '0')}`;
  };

  const getYesterdayDateStr = () => {
    const yesterday = new Date(getThaiDate().getTime() - (24 * 60 * 60 * 1000));
    return `${yesterday.getUTCFullYear()}${String(yesterday.getUTCMonth() + 1).padStart(2, '0')}${String(yesterday.getUTCDate()).padStart(2, '0')}`;
  };

  const todayStr = getTodayDateStr();
  const tomorrowStr = getTomorrowDateStr();
  const yesterdayStr = getYesterdayDateStr();

  const availableLeagues = [
    "ทั้งหมด",
    ...Array.from(new Set(leagues.map(l => l.name))).sort((a: any, b: any) => a.localeCompare(b))
  ];

  const calculateBetResult = (bet: SelectedBet, score: string): 'win' | 'loss' | 'pending' => {
    if (!score || score === 'VS' || score.includes('?')) return 'pending';
    const parts = score.split('-').map(s => parseInt(s.trim()));
    if (parts.length !== 2 || isNaN(parts[0]) || isNaN(parts[1])) return 'pending';
    
    const [homeScore, awayScore] = parts;
    const { type, match } = bet;
    
    const parseHdp = (str: string) => {
      if (!str || str === 'เสมอ') return 0;
      const clean = str.replace('/', '-').split('-')[0];
      return parseFloat(clean) || 0;
    };

    if (type === 'home' || type === 'away') {
      const hdp = parseHdp(match.hdp);
      if (type === 'home') {
        const adjustedHome = match.isHomeFavorite ? homeScore - hdp : homeScore + hdp;
        if (adjustedHome > awayScore) return 'win';
        if (adjustedHome < awayScore) return 'loss';
        return 'pending';
      } else {
        const adjustedAway = match.isAwayFavorite ? awayScore - hdp : awayScore + hdp;
        if (adjustedAway > homeScore) return 'win';
        if (adjustedAway < homeScore) return 'loss';
        return 'pending';
      }
    }
    
    if (type === 'over' || type === 'under') {
      const total = homeScore + awayScore;
      const ou = parseHdp(match.ou);
      if (type === 'over') {
        if (total > ou) return 'win';
        if (total < ou) return 'loss';
        return 'pending';
      } else {
        if (total < ou) return 'win';
        if (total > ou) return 'loss';
        return 'pending';
      }
    }
    
    return 'pending';
  };

  // Filter leagues and matches based on selected filters
  const filteredLeagues = leagues.map(league => {
    // League Filter Logic
    if (leagueFilter !== "ทั้งหมด" && league.name !== leagueFilter) {
      return { ...league, matches: [] };
    }

    const filteredMatches = league.matches.filter(match => {
      // Search Query Logic
      if (searchQuery && !match.home.toLowerCase().includes(searchQuery.toLowerCase()) && !match.away.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }

      // View Filter Logic
      const matchDate = match.date || todayStr;
      
      let passView = true;
      if (matchFilter === 'live') {
        passView = !!match.isLive;
      } else if (matchFilter === 'today') {
        passView = matchDate === todayStr;
      } else if (matchFilter === 'upcoming') {
        passView = matchDate === tomorrowStr;
      } else if (matchFilter === 'results') {
        passView = matchDate < todayStr || !!match.isFinished;
      }

      return passView;
    });

    return { ...league, matches: filteredMatches };
  })
  .filter(league => league.matches.length > 0);

  // Sorting Logic
  const sortedLeagues = [...filteredLeagues].map(league => ({
    ...league,
    matches: [...league.matches].sort((a, b) => {
      if (a.isLive && !b.isLive) return -1;
      if (!a.isLive && b.isLive) return 1;
      return a.time.localeCompare(b.time);
    })
  })).sort((a, b) => {
    if (sortBy === 'league') {
      return a.name.localeCompare(b.name);
    }
    return 0; // Default to original order (usually by time)
  });

  if (sortBy === 'time') {
    sortedLeagues.forEach(league => {
      league.matches.sort((a, b) => a.time.localeCompare(b.time));
    });
  } else if (sortBy === 'odds') {
    sortedLeagues.forEach(league => {
      league.matches.sort((a, b) => Math.max(a.homeOdds, a.awayOdds) - Math.max(b.homeOdds, b.awayOdds));
    });
  }

  useEffect(() => {
    const fetchStandings = async () => {
      const standingsData = await getSoccerLeagueStandings('eng.1');
      if (standingsData && standingsData.table) {
        setStandings(standingsData.table);
      } else if (standingsData && Array.isArray(standingsData)) {
        setStandings(standingsData);
      }
    };
    fetchStandings();
  }, []);

  const notifiedScoresRef = useRef(new Set<string>());
  const leaguesRef = useRef(leagues);
  useEffect(() => {
    leaguesRef.current = leagues;
  }, [leagues]);

  useEffect(() => {
    setTickerText(NEWS_TICKER.join("  |  "));

    // WebSocket Connection
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    // Use environment variable if provided (for separate frontend/backend hosting), otherwise use current host
    const backendUrl = (import.meta as any).env.VITE_BACKEND_URL;
    const wsUrl = backendUrl 
      ? backendUrl.replace(/^http/, 'ws') + '/ws'
      : `${protocol}//${window.location.host}/ws`;
    
    console.log("Attempting to connect to WebSocket at:", wsUrl);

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
            setLastUpdated(() => {
              const thaiNow = getThaiDate();
              return thaiNow.getUTCHours().toString().padStart(2, '0') + ':' + 
                     thaiNow.getUTCMinutes().toString().padStart(2, '0') + ':' + 
                     thaiNow.getUTCSeconds().toString().padStart(2, '0');
            });
          }
          
          if (message.type === 'INIT' || message.type === 'UPDATE') {
            const liveUpdates = message.data;
            const updateMap = new Map(liveUpdates.map((u: any) => [u.id, u]));
            
            // Handle notifications OUTSIDE of state update to avoid React render cycle issues
            // Use leaguesRef.current to get the latest state for comparison
            let goalIndex = 0;
            leaguesRef.current.forEach(league => {
              league.matches.forEach(match => {
                const update: any = updateMap.get(match.id);
                if (update && update.score !== undefined && update.score !== match.score && match.isLive) {
                  const notificationKey = `${match.id}_${update.score}`;
                    if (!notifiedScoresRef.current.has(notificationKey)) {
                      notifiedScoresRef.current.add(notificationKey);
                      // Score changed!
                      setTimeout(() => {
                        toast.info(`ประตู! ${match.home} ${update.score} ${match.away}`, {
                          description: `${league.name} - นาทีที่ ${update.minute || '0'}'`,
                          duration: 5000,
                          icon: "⚽"
                        });
                      }, goalIndex * 2000);
                      goalIndex++;
                    }
                }
              });
            });

            // Update selectedMatch if it's the one being updated
            if (selectedMatch && updateMap.has(selectedMatch.id)) {
              const update = updateMap.get(selectedMatch.id) as any;
              setSelectedMatch(prev => prev ? ({
                ...prev,
                ...update
              }) : null);
            }

            const newLeagues = leaguesRef.current.map(league => {
              const matchesToUpdate = league.matches.filter(match => updateMap.has(match.id));
              if (matchesToUpdate.length === 0) return league;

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
            });
            leaguesRef.current = newLeagues;
            setLeagues(newLeagues);
          } else if (message.type === 'API_LEAGUES') {
            const apiLeagues = message.data;
            const updatedIds = apiLeagues.map((l: any) => l.id);
            const filtered = leaguesRef.current.filter(l => !updatedIds.includes(l.id));
            const newLeagues = [...apiLeagues, ...filtered];
            leaguesRef.current = newLeagues;
            setLeagues(newLeagues);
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
        // Silently handle WebSocket errors to prevent platform error interception
        ws.close();
      };
    };

    connect();

    return () => {
      if (ws) ws.close();
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, []);

  const notifiedRef = useRef<Set<string>>(new Set());
  const [isReadyToNotify, setIsReadyToNotify] = useState(false);


  // Notification for finished matches in bets
  useEffect(() => {
    if (leagues.length === 0) return;

    // On the very first time we get leagues, mark all finished matches as notified
    // so we don't notify for past events.
    if (!isReadyToNotify) {
      leagues.forEach(league => {
        league.matches.forEach(match => {
          if (match.isFinished) {
            notifiedRef.current.add(match.id);
          }
        });
      });
      setIsReadyToNotify(true);
      return;
    }

    const finishedMatchesInBets: { match: Match, betItem: any, result: 'win' | 'loss' | 'pending' }[] = [];
    
    setBetHistory(prevHistory => {
      let historyChanged = false;
      const updatedHistory = prevHistory.map(item => {
        if (item.status === 'pending') {
          let allFinished = true;
          let anyLoss = false;
          let allWin = true;
          
          item.bets.forEach((bet: SelectedBet) => {
            let matchInLeagues: Match | null = null;
            for (const league of leagues) {
              const m = league.matches.find(m => m.id === bet.matchId);
              if (m) {
                matchInLeagues = m;
                break;
              }
            }
            
            if (matchInLeagues && matchInLeagues.isFinished) {
              const result = calculateBetResult(bet, matchInLeagues.score || '');
              if (result === 'loss') anyLoss = true;
              if (result !== 'win') allWin = false;
              
              if (!notifiedRef.current.has(matchInLeagues.id)) {
                // Only notify if it's a match from today
                const isToday = !matchInLeagues.date || matchInLeagues.date === todayStr;
                if (isToday) {
                  finishedMatchesInBets.push({ match: matchInLeagues, betItem: item, result });
                }
                // Mark as notified regardless to prevent future notifications for this match
                notifiedRef.current.add(matchInLeagues.id);
              }
            } else {
              allFinished = false;
              allWin = false;
            }
          });

          if (allFinished) {
            historyChanged = true;
            return { ...item, status: anyLoss ? 'loss' : (allWin ? 'win' : 'pending') };
          }
        }
        return item;
      });

      if (historyChanged) return updatedHistory;
      return prevHistory;
    });

    if (finishedMatchesInBets.length > 0) {
      // Defer and space out notifications to avoid "leaky" behavior
      finishedMatchesInBets.forEach(({ match, betItem, result }, index) => {
        setTimeout(() => {
          setHasNewFinishedBets(true);
          const resultText = result === 'win' ? 'คุณชนะ!' : result === 'loss' ? 'คุณแพ้' : 'เสมอ/รอผล';
          const detailText = result === 'win' ? `โอกาสชนะ: ${betItem.potentialWin} ฿` : `เสียเดิมพัน: ${betItem.stake} ฿`;

          toast(`${resultText} การแข่งขันจบแล้ว!`, {
            description: `${match.home} ${match.score} ${match.away} | ${detailText}`,
            icon: result === 'win' ? "💰" : result === 'loss' ? "❌" : "🔔",
            duration: 7000,
            action: {
              label: 'ดูประวัติ',
              onClick: () => setActiveTab('history')
            }
          });
          setNotifiedMatches(new Set(notifiedRef.current));
        }, index * 2500); // 2.5 second delay between each notification
      });
    }
  }, [leagues, todayStr, isReadyToNotify]);

  const handleBetClick = (match: Match, type: BetType, odds: number, selection: string, market: string) => {
    setBets(prev => {
      // Check if this exact bet is already selected (to toggle off)
      const isExactSameBet = prev.find(b => b.matchId === match.id && b.type === type);
      if (isExactSameBet) {
        return prev.filter(b => !(b.matchId === match.id && b.type === type));
      }
      
      // Remove any existing bet for this SAME match (Home vs Away on same Date)
      // This enforces "1 match, 1 bet" rule across all price rows
      const filtered = prev.filter(b => 
        !(b.match.home === match.home && 
          b.match.away === match.away && 
          b.match.date === match.date)
      );
      
      // Add new bet
      return [...filtered, { matchId: match.id, match, type, odds, selection, market }];
    });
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

  const calculateEuroOdds = (malayOdds: number) => {
    if (malayOdds === 0) return 1;
    return malayOdds > 0 ? 1 + malayOdds : 1 + (1 / Math.abs(malayOdds));
  };

  const isParlay = bets.length > 1;
  const totalOdds = isParlay ? bets.reduce((acc, bet) => acc * calculateEuroOdds(bet.odds), 1).toFixed(2) : (bets.length === 1 ? calculateEuroOdds(bets[0].odds).toFixed(2) : "0.00");
  const getPotentialWin = () => {
    const s = parseFloat(stake || "0");
    if (isNaN(s) || s <= 0) return "0.00";
    if (!isParlay && bets.length === 1) {
      const odd = bets[0].odds;
      if (odd > 0) return (s * (1 + odd)).toFixed(2);
      return (s + (s * Math.abs(odd))).toFixed(2); // Wait, if odd < 0, payout is Stake + Risk? 
      // No! Payout = Target Profit (Stake) + Risk (Stake * abs(odd)).
    }
    return (s * parseFloat(totalOdds)).toFixed(2);
  };
  const potentialWin = getPotentialWin();

  const handleSelectMatch = async (league: string, id: string) => {
    const match = await getSoccerMatchDetail(league, id);
    if (match) {
      setSelectedMatch(match);
      setActiveView('matchDetail');
    }
  };

  const handleSelectLeagueForStandings = async (league: any) => {
    setSelectedLeagueForStandings(league);
    setActiveView('standings');
    const standingsData = await getSoccerLeagueStandings(league.id);
    if (standingsData && standingsData.table) {
      setStandings(standingsData.table);
    } else if (standingsData && Array.isArray(standingsData)) {
      setStandings(standingsData);
    }
  };

  const renderView = () => {
    switch (activeView) {
      case 'leagues': return <LeagueList onSelect={handleSelectLeagueForStandings} />;
      case 'standings': return <StandingsView standings={standings} leagueName={selectedLeagueForStandings?.name} />;
      case 'matchDetail': return selectedMatch ? <MatchDetailView match={selectedMatch} onBack={() => setActiveView('main')} /> : null;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen pb-32 md:pb-0 relative">
      <Toaster position="top-right" richColors closeButton />
      <div className="scanlines"></div>
      
      <AnimatePresence>
        {showFishPrawnCrab && (
          <FishPrawnCrabModal onClose={() => setShowFishPrawnCrab(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedTeam && (
          <TeamDetailModal 
            teamName={selectedTeam} 
            onClose={() => setSelectedTeam(null)} 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedMatchDetails && (
          <MatchDetailsModal 
            match={selectedMatchDetails} 
            onClose={() => setSelectedMatchDetails(null)} 
          />
        )}
      </AnimatePresence>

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
            <button 
              onClick={() => setShowFishPrawnCrab(true)}
              className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-yellow-600 to-red-600 text-white rounded-lg font-bold text-xs hover:from-yellow-500 hover:to-red-500 transition-all shadow-[0_0_15px_rgba(234,179,8,0.3)] animate-pulse border border-yellow-500/30"
            >
              <Dices size={16} />
              เกมพื้นบ้าน น้ำเต้าปูปลา
            </button>
            
            {currentUser !== null ? (
              <>
                <div className="flex items-center gap-2">
                  <div className="px-3 py-1 bg-slate-800 rounded text-green-400 border border-slate-700 font-bold">เครดิต: {currentUser.credit.toLocaleString()} ฿</div>
                  <button 
                    onClick={() => setShowTopUpModal(true)}
                    className="px-3 py-1 bg-green-600 text-white rounded font-bold text-xs hover:bg-green-700 transition-colors flex items-center gap-1"
                  >
                    <Plus size={14} /> เติมเงิน
                  </button>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-slate-800 rounded border border-slate-700">
                  <User size={16} className="text-slate-300" />
                  <span className="text-slate-300 font-sans text-xs">{currentUser.phone}</span>
                </div>
                {(currentUser.role === 'admin' || currentUser.role === 'super_admin' || currentUser.role === 'manager' || currentUser.role === 'staff') && (
                  <button onClick={() => setCurrentView('admin')} className="px-3 py-1 bg-blue-600 text-white rounded font-bold text-xs hover:bg-blue-700">
                    จัดการระบบ
                  </button>
                )}
                <button onClick={() => setCurrentUser(null)} className="p-1.5 text-slate-400 hover:text-red-500 transition-colors" title="ออกจากระบบ">
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2 font-sans">
                <button onClick={() => { setAuthMode('login'); setShowAuthModal(true); }} className="px-4 py-1.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 transition-colors font-bold text-xs">
                  เข้าสู่ระบบ
                </button>
                <button onClick={() => { setAuthMode('register'); setShowAuthModal(true); }} className="px-4 py-1.5 rounded bg-red-600 text-white hover:bg-red-700 transition-colors font-bold text-xs shadow-[0_0_10px_rgba(220,38,38,0.3)]">
                  สมัครสมาชิก
                </button>
              </div>
            )}

            <button 
              onClick={() => setIsDesktopSlipOpen(!isDesktopSlipOpen)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded transition-colors ${isDesktopSlipOpen ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
            >
              <Receipt size={16} />
              บิลเดิมพัน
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

      {currentView === 'admin' && currentUser ? (
        <AdminPanel onBack={() => setCurrentView('main')} currentUser={currentUser} leagues={leagues} setSelectedTeam={setSelectedTeam} />
      ) : (
        <main className="max-w-7xl mx-auto px-4 py-6 flex pb-24 lg:pb-6">
          {/* Left Content - Matches */}
          <div className="flex-1 space-y-8 min-w-0">
          

            <div className="flex gap-2 mb-4">
              <button onClick={() => setActiveView('main')} className={`px-4 py-2 rounded ${activeView === 'main' ? 'bg-blue-600' : 'bg-slate-800'} text-white`}>Matches</button>
              <button onClick={() => setActiveView('leagues')} className={`px-4 py-2 rounded ${activeView === 'leagues' ? 'bg-blue-600' : 'bg-slate-800'} text-white`}>Leagues</button>
              <button onClick={() => setActiveView('standings')} className={`px-4 py-2 rounded ${activeView === 'standings' ? 'bg-blue-600' : 'bg-slate-800'} text-white`}>Standings</button>
            </div>
            {activeView !== 'main' ? renderView() : (
              <>
                {/* Filters & Search */}
          <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="text"
                  placeholder="ค้นหาทีม..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-slate-200 focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>
              
              {/* Sort */}
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-slate-400 text-sm whitespace-nowrap">เรียงตาม:</span>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-slate-900 border border-slate-700 rounded-lg py-2 px-3 text-slate-200 text-sm focus:outline-none focus:border-red-500"
                >
                  <option value="time">เวลาแข่ง</option>
                  <option value="league">ชื่อลีก</option>
                  <option value="odds">ราคาดีที่สุด</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-700/50">
              <div className="flex gap-2 pb-1 scrollbar-hide snap-x items-center justify-between">
                <div className="flex gap-2 overflow-x-auto scrollbar-hide snap-x items-center">
                  <span className="text-slate-400 text-sm py-1 pr-1 shrink-0">สถานะ:</span>
                  {[
                    { id: 'live', label: 'การแข่งขันสด' },
                    { id: 'today', label: 'วันนี้' },
                    { id: 'upcoming', label: 'ล่วงหน้า' },
                    { id: 'results', label: 'ผลการแข่งขัน' }
                  ].map((view) => (
                    <button 
                      key={view.id}
                      onClick={() => setMatchFilter(view.id as any)}
                      className={`px-3 py-1.5 md:px-4 md:py-1.5 text-xs md:text-sm rounded-full whitespace-nowrap transition-all snap-start shrink-0 flex items-center gap-2 ${
                        matchFilter === view.id 
                          ? 'bg-blue-600 text-white font-bold shadow-[0_0_10px_rgba(37,99,235,0.5)]' 
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {view.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button 
                    onClick={() => window.location.reload()}
                    className="p-2 bg-slate-800 text-slate-400 rounded-full hover:bg-slate-700 transition-colors"
                    title="รีเฟรชข้อมูล"
                  >
                    <Activity size={16} />
                  </button>
                  <button 
                    onClick={() => setIsLeaguePopupOpen(true)}
                    className="px-3 py-1.5 text-xs md:text-sm rounded-full font-medium bg-yellow-600 text-white hover:bg-yellow-700 transition-all"
                  >
                    ลีก: {leagueFilter === 'ทั้งหมด' ? 'ทั้งหมด' : leagueFilter}
                  </button>
                </div>
              </div>

              {isLeaguePopupOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                  <div className="bg-slate-900 rounded-lg p-6 w-full max-w-sm max-h-[80vh] overflow-y-auto">
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-lg font-bold text-white">เลือกลีก</h2>
                      <button onClick={() => setIsLeaguePopupOpen(false)} className="text-slate-400 hover:text-white">ปิด</button>
                    </div>
                    <div className="grid gap-2">
                      {availableLeagues.map((league) => (
                        <button 
                          key={league}
                          onClick={() => {
                            setLeagueFilter(league);
                            setIsLeaguePopupOpen(false);
                          }}
                          className={`px-4 py-2 text-sm rounded-lg text-left transition-all ${
                            leagueFilter === league 
                              ? 'bg-yellow-600 text-white' 
                              : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {league}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {sortedLeagues.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Search size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg">ไม่พบการแข่งขันที่ตรงกับเงื่อนไข</p>
            </div>
          ) : (
            sortedLeagues.map(league => (
              <div key={league.id} className="space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-700">
                  <LeagueLogo src={league.logo} alt={league.name} fallback={league.country} />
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
                {league.matches.map((match, index) => {
                  const isSameAsPrevious = index > 0 && 
                    league.matches[index - 1].home === match.home && 
                    league.matches[index - 1].away === match.away;
                  
                  const isFirstLive = match.isLive && (index === 0 || !league.matches[index - 1].isLive);

                  return (
                  <div key={match.id} className={`bg-slate-800/80 border border-slate-700 rounded-lg overflow-hidden transition-colors ${match.isFinished ? 'opacity-60 grayscale' : 'hover:border-slate-600'}`}>
                    {isFirstLive && (
                      <div className="bg-slate-700 text-white text-xs font-bold px-3 py-1.5 uppercase tracking-wider border-b border-slate-600">
                        การแข่งขันสด
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-0 md:gap-4 p-0 md:p-4 items-center">
                      
                      {/* Time & Teams */}
                      <div 
                        className={`relative col-span-1 md:col-span-6 flex flex-col md:flex-row gap-3 py-6 md:py-0 border-b border-slate-700 md:border-0 cursor-pointer hover:bg-slate-700/50 transition-colors rounded ${isSameAsPrevious ? 'hidden md:flex md:invisible pointer-events-none' : ''}`}
                        onClick={() => !isSameAsPrevious ? setSelectedMatchDetails(match) : undefined}
                      >
                        <div className="absolute top-3 left-3 md:static flex items-center justify-between md:justify-start md:w-24 shrink-0 font-mono text-slate-400">
                          <div className="flex flex-col">
                            {match.isFinished ? (
                              <span className="text-slate-500 font-bold bg-slate-800 px-2 py-0.5 rounded text-xs w-fit">FT</span>
                            ) : match.isLive ? (
                              <div className="flex flex-col gap-1">
                                <div className="flex flex-col mb-0.5">
                                  <span className="text-sm font-bold text-white leading-none">{match.time}</span>
                                  {match.date && (
                                    <span className="text-[10px] text-slate-500 leading-none mt-1">
                                      {match.date.slice(6, 8)}/{match.date.slice(4, 6)}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5 mt-1">
                                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div>
                                  <span className="text-red-500 font-bold text-xs tracking-wider animate-pulse">LIVE</span>
                                  <TickingMatchMinute minute={match.minute} time={match.time} isLive={match.isLive} />
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-white">{match.time}</span>
                                {match.date && (
                                  <span className="text-[10px] text-slate-500 leading-tight mt-1">
                                    {match.date.slice(6, 8)}/{match.date.slice(4, 6)}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex-1 flex flex-col items-center justify-center w-full">
                          <div className="flex flex-col space-y-3 w-fit">
                            <div className="flex items-center gap-3">
                              <TeamLogo name={match.home} />
                              <span className={`font-bold text-base ${match.isHomeFavorite ? 'text-red-500' : 'text-white'}`}>
                                {match.home}
                                {(match.isLive || match.isFinished) && (
                                  <span className="ml-2 text-yellow-400">
                                    {match.score === 'VS' ? '' : (match.score?.split('-')[0]?.trim() || '')}
                                  </span>
                                )}
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <TeamLogo name={match.away} />
                              <span className={`font-bold text-base ${match.isAwayFavorite ? 'text-red-500' : 'text-white'}`}>
                                {match.away}
                                {(match.isLive || match.isFinished) && (
                                  <span className="ml-2 text-yellow-400">
                                    {match.score === 'VS' ? '' : (match.score?.split('-')[1]?.trim() || '')}
                                  </span>
                                )}
                              </span>
                            </div>
                          </div>
                          {match.prediction && (
                            <div className="text-xs text-yellow-500 font-bold flex items-center justify-center gap-2 mt-3">
                              <Trophy size={14} /> {match.prediction}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Odds Grid */}
                      <div className={`col-span-1 md:col-span-6 grid ${match.ou ? 'grid-cols-2' : 'grid-cols-1'} gap-px bg-slate-700 p-px md:rounded overflow-hidden`}>
                        
                        {/* HDP */}
                        <div className="bg-slate-800 flex flex-col justify-center">
                          <div className="text-center py-1.5 bg-slate-900 text-[10px] text-yellow-500 font-bold font-mono border-b border-slate-700 uppercase tracking-wider">แฮนดิแคป {match.hdp}</div>
                          <div className="grid grid-cols-2 gap-px bg-slate-700">
                            <Tooltip text={`Handicap ${match.hdp}`} subtext={match.home}>
                              <motion.button 
                                onClick={() => handleBetClick(match, 'home', match.homeOdds, match.home, `HDP ${match.hdp}`)}
                                disabled={match.isFinished}
                                animate={isSelected(match.id, 'home') ? { scale: 1.05, zIndex: 10, boxShadow: "0px 0px 20px rgba(234,179,8,0.3)" } : { scale: 1, zIndex: 1, boxShadow: "0px 0px 0px rgba(0,0,0,0)" }}
                                className={`relative p-2 disabled:hover:bg-slate-800 disabled:cursor-not-allowed transition-all flex flex-col items-center justify-center group border-2 ${isSelected(match.id, 'home') ? 'bg-slate-700 border-yellow-500 z-10' : 'bg-slate-800 border-transparent hover:bg-slate-700'}`}
                              >
                                <span className="text-[10px] text-slate-400 group-hover:text-white transition-colors mb-1">เจ้าบ้าน</span>
                                <div className="flex items-center justify-center gap-1.5 w-full bg-slate-900/80 py-1.5 rounded border border-slate-700 group-hover:border-red-500/50 transition-colors">
                                  {(match.isHomeFavorite || match.hdp === 'เสมอ') && <span className="text-[10px] font-bold text-yellow-500/80">{match.hdp}</span>}
  <OddsDisplay value={match.homeOdds} />
                                </div>
                                <AnimatePresence>
                                  {isSelected(match.id, 'home') && <RedMarker />}
                                </AnimatePresence>
                              </motion.button>
                            </Tooltip>
                            <Tooltip text={`Handicap ${match.hdp}`} subtext={match.away}>
                              <motion.button 
                                onClick={() => handleBetClick(match, 'away', match.awayOdds, match.away, `HDP ${match.hdp}`)}
                                disabled={match.isFinished}
                                animate={isSelected(match.id, 'away') ? { scale: 1.05, zIndex: 10, boxShadow: "0px 0px 20px rgba(234,179,8,0.3)" } : { scale: 1, zIndex: 1, boxShadow: "0px 0px 0px rgba(0,0,0,0)" }}
                                className={`relative p-2 disabled:hover:bg-slate-800 disabled:cursor-not-allowed transition-all flex flex-col items-center justify-center group border-2 ${isSelected(match.id, 'away') ? 'bg-slate-700 border-yellow-500 z-10' : 'bg-slate-800 border-transparent hover:bg-slate-700'}`}
                              >
                                <span className="text-[10px] text-slate-400 group-hover:text-white transition-colors mb-1">ทีมเยือน</span>
                                <div className="flex items-center justify-center gap-1.5 w-full bg-slate-900/80 py-1.5 rounded border border-slate-700 group-hover:border-red-500/50 transition-colors">
                                  {match.isAwayFavorite && <span className="text-[10px] font-bold text-yellow-500/80">{match.hdp}</span>}
  <OddsDisplay value={match.awayOdds} />
                                </div>
                                <AnimatePresence>
                                  {isSelected(match.id, 'away') && <RedMarker />}
                                </AnimatePresence>
                              </motion.button>
                            </Tooltip>
                          </div>
                        </div>

                        {/* O/U */}
                        {match.ou && (
                          <div className="bg-slate-800 flex flex-col justify-center border-l border-slate-700">
                            <div className="text-center py-1.5 bg-slate-900 text-[10px] text-yellow-500 font-bold font-mono border-b border-slate-700 uppercase tracking-wider">สูง/ต่ำ {match.ou}</div>
                            <div className="grid grid-cols-2 gap-px bg-slate-700">
                              <Tooltip text={`Over/Under ${match.ou}`} subtext="สูง (Over)">
                                <motion.button 
                                  onClick={() => handleBetClick(match, 'over', match.overOdds, 'สูง (Over)', `O/U ${match.ou}`)}
                                  disabled={match.isFinished}
                                  animate={isSelected(match.id, 'over') ? { scale: 1.05, zIndex: 10, boxShadow: "0px 0px 20px rgba(234,179,8,0.3)" } : { scale: 1, zIndex: 1, boxShadow: "0px 0px 0px rgba(0,0,0,0)" }}
                                  className={`relative p-2 disabled:hover:bg-slate-800 disabled:cursor-not-allowed transition-all flex flex-col items-center justify-center group border-2 ${isSelected(match.id, 'over') ? 'bg-slate-700 border-yellow-500 z-10' : 'bg-slate-800 border-transparent hover:bg-slate-700'}`}
                                >
                                  <span className="text-[10px] text-slate-400 group-hover:text-white transition-colors mb-1">สูง</span>
                                  <div className="flex items-center justify-center gap-1.5 w-full bg-slate-900/80 py-1.5 rounded border border-slate-700 group-hover:border-red-500/50 transition-colors">
                                    <span className="text-[10px] font-bold text-yellow-500/80">{match.ou}</span>
                                    <OddsDisplay value={match.overOdds} />
                                  </div>
                                  <AnimatePresence>
                                    {isSelected(match.id, 'over') && <RedMarker />}
                                  </AnimatePresence>
                                </motion.button>
                              </Tooltip>
                              <Tooltip text={`Over/Under ${match.ou}`} subtext="ต่ำ (Under)">
                                <motion.button 
                                  onClick={() => handleBetClick(match, 'under', match.underOdds, 'ต่ำ (Under)', `O/U ${match.ou}`)}
                                  disabled={match.isFinished}
                                  animate={isSelected(match.id, 'under') ? { scale: 1.05, zIndex: 10, boxShadow: "0px 0px 20px rgba(234,179,8,0.3)" } : { scale: 1, zIndex: 1, boxShadow: "0px 0px 0px rgba(0,0,0,0)" }}
                                  className={`relative p-2 disabled:hover:bg-slate-800 disabled:cursor-not-allowed transition-all flex flex-col items-center justify-center group border-2 ${isSelected(match.id, 'under') ? 'bg-slate-700 border-yellow-500 z-10' : 'bg-slate-800 border-transparent hover:bg-slate-700'}`}
                                >
                                  <span className="text-[10px] text-slate-400 group-hover:text-white transition-colors mb-1">ต่ำ</span>
                                  <div className="flex items-center justify-center gap-1.5 w-full bg-slate-900/80 py-1.5 rounded border border-slate-700 group-hover:border-red-500/50 transition-colors">
                                    <span className="text-[10px] font-bold text-yellow-500/80">{match.ou}</span>
                                    <OddsDisplay value={match.underOdds} />
                                  </div>
                                  <AnimatePresence>
                                    {isSelected(match.id, 'under') && <RedMarker />}
                                  </AnimatePresence>
                                </motion.button>
                              </Tooltip>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
            ))
          )}
          </>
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
              className="hidden lg:block shrink-0 overflow-hidden"
            >
              <div className="sticky top-24 w-80 max-h-[calc(100vh-120px)] flex flex-col">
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
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  hasNewFinishedBets={hasNewFinishedBets}
                  setHasNewFinishedBets={setHasNewFinishedBets}
                  notifiedMatches={notifiedMatches}
                  currentUser={currentUser}
                  setCurrentUser={setCurrentUser}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      )}

      {/* Mobile Bet Slip Modal */}
      <AnimatePresence>
        {isSlipOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSlipOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="lg:hidden fixed bottom-0 left-0 right-0 z-40 flex flex-col justify-end h-[90vh]"
            >
              <div className="flex justify-end p-2 pointer-events-none">
                <button onClick={() => setIsSlipOpen(false)} className="p-2 bg-slate-800 rounded-full text-white pointer-events-auto shadow-lg">
                  <X size={20} />
                </button>
              </div>
              <div className="pointer-events-auto flex-1 overflow-hidden pb-16">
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
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  hasNewFinishedBets={hasNewFinishedBets}
                  setHasNewFinishedBets={setHasNewFinishedBets}
                  notifiedMatches={notifiedMatches}
                  currentUser={currentUser}
                  setCurrentUser={setCurrentUser}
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

      {/* Auth Modal */}
      <AnimatePresence>
        {showAuthModal && (
          <AuthModal 
            mode={authMode} 
            setMode={setAuthMode} 
            onClose={() => setShowAuthModal(false)}
            onSuccess={(user) => {
              setCurrentUser(user);
              setShowAuthModal(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* Top Up Modal */}
      <AnimatePresence>
        {showTopUpModal && currentUser && (
          <TopUpModal 
            userId={currentUser.id}
            onClose={() => setShowTopUpModal(false)}
            onSuccess={(newCredit) => {
              setCurrentUser({ ...currentUser, credit: newCredit });
            }}
          />
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-900 border-t border-slate-800 flex justify-around items-center pb-safe">
        <button onClick={() => setCurrentView('main')} className={`flex flex-col items-center p-3 ${currentView === 'main' ? 'text-red-500' : 'text-slate-400'}`}>
          <Home size={20} />
          <span className="text-[10px] mt-1 font-bold">หน้าแรก</span>
        </button>
        <button onClick={() => setShowFishPrawnCrab(true)} className="flex flex-col items-center p-3 text-yellow-500">
          <Dices size={20} />
          <span className="text-[10px] mt-1 font-bold">น้ำเต้าปูปลา</span>
        </button>
        <button onClick={() => setIsSlipOpen(!isSlipOpen)} className="flex flex-col items-center p-3 text-slate-400 relative">
          <Receipt size={20} />
          {bets.length > 0 && (
            <span className="absolute top-1 right-2 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
              {bets.length}
            </span>
          )}
          <span className="text-[10px] mt-1 font-bold">บิลเดิมพัน</span>
        </button>
        {currentUser !== null ? (
          <>
            {(currentUser.role === 'admin' || currentUser.role === 'super_admin' || currentUser.role === 'manager' || currentUser.role === 'staff') && (
              <button onClick={() => setCurrentView('admin')} className={`flex flex-col items-center p-3 ${currentView === 'admin' ? 'text-red-500' : 'text-slate-400'}`}>
                <Activity size={20} />
                <span className="text-[10px] mt-1 font-bold">แอดมิน</span>
              </button>
            )}
            <button 
              onClick={() => setShowTopUpModal(true)}
              className="flex flex-col items-center p-3 text-green-400"
            >
              <Plus size={20} />
              <span className="text-[10px] mt-1 font-bold">เติมเงิน</span>
            </button>
            <button className="flex flex-col items-center p-3 text-slate-300">
              <User size={20} />
              <span className="text-[10px] mt-1 font-bold">{currentUser.credit.toLocaleString()} ฿</span>
            </button>
            <button onClick={() => setCurrentUser(null)} className="flex flex-col items-center p-3 text-slate-400 hover:text-red-500">
              <LogOut size={20} />
              <span className="text-[10px] mt-1 font-bold">ออกระบบ</span>
            </button>
          </>
        ) : (
          <>
            <button onClick={() => { setAuthMode('login'); setShowAuthModal(true); }} className="flex flex-col items-center p-3 text-slate-400">
              <LogIn size={20} />
              <span className="text-[10px] mt-1 font-bold">เข้าสู่ระบบ</span>
            </button>
            <button onClick={() => { setAuthMode('register'); setShowAuthModal(true); }} className="flex flex-col items-center p-3 text-slate-400">
              <UserPlus size={20} />
              <span className="text-[10px] mt-1 font-bold">สมัครสมาชิก</span>
            </button>
          </>
        )}
      </nav>
    </div>
  );
}

function AuthModal({ mode, setMode, onClose, onSuccess }: { mode: 'login' | 'register', setMode: (mode: 'login' | 'register') => void, onClose: () => void, onSuccess: (user: User) => void }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [lineId, setLineId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = mode === 'login' ? '/api/login' : '/api/register';
      const body = mode === 'login' ? { phone, password } : { phone, password, lineId };
      
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาด');
      }
      
      setTimeout(() => {
        toast.success(mode === 'login' ? 'เข้าสู่ระบบสำเร็จ' : 'สมัครสมาชิกสำเร็จ');
      }, 0);
      onSuccess(data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden"
      >
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            {mode === 'login' ? <LogIn size={20} className="text-red-500" /> : <UserPlus size={20} className="text-red-500" />}
            {mode === 'login' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/50 rounded text-red-500 text-sm text-center">
              {error}
            </div>
          )}
          
          <div>
            <label className="block text-sm font-bold text-slate-400 mb-1">เบอร์โทรศัพท์</label>
            <input 
              type="tel" 
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:outline-none focus:border-red-500 transition-colors"
              placeholder="08xxxxxxxx"
            />
          </div>
          
          <div>
            <label className="block text-sm font-bold text-slate-400 mb-1">รหัสผ่าน</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:outline-none focus:border-red-500 transition-colors"
              placeholder="••••••••"
            />
          </div>
          
          {mode === 'register' && (
            <div>
              <label className="block text-sm font-bold text-slate-400 mb-1">ไอดี Line <span className="text-xs text-slate-500 font-normal">(แนะนำ)</span></label>
              <input 
                type="text" 
                value={lineId}
                onChange={(e) => setLineId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-white focus:outline-none focus:border-red-500 transition-colors"
                placeholder="Line ID ของคุณ"
              />
            </div>
          )}
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded font-bold transition-colors shadow-[0_0_15px_rgba(220,38,38,0.4)] disabled:opacity-50 mt-4"
          >
            {loading ? 'กำลังดำเนินการ...' : (mode === 'login' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก')}
          </button>
          
          <div className="text-center mt-4 text-sm text-slate-400">
            {mode === 'login' ? 'ยังไม่มีบัญชี? ' : 'มีบัญชีอยู่แล้ว? '}
            <button 
              type="button" 
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="text-red-500 font-bold hover:underline"
            >
              {mode === 'login' ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}
            </button>
          </div>
        </form>
      </motion.div>
    </>
  );
}

function AdminPanel({ onBack, currentUser, leagues, setSelectedTeam }: { onBack: () => void, currentUser: User, leagues: League[], setSelectedTeam: (team: string | null) => void }) {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    totalMembers: 0,
    todayDeposits: 0,
    todayWithdrawals: 0,
    netProfit: 0,
    pendingTransactions: 0,
    pendingBets: 0,
    topMembers: []
  });
  const [transactions, setTransactions] = useState<any[]>([]);
  const [bets, setBets] = useState<any[]>([]);
  const [promotions, setPromotions] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [systemSettings, setSystemSettings] = useState<any>({});
  const [permissions, setPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [userFilter, setUserFilter] = useState('all');
  const [transFilter, setTransFilter] = useState('pending');
  const [betFilter, setBetFilter] = useState('pending');
  const [searchTerm, setSearchTerm] = useState('');

  const [promoCategoryFilter, setPromoCategoryFilter] = useState('all');
  
  const [resettingUser, setResettingUser] = useState<any | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [selectedUserDetails, setSelectedUserDetails] = useState<any | null>(null);
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [newPromo, setNewPromo] = useState({ title: '', description: '', bonus_percent: 0, max_bonus: 0, turnover_req: 0 });
  
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [adminAuth, setAdminAuth] = useState(false);
  const [adminPass, setAdminPass] = useState('');
  const [settingsForm, setSettingsForm] = useState<any>({});

  useEffect(() => {
    if (Object.keys(systemSettings).length > 0) {
      setSettingsForm(systemSettings);
    }
  }, [systemSettings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          adminPhone: currentUser.phone, 
          settings: settingsForm 
        })
      });
      if (res.ok) {
        toast.success("บันทึกการตั้งค่าสำเร็จ");
        fetchData();
      } else {
        const data = await res.json();
        toast.error(data.error || "เกิดข้อผิดพลาด");
      }
    } catch (err) { toast.error("เกิดข้อผิดพลาดในการเชื่อมต่อ"); }
  };

  useEffect(() => {
    if (currentUser && currentUser.role === 'super_admin') {
      setAdminAuth(true);
    }
  }, [currentUser]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const query = `?adminPhone=${encodeURIComponent(currentUser.phone)}`;
      
      const fetchJson = async (url: string) => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Error ${res.status}`);
        return res.json();
      };

      const [usersData, statsData, transData, betsData, promosData, settingsData, logsData, permData] = await Promise.all([
        fetchJson(`/api/admin/users${query}`),
        fetchJson(`/api/admin/stats${query}`),
        fetchJson(`/api/admin/transactions${query}&status=${transFilter}`),
        fetchJson(`/api/admin/bets${query}&status=${betFilter}`),
        fetchJson(`/api/admin/promotions${query}`),
        fetchJson(`/api/admin/settings${query}`),
        fetchJson(`/api/admin/audit-logs${query}`),
        fetchJson(`/api/admin/permissions?phone=${encodeURIComponent(currentUser.phone)}`)
      ]);
      
      setUsers(usersData.users || []);
      setStats(statsData || {});
      setTransactions(transData.transactions || []);
      setBets(betsData.bets || []);
      setPromotions(promosData.promotions || []);
      setSystemSettings(settingsData.settings || {});
      setAuditLogs(logsData.logs || []);
      setPermissions(permData.permissions || []);
      
      if (permData.permissions?.length > 0 && !permData.permissions.includes(activeTab)) {
        setActiveTab(permData.permissions[0]);
      }
    } catch (err: any) {
      toast.error(err.message || "เกิดข้อผิดพลาดในการดึงข้อมูล");
    } finally {
      setLoading(false);
    }
  };

  const hasPermission = (p: string) => permissions.includes(p);

  const handleApproveTrans = async (id: number) => {
    try {
      const res = await fetch('/api/admin/approve-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminPhone: currentUser.phone, transactionId: id })
      });
      if (res.ok) {
        toast.success("อนุมัติรายการสำเร็จ");
        fetchData();
      }
    } catch (err) { toast.error("เกิดข้อผิดพลาด"); }
  };

  const handleSettleBet = async (id: number, status: string) => {
    try {
      const res = await fetch('/api/admin/settle-bet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminPhone: currentUser.phone, betId: id, status })
      });
      if (res.ok) {
        toast.success(`ปรับสถานะบิลเป็น ${status} สำเร็จ`);
        fetchData();
      }
    } catch (err) { toast.error("เกิดข้อผิดพลาด"); }
  };

  useEffect(() => {
    if (!adminAuth) return;
    fetchData();
  }, [adminAuth]);

  const handleToggleBan = async (user: any) => {
    const newStatus = user.status === 'banned' ? 'active' : 'banned';
    try {
      const res = await fetch('/api/admin/toggle-ban', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminPhone: currentUser.phone,
          userId: user.id,
          status: newStatus
        })
      });
      if (res.ok) {
        toast.success(`${newStatus === 'banned' ? 'แบน' : 'ปลดแบน'} ผู้ใช้ ${user.phone} สำเร็จ`);
        fetchData();
      }
    } catch (err) {
      toast.error("เกิดข้อผิดพลาด");
    }
  };

  const fetchUserDetails = async (userId: number) => {
    try {
      const res = await fetch(`/api/admin/user-details/${userId}?adminPhone=${encodeURIComponent(currentUser.phone)}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedUserDetails(data);
      }
    } catch (err) {
      toast.error("ไม่สามารถโหลดรายละเอียดผู้ใช้ได้");
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !resettingUser) return;
    
    setResetLoading(true);
    try {
      const res = await fetch('/api/admin/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          adminPhone: currentUser.phone, 
          userId: resettingUser.id, 
          newPassword 
        })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        toast.success(`รีเซ็ทรหัสผ่านสำหรับเบอร์ ${resettingUser.phone} สำเร็จ`);
        setResettingUser(null);
        setNewPassword('');
        // Refresh user list
        const usersRes = await fetch(`/api/admin/users?adminPhone=${encodeURIComponent(currentUser.phone)}`);
        const usersData = await usersRes.json();
        setUsers(usersData.users);
      } else {
        toast.error(data.error || "เกิดข้อผิดพลาด");
      }
    } catch (err) {
      toast.error("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    } finally {
      setResetLoading(false);
    }
  };

  const [adjustingCredit, setAdjustingCredit] = useState<any | null>(null);
  const [creditAmount, setCreditAmount] = useState<number>(0);
  const [creditType, setCreditType] = useState<'add' | 'remove'>('add');
  
  const handleUpdateCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingCredit || creditAmount <= 0) return;
    
    try {
      const res = await fetch('/api/admin/update-credit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          adminPhone: currentUser.phone, 
          userId: adjustingCredit.id, 
          amount: creditAmount,
          type: creditType
        })
      });
      
      if (res.ok) {
        toast.success(`ปรับเครดิตให้ ${adjustingCredit.phone} สำเร็จ`);
        setAdjustingCredit(null);
        setCreditAmount(0);
        fetchData();
      }
    } catch (err) { toast.error("เกิดข้อผิดพลาด"); }
  };

  const handleUpdateRole = async (userId: number, newRole: string) => {
    try {
      const res = await fetch('/api/admin/update-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          adminPhone: currentUser.phone, 
          userId, 
          newRole 
        })
      });
      if (res.ok) {
        toast.success("เปลี่ยนบทบาทสำเร็จ");
        fetchData();
      }
    } catch (err) { toast.error("เกิดข้อผิดพลาด"); }
  };

  const [isAddingAdmin, setIsAddingAdmin] = useState(false);
  const [newAdminPhone, setNewAdminPhone] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [newAdminRole, setNewAdminRole] = useState('staff');

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/add-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          adminPhone: currentUser.phone, 
          phone: newAdminPhone,
          password: newAdminPass,
          role: newAdminRole
        })
      });
      if (res.ok) {
        toast.success("เพิ่มผู้ดูแลระบบสำเร็จ");
        setIsAddingAdmin(false);
        setNewAdminPhone('');
        setNewAdminPass('');
        fetchData();
      } else {
        const data = await res.json();
        toast.error(data.error || "เกิดข้อผิดพลาด");
      }
    } catch (err) { toast.error("เกิดข้อผิดพลาด"); }
  };

  if (!adminAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center border border-red-500/20">
                <User size={32} className="text-red-500" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-white text-center mb-2">Admin Authentication</h2>
            <p className="text-slate-400 text-center mb-8 text-sm">กรุณากรอกรหัสผ่านเพื่อเข้าสู่ระบบหลังบ้าน</p>
            
            <div className="space-y-4">
              <div className="relative">
                <LogIn className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="password" 
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && adminPass === 'Bankk2599++') setAdminAuth(true);
                  }}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-red-500 outline-none transition-all"
                  placeholder="รหัสผ่าน Admin"
                />
              </div>
              <button 
                onClick={() => {
                  if (adminPass === 'Bankk2599++') {
                    setAdminAuth(true);
                  } else {
                    toast.error('รหัสผ่านไม่ถูกต้อง');
                  }
                }}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-red-600/20"
              >
                เข้าสู่ระบบ
              </button>
              <button 
                onClick={onBack}
                className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition-all"
              >
                กลับหน้าหลัก
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex text-slate-300">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col z-50`}>
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center shrink-0">
            <Trophy size={18} className="text-white" />
          </div>
          {sidebarOpen && <span className="font-bold text-white truncate">ADMIN PANEL</span>}
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {loading ? (
            <div className="flex flex-col gap-4 p-4">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-10 w-full bg-slate-800 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              {permissions.length === 0 && (
                <div className="p-4 text-xs text-slate-500 text-center italic bg-slate-800/50 rounded-xl mb-4">
                  ไม่พบสิทธิ์การใช้งาน <br/>
                  กรุณาติดต่อ Super Admin
                  <button 
                    onClick={fetchData}
                    className="mt-2 w-full py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg flex items-center justify-center gap-2"
                  >
                    <RefreshCw size={14} /> รีเฟรช
                  </button>
                </div>
              )}
              {hasPermission('dashboard') && (
                <button 
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'dashboard' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20 border-white' : 'hover:bg-slate-800 text-slate-400 border-transparent'}`}
                >
                  <LayoutDashboard size={20} />
                  {sidebarOpen && <span className="font-medium">แดชบอร์ด</span>}
                </button>
              )}
              {hasPermission('users') && (
                <button 
                  onClick={() => setActiveTab('users')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'users' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20 border-white' : 'hover:bg-slate-800 text-slate-400 border-transparent'}`}
                >
                  <Users size={20} />
                  {sidebarOpen && <span className="font-medium">สมาชิก</span>}
                </button>
              )}
              {hasPermission('transactions') && (
                <button 
                  onClick={() => setActiveTab('transactions')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'transactions' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20 border-white' : 'hover:bg-slate-800 text-slate-400 border-transparent'}`}
                >
                  <Landmark size={20} />
                  {sidebarOpen && <span className="font-medium">ฝาก-ถอน</span>}
                  {stats.pendingTransactions > 0 && <span className="ml-auto bg-yellow-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.5 rounded-full">{stats.pendingTransactions}</span>}
                </button>
              )}
              {hasPermission('bets') && (
                <button 
                  onClick={() => setActiveTab('bets')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'bets' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20 border-white' : 'hover:bg-slate-800 text-slate-400 border-transparent'}`}
                >
                  <Ticket size={20} />
                  {sidebarOpen && <span className="font-medium">บิลเดิมพัน</span>}
                  {stats.pendingBets > 0 && <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{stats.pendingBets}</span>}
                </button>
              )}
              {hasPermission('matches') && (
                <button 
                  onClick={() => setActiveTab('matches')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'matches' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20 border-white' : 'hover:bg-slate-800 text-slate-400 border-transparent'}`}
                >
                  <Activity size={20} />
                  {sidebarOpen && <span className="font-medium">คู่แข่งขัน</span>}
                </button>
              )}
              {hasPermission('promotions') && (
                <button 
                  onClick={() => setActiveTab('promotions')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'promotions' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20 border-white' : 'hover:bg-slate-800 text-slate-400 border-transparent'}`}
                >
                  <Gift size={20} />
                  {sidebarOpen && <span className="font-medium">โปรโมชั่น</span>}
                </button>
              )}
              {hasPermission('reports') && (
                <button 
                  onClick={() => setActiveTab('reports')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'reports' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20 border-white' : 'hover:bg-slate-800 text-slate-400 border-transparent'}`}
                >
                  <BarChart3 size={20} />
                  {sidebarOpen && <span className="font-medium">รายงาน</span>}
                </button>
              )}
              {hasPermission('admins') && (
                <button 
                  onClick={() => setActiveTab('admins')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'admins' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20 border-white' : 'hover:bg-slate-800 text-slate-400 border-transparent'}`}
                >
                  <Shield size={20} />
                  {sidebarOpen && <span className="font-medium">ผู้ดูแลระบบ</span>}
                </button>
              )}
              {hasPermission('audit') && (
                <button 
                  onClick={() => setActiveTab('audit')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'audit' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20 border-white' : 'hover:bg-slate-800 text-slate-400 border-transparent'}`}
                >
                  <FileText size={20} />
                  {sidebarOpen && <span className="font-medium">Audit Log</span>}
                </button>
              )}
              {hasPermission('settings') && (
                <button 
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'settings' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20 border-white' : 'hover:bg-slate-800 text-slate-400 border-transparent'}`}
                >
                  <Settings size={20} />
                  {sidebarOpen && <span className="font-medium">ตั้งค่าระบบ</span>}
                </button>
              )}
            </>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={onBack}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 text-slate-400 transition-all"
          >
            <LogOut size={20} />
            {sidebarOpen && <span className="font-medium">ออกจากระบบ</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-slate-900/50 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-6 shrink-0">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-bold text-white">{currentUser.phone}</div>
              <div className="text-[10px] text-red-500 uppercase font-bold tracking-widest">Administrator</div>
            </div>
            <div className="w-10 h-10 bg-slate-800 rounded-full border border-slate-700 flex items-center justify-center">
              <User size={20} className="text-slate-400" />
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-500" />
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center border border-blue-500/20">
                      <Users size={24} className="text-blue-500" />
                    </div>
                  </div>
                  <div className="text-slate-400 text-sm font-medium mb-1 relative z-10">สมาชิกทั้งหมด</div>
                  <div className="text-3xl font-bold text-white relative z-10">{stats.totalMembers.toLocaleString()}</div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-500" />
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center border border-green-500/20">
                      <ArrowUpRight size={24} className="text-green-500" />
                    </div>
                  </div>
                  <div className="text-slate-400 text-sm font-medium mb-1 relative z-10">ฝากวันนี้</div>
                  <div className="text-3xl font-bold text-green-500 relative z-10">+{stats.todayDeposits.toLocaleString()} ฿</div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-500" />
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center border border-red-500/20">
                      <ArrowDownLeft size={24} className="text-red-500" />
                    </div>
                  </div>
                  <div className="text-slate-400 text-sm font-medium mb-1 relative z-10">ถอนวันนี้</div>
                  <div className="text-3xl font-bold text-red-500 relative z-10">-{stats.todayWithdrawals.toLocaleString()} ฿</div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-500" />
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="w-12 h-12 bg-yellow-500/10 rounded-xl flex items-center justify-center border border-yellow-500/20">
                      <Wallet size={24} className="text-yellow-500" />
                    </div>
                  </div>
                  <div className="text-slate-400 text-sm font-medium mb-1 relative z-10">กำไรสุทธิ</div>
                  <div className={`text-3xl font-bold relative z-10 ${stats.netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {stats.netProfit.toLocaleString()} ฿
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-white flex items-center gap-2">
                      <BarChart3 size={18} className="text-red-500" />
                      ภาพรวมธุรกรรม (7 วันล่าสุด)
                    </h3>
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={[
                        { name: '03/04', deposit: 45000, withdraw: 32000 },
                        { name: '04/04', deposit: 52000, withdraw: 28000 },
                        { name: '05/04', deposit: 38000, withdraw: 41000 },
                        { name: '06/04', deposit: 61000, withdraw: 35000 },
                        { name: '07/04', deposit: 55000, withdraw: 30000 },
                        { name: '08/04', deposit: 48000, withdraw: 25000 },
                        { name: '09/04', deposit: stats.todayDeposits, withdraw: stats.todayWithdrawals },
                      ]}>
                        <defs>
                          <linearGradient id="colorDep" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorWith" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v/1000}k`} />
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                          itemStyle={{ fontSize: '12px' }}
                        />
                        <Area type="monotone" dataKey="deposit" stroke="#22c55e" fillOpacity={1} fill="url(#colorDep)" strokeWidth={2} name="ฝาก" />
                        <Area type="monotone" dataKey="withdraw" stroke="#ef4444" fillOpacity={1} fill="url(#colorWith)" strokeWidth={2} name="ถอน" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-slate-800 bg-slate-800/30 flex items-center justify-between">
                    <h3 className="font-bold text-white flex items-center gap-2">
                      <Star size={18} className="text-yellow-500" />
                      อันดับสมาชิก Top 6
                    </h3>
                  </div>
                  <div className="divide-y divide-slate-800">
                    {stats.topMembers?.map((member: any, idx: number) => (
                      <div key={idx} className="p-4 flex items-center justify-between hover:bg-slate-800/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                            idx === 0 ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' :
                            idx === 1 ? 'bg-slate-300/20 text-slate-300 border border-slate-300/30' :
                            idx === 2 ? 'bg-orange-500/20 text-orange-500 border border-orange-500/30' :
                            'bg-slate-800 text-slate-500'
                          }`}>
                            {idx + 1}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white">{member.phone}</div>
                            <div className="text-[10px] text-slate-500 uppercase">VIP Member</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-green-500">{member.total_deposit.toLocaleString()} ฿</div>
                          <div className="text-[10px] text-slate-500 uppercase">ยอดฝากรวม</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-slate-800 bg-slate-800/30 flex items-center justify-between">
                    <h3 className="font-bold text-white">บิลเดิมพัน LIVE</h3>
                    <button onClick={() => setActiveTab('bets')} className="text-xs text-red-500 font-bold hover:underline">ดูทั้งหมด</button>
                  </div>
                  <div className="divide-y divide-slate-800">
                    {bets.slice(0, 5).map(bet => (
                      <div key={bet.id} className="p-4 flex items-center justify-between hover:bg-slate-800/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700">
                            <Activity size={18} className="text-red-500 animate-pulse" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white">{bet.phone}</div>
                            <div className="text-[10px] text-slate-500">{bet.match_data?.home} vs {bet.match_data?.away}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-white">{bet.stake.toLocaleString()} ฿</div>
                          <div className={`text-[10px] uppercase font-bold ${bet.odds < 0 ? 'text-red-500' : 'text-yellow-500'}`}>@{bet.odds}</div>
                        </div>
                      </div>
                    ))}
                    {bets.length === 0 && <div className="p-8 text-center text-slate-500 text-sm">ไม่มีบิลเดิมพันที่กำลังรอผล</div>}
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-slate-800 bg-slate-800/30 flex items-center justify-between">
                    <h3 className="font-bold text-white">ธุรกรรมรอดำเนินการ</h3>
                    <button onClick={() => setActiveTab('transactions')} className="text-xs text-red-500 font-bold hover:underline">ดูทั้งหมด</button>
                  </div>
                  <div className="divide-y divide-slate-800">
                    {transactions.filter(t => t.status === 'pending').slice(0, 5).map(tx => (
                      <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-slate-800/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${tx.type === 'deposit' ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                            {tx.type === 'deposit' ? <ArrowUpRight size={18} className="text-green-500" /> : <ArrowDownLeft size={18} className="text-red-500" />}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white">{tx.phone}</div>
                            <div className="text-[10px] text-slate-500">{new Date(tx.created_at).toLocaleString('th-TH')}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right mr-4">
                            <div className={`text-sm font-bold ${tx.type === 'deposit' ? 'text-green-500' : 'text-red-500'}`}>
                              {tx.amount.toLocaleString()} ฿
                            </div>
                            <div className="text-[10px] text-slate-500 uppercase">{tx.type}</div>
                          </div>
                          <button onClick={() => handleApproveTrans(tx.id)} className="p-2 bg-green-500/10 text-green-500 hover:bg-green-500 rounded-lg transition-all hover:text-white">
                            <Check size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                    {transactions.filter(t => t.status === 'pending').length === 0 && (
                      <div className="p-8 text-center text-slate-500 text-sm">ไม่มีรายการรอดำเนินการ</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
                  {['all', 'active', 'vip', 'banned'].map(f => (
                    <button 
                      key={f}
                      onClick={() => setUserFilter(f)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all ${userFilter === f ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input 
                    type="text" 
                    placeholder="ค้นหาเบอร์โทรศัพท์..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-800/50 text-slate-400 uppercase text-[10px] font-bold tracking-widest">
                      <tr>
                        <th className="px-6 py-4">สมาชิก</th>
                        <th className="px-6 py-4">เครดิต</th>
                        <th className="px-6 py-4">สถานะ</th>
                        <th className="px-6 py-4">ฝาก-ถอนรวม</th>
                        <th className="px-6 py-4">วันที่สมัคร</th>
                        <th className="px-6 py-4 text-right">จัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {users.filter(u => u.phone.includes(searchTerm)).map((user) => (
                        <tr key={user.id} className="hover:bg-slate-800/30 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700 group-hover:border-red-500/50 transition-colors">
                                <User size={18} className="text-slate-500 group-hover:text-red-500" />
                              </div>
                              <div>
                                <div className="font-bold text-white">{user.phone}</div>
                                <div className="text-[10px] text-slate-500">ID: #{user.id}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-bold text-green-500">{user.credit.toLocaleString()} ฿</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              user.status === 'banned' ? 'bg-red-500 text-white' : 
                              user.role === 'vip' ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' :
                              'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}>
                              {user.status === 'banned' ? 'BANNED' : user.role}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs">
                              <div className="text-green-500">ฝาก: 1,500 ฿</div>
                              <div className="text-red-500">ถอน: 500 ฿</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-500">
                            {new Date(user.created_at).toLocaleDateString('th-TH')}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button onClick={() => fetchUserDetails(user.id)} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all">
                                <FileText size={16} />
                              </button>
                              {hasPermission('manage_users') && (
                                <div className="flex items-center justify-end gap-2">
                                  <button onClick={() => setAdjustingCredit(user)} className="p-2 hover:bg-slate-800 rounded-lg text-green-500 hover:text-green-400 transition-all" title="ปรับเครดิต">
                                    <CreditCard size={16} />
                                  </button>
                                  <button onClick={() => setResettingUser(user)} className="p-2 hover:bg-slate-800 rounded-lg text-blue-500 hover:text-blue-400 transition-all" title="รีเซ็ทรหัสผ่าน">
                                    <Shield size={16} />
                                  </button>
                                  <button onClick={() => handleToggleBan(user)} className={`p-2 rounded-lg transition-all ${user.status === 'banned' ? 'bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white' : 'bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white'}`} title={user.status === 'banned' ? 'ปลดแบน' : 'แบน'}>
                                    {user.status === 'banned' ? <CheckCircle size={16} /> : <Ban size={16} />}
                                  </button>
                                  <button onClick={() => fetchUserDetails(user.id)} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all" title="รายละเอียด">
                                    <FileText size={16} />
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
                  {['pending', 'completed', 'rejected', 'all'].map(f => (
                    <button 
                      key={f}
                      onClick={() => setTransFilter(f)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all ${transFilter === f ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-800/50 text-slate-400 uppercase text-[10px] font-bold tracking-widest">
                      <tr>
                        <th className="px-6 py-4">ผู้ใช้งาน</th>
                        <th className="px-6 py-4">ประเภท</th>
                        <th className="px-6 py-4">จำนวนเงิน</th>
                        <th className="px-6 py-4">วิธีโอน/ธนาคาร</th>
                        <th className="px-6 py-4">สถานะ</th>
                        <th className="px-6 py-4">ผู้ดำเนินการ</th>
                        <th className="px-6 py-4 text-right">จัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {transactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-bold text-white">{tx.phone}</div>
                            <div className="text-[10px] text-slate-500">{new Date(tx.created_at).toLocaleString('th-TH')}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${tx.type === 'deposit' ? 'text-green-500 bg-green-500/10' : 'text-red-500 bg-red-500/10'}`}>
                              {tx.type === 'deposit' ? 'ฝากเงิน' : 'ถอนเงิน'}
                            </span>
                          </td>
                          <td className={`px-6 py-4 font-bold ${tx.type === 'deposit' ? 'text-green-500' : 'text-red-500'}`}>
                            {tx.amount.toLocaleString()} ฿
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs">
                              <div className="text-white font-medium">{tx.method === 'bank_transfer' ? 'โอนผ่านธนาคาร' : 'QR Code'}</div>
                              <div className="text-slate-500 text-[10px]">กสิกรไทย (KBANK)</div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              tx.status === 'completed' ? 'bg-green-500/20 text-green-500' :
                              tx.status === 'rejected' ? 'bg-red-500/20 text-red-500' :
                              'bg-yellow-500/20 text-yellow-500'
                            }`}>
                              {tx.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-500">
                            {tx.operator_phone || '-'}
                          </td>
                          <td className="px-6 py-4 text-right">
                            {tx.status === 'pending' && hasPermission('manage_transactions') && (
                              <div className="flex items-center justify-end gap-2">
                                <button onClick={() => handleApproveTrans(tx.id)} className="p-2 bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white rounded-lg transition-all">
                                  <Check size={16} />
                                </button>
                                <button className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-all">
                                  <X size={16} />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'bets' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
                  {['pending', 'won', 'lost', 'all'].map(f => (
                    <button 
                      key={f}
                      onClick={() => setBetFilter(f)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all ${betFilter === f ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-800/50 text-slate-400 uppercase text-[10px] font-bold tracking-widest">
                      <tr>
                        <th className="px-6 py-4">ผู้ใช้งาน/เวลา</th>
                        <th className="px-6 py-4">รายละเอียดการเดิมพัน</th>
                        <th className="px-6 py-4">ยอดเดิมพัน</th>
                        <th className="px-6 py-4">อัตราจ่าย</th>
                        <th className="px-6 py-4">ผลตอบแทน</th>
                        <th className="px-6 py-4">สถานะ</th>
                        <th className="px-6 py-4 text-right">จัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {bets.map((bet) => (
                        <tr key={bet.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-bold text-white">{bet.phone}</div>
                            <div className="text-[10px] text-slate-500">{new Date(bet.created_at).toLocaleString('th-TH')}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs">
                              <div className="text-white font-bold">{bet.match_data?.home} vs {bet.match_data?.away}</div>
                              <div className="text-slate-500">{bet.match_data?.leagueName}</div>
                              <div className="text-red-500 font-medium mt-1">เลือก: {bet.match_data?.selection} ({bet.match_data?.hdp || bet.match_data?.ou})</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-bold text-white">
                            {bet.stake.toLocaleString()} ฿
                          </td>
                          <td className={`px-6 py-4 font-bold ${bet.odds < 0 ? 'text-red-500' : 'text-yellow-500'}`}>
                            @{bet.odds}
                          </td>
                          <td className="px-6 py-4 font-bold text-green-500">
                            {bet.potential_win.toLocaleString()} ฿
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              bet.status === 'won' ? 'bg-green-500/20 text-green-500' :
                              bet.status === 'lost' ? 'bg-red-500/20 text-red-500' :
                              'bg-yellow-500/20 text-yellow-500'
                            }`}>
                              {bet.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            {bet.status === 'pending' && hasPermission('settle_bets') && (
                              <div className="flex items-center justify-end gap-2">
                                <button onClick={() => handleSettleBet(bet.id, 'won')} className="p-2 bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white rounded-lg transition-all" title="ชนะ">
                                  <CheckCircle size={16} />
                                </button>
                                <button onClick={() => handleSettleBet(bet.id, 'lost')} className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-all" title="แพ้">
                                  <XCircle size={16} />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'promotions' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-white text-xl">จัดการโปรโมชั่น</h3>
                <div className="flex gap-4">
                  <select value={promoCategoryFilter} onChange={e => setPromoCategoryFilter(e.target.value)} className="bg-slate-800 text-white p-2 rounded-lg text-sm">
                    <option value="all">ทั้งหมด</option>
                    <option value="New User Bonus">New User Bonus</option>
                    <option value="Deposit Bonus">Deposit Bonus</option>
                    <option value="Turnover Bonus">Turnover Bonus</option>
                  </select>
                  <button 
                    onClick={() => { setNewPromo({ title: '', description: '', bonus_percent: 0, max_bonus: 0, turnover_req: 0 }); setShowPromoModal(true); }}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm transition-all flex items-center gap-2 shadow-lg shadow-red-600/20"
                  >
                    <Plus size={18} />
                    เพิ่มโปรโมชั่น
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {promotions.filter(p => promoCategoryFilter === 'all' || p.category === promoCategoryFilter).map(promo => (
                  <div key={promo.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden group hover:border-red-500/50 transition-all">
                    <div className="h-32 bg-slate-800 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-red-600/20 to-transparent" />
                      <div className="absolute bottom-4 left-4">
                        <h4 className="font-bold text-white text-lg">{promo.title}</h4>
                        <div className="text-xs text-red-500 font-bold uppercase tracking-widest">Bonus {promo.bonus_percent}%</div>
                      </div>
                      <div className="absolute top-4 right-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${promo.status === 'active' ? 'bg-green-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                          {promo.status}
                        </span>
                      </div>
                    </div>
                    <div className="p-6 space-y-4">
                      <p className="text-sm text-slate-400 line-clamp-2">{promo.description}</p>
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-800">
                          <div className="text-slate-500 mb-1">โบนัสสูงสุด</div>
                          <div className="text-white font-bold">{promo.max_bonus.toLocaleString()} ฿</div>
                        </div>
                        <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-800">
                          <div className="text-slate-500 mb-1">เทิร์นโอเวอร์</div>
                          <div className="text-white font-bold">{promo.turnover_req} เท่า</div>
                        </div>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <button 
                          onClick={() => {
                            setNewPromo(promo);
                            setShowPromoModal(true);
                          }}
                          className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold transition-all"
                        >
                          แก้ไข
                        </button>
                        <button 
                          onClick={async () => {
                            const res = await fetch('/api/admin/promotions', {
                              method: 'DELETE',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ adminPhone: currentUser.phone, id: promo.id })
                            });
                            if (res.ok) {
                              toast.success("ลบโปรโมชั่นสำเร็จ");
                              fetchData();
                            }
                          }}
                          className="py-2 px-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {showPromoModal && (
            <PromotionModal 
              onClose={() => setShowPromoModal(false)}
              onSave={async (promo) => {
                const res = await fetch('/api/admin/promotions', {
                  method: promo.id ? 'PUT' : 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ adminPhone: currentUser.phone, promo })
                });
                if (res.ok) {
                  toast.success(promo.id ? "แก้ไขโปรโมชั่นสำเร็จ" : "เพิ่มโปรโมชั่นสำเร็จ");
                  setShowPromoModal(false);
                  fetchData();
                }
              }}
              promo={newPromo.title ? newPromo : undefined}
            />
          )}

          {activeTab === 'settings' && (
            <div className="max-w-4xl space-y-6">
              <form onSubmit={handleSaveSettings} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <div className="p-6 border-b border-slate-800 bg-slate-800/30">
                  <h3 className="font-bold text-white flex items-center gap-2">
                    <Settings size={18} className="text-red-500" />
                    ตั้งค่าระบบทั่วไป
                  </h3>
                </div>
                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase">ชื่อเว็บไซต์</label>
                      <input 
                        type="text" 
                        value={settingsForm.site_name || ''}
                        onChange={(e) => setSettingsForm({...settingsForm, site_name: e.target.value})}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-red-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase">ฝากขั้นต่ำ (฿)</label>
                      <input 
                        type="number" 
                        value={settingsForm.min_deposit || ''}
                        onChange={(e) => setSettingsForm({...settingsForm, min_deposit: e.target.value})}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-red-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase">ถอนสูงสุดต่อครั้ง (฿)</label>
                      <input 
                        type="number" 
                        value={settingsForm.max_withdrawal || ''}
                        onChange={(e) => setSettingsForm({...settingsForm, max_withdrawal: e.target.value})}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-red-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase">เครดิตเริ่มต้นสมาชิกใหม่ (฿)</label>
                      <input 
                        type="number" 
                        value={settingsForm.default_credit || ''}
                        onChange={(e) => setSettingsForm({...settingsForm, default_credit: e.target.value})}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-red-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase">โหมดปิดปรับปรุง</label>
                      <div className="flex items-center gap-4 h-[50px]">
                        <button 
                          type="button"
                          onClick={() => setSettingsForm({...settingsForm, maintenance_mode: 'true'})}
                          className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${settingsForm.maintenance_mode === 'true' ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-500'}`}
                        >
                          เปิดใช้งาน
                        </button>
                        <button 
                          type="button"
                          onClick={() => setSettingsForm({...settingsForm, maintenance_mode: 'false'})}
                          className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${settingsForm.maintenance_mode === 'false' ? 'bg-green-600 text-white' : 'bg-slate-800 text-slate-500'}`}
                        >
                          ปิดใช้งาน
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-slate-800 flex justify-end">
                    <button type="submit" className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-red-600/20">
                      บันทึกการตั้งค่า
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'matches' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-white text-xl">คู่แข่งขันที่กำลังเปิดรับเดิมพัน</h3>
                <div className="flex gap-2">
                  <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-sm transition-all flex items-center gap-2">
                    <Filter size={18} /> กรองข้อมูล
                  </button>
                  <button onClick={fetchData} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm transition-all flex items-center gap-2 shadow-lg shadow-red-600/20">
                    <RefreshCw size={18} /> รีเฟรช
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                {leagues.map(league => (
                  <div key={league.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                    <div className="p-4 bg-slate-800/50 border-b border-slate-800 flex items-center gap-3">
                      <LeagueLogo src={league.logo} alt={league.name} fallback={league.name[0]} />
                      <span className="font-bold text-white">{league.name}</span>
                      <span className="ml-auto text-[10px] bg-slate-700 px-2 py-0.5 rounded text-slate-400 uppercase font-bold">{league.matches.length} คู่</span>
                    </div>
                    <div className="divide-y divide-slate-800">
                      {league.matches.map(match => (
                        <div key={match.id} className="p-4 flex items-center justify-between hover:bg-slate-800/20 transition-colors">
                          <div className="flex items-center gap-6 flex-1">
                            <div className="text-xs text-slate-500 w-12">{match.time}</div>
                            <div className="flex items-center gap-4 flex-1">
                              <div className="flex items-center gap-2 flex-1 justify-end cursor-pointer hover:text-red-500" onClick={() => setSelectedTeam(match.home)}>
                                <span className={`text-sm font-bold ${match.isHomeFavorite ? 'text-red-500' : 'text-white'}`}>{match.home}</span>
                                <TeamLogo name={match.home} className="w-6 h-6" />
                              </div>
                              <div className="px-3 py-1 bg-slate-800 rounded font-mono font-bold text-yellow-500">
                                {match.isLive ? (match.score || '0-0') : 'VS'}
                              </div>
                              <div className="flex items-center gap-2 flex-1 cursor-pointer hover:text-red-500" onClick={() => setSelectedTeam(match.away)}>
                                <TeamLogo name={match.away} className="w-6 h-6" />
                                <span className={`text-sm font-bold ${match.isAwayFavorite ? 'text-red-500' : 'text-white'}`}>{match.away}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 ml-8">
                            <div className="text-right">
                              <div className="text-[10px] text-slate-500 uppercase font-bold">HDP / OU</div>
                              <div className="text-xs font-bold text-white">{match.hdp} / {match.ou}</div>
                            </div>
                            <button className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 transition-all">
                              <Settings size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="space-y-6">
              <h3 className="font-bold text-white text-xl">รายงานสรุปผลการดำเนินงาน</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                  <div className="text-slate-500 text-xs font-bold uppercase mb-4">สัดส่วนการเดิมพัน</div>
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'ชนะ', value: 45, color: '#22c55e' },
                            { name: 'แพ้', value: 35, color: '#ef4444' },
                            { name: 'เสมอ/รอผล', value: 20, color: '#eab308' },
                          ]}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {[0, 1, 2].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={['#22c55e', '#ef4444', '#eab308'][index]} />
                          ))}
                        </Pie>
                        <RechartsTooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-4 text-[10px] font-bold uppercase mt-2">
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500" /> ชนะ</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500" /> แพ้</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-yellow-500" /> รอผล</div>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl md:col-span-2">
                  <div className="text-slate-500 text-xs font-bold uppercase mb-4">แนวโน้มกำไรรายเดือน</div>
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: 'ม.ค.', profit: 120000 },
                        { name: 'ก.พ.', profit: 150000 },
                        { name: 'มี.ค.', profit: 180000 },
                        { name: 'เม.ย.', profit: stats.netProfit },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                        <YAxis stroke="#64748b" fontSize={10} />
                        <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }} />
                        <Bar dataKey="profit" fill="#ef4444" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { title: 'รายงานการเงินละเอียด', icon: Wallet, color: 'text-blue-500' },
                  { title: 'รายงานการเดิมพันแยกตามลีก', icon: Ticket, color: 'text-red-500' },
                ].map((report, idx) => (
                  <button key={idx} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-red-500/50 transition-all text-left group flex items-center gap-6">
                    <div className={`w-14 h-14 bg-slate-800 rounded-xl flex items-center justify-center border border-slate-700 group-hover:border-red-500/30 shrink-0`}>
                      <report.icon size={28} className={report.color} />
                    </div>
                    <div>
                      <div className="font-bold text-white mb-1 text-lg">{report.title}</div>
                      <div className="text-sm text-slate-500">เรียกดูข้อมูลสรุปและส่งออกไฟล์ Excel/PDF สำหรับการตรวจสอบบัญชี</div>
                    </div>
                    <ChevronRight className="ml-auto text-slate-600 group-hover:text-red-500 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'admins' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-white text-xl">จัดการผู้ดูแลระบบและสิทธิ์การใช้งาน</h3>
                <button onClick={() => setIsAddingAdmin(true)} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm transition-all flex items-center gap-2 shadow-lg shadow-red-600/20">
                  <Plus size={18} />
                  เพิ่ม Admin ใหม่
                </button>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-800/50 text-slate-400 uppercase text-[10px] font-bold tracking-widest">
                    <tr>
                      <th className="px-6 py-4">Admin</th>
                      <th className="px-6 py-4">บทบาท</th>
                      <th className="px-6 py-4">สถานะ</th>
                      <th className="px-6 py-4">เข้าสู่ระบบล่าสุด</th>
                      <th className="px-6 py-4 text-right">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {users.filter(u => u.role !== 'user').map(admin => (
                      <tr key={admin.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-white">{admin.phone}</div>
                          <div className="text-[10px] text-slate-500">ID: #{admin.id}</div>
                        </td>
                        <td className="px-6 py-4">
                          <select 
                            value={admin.role}
                            onChange={(e) => handleUpdateRole(admin.id, e.target.value)}
                            disabled={admin.role === 'super_admin' && currentUser.phone !== admin.phone}
                            className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs font-bold text-white outline-none focus:ring-1 focus:ring-red-500"
                          >
                            <option value="super_admin">Super Admin</option>
                            <option value="manager">Manager</option>
                            <option value="staff">Staff</option>
                            <option value="user">User (Demote)</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <span className="flex items-center gap-1.5 text-green-500 text-[10px] font-bold uppercase">
                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                            Active
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-500">
                          {new Date().toLocaleDateString('th-TH')}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all">
                              <Settings size={16} />
                            </button>
                            {currentUser.role === 'super_admin' && admin.phone !== currentUser.phone && (
                              <button className="p-2 hover:bg-red-500/10 rounded-lg text-red-500 hover:bg-red-500 hover:text-white transition-all">
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
              <div className="p-4 border-b border-slate-800 bg-slate-800/30">
                <h3 className="font-bold text-white">Audit Log (ประวัติการทำงานของ Admin)</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-800/50 text-slate-400 uppercase text-[10px] font-bold tracking-widest">
                    <tr>
                      <th className="px-6 py-4">เวลา</th>
                      <th className="px-6 py-4">Admin</th>
                      <th className="px-6 py-4">การกระทำ</th>
                      <th className="px-6 py-4">เป้าหมาย</th>
                      <th className="px-6 py-4">รายละเอียด</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-6 py-4 text-xs text-slate-500">
                          {new Date(log.created_at).toLocaleString('th-TH')}
                        </td>
                        <td className="px-6 py-4 font-bold text-white">{log.admin_phone}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            log.action.includes('BAN') ? 'bg-red-500/20 text-red-500' : 
                            log.action.includes('CREDIT') ? 'bg-green-500/20 text-green-500' : 
                            'bg-blue-500/20 text-blue-500'
                          }`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs">
                          {log.target_type} ({log.target_id})
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-400">
                          {log.details}
                        </td>
                      </tr>
                    ))}
                    {auditLogs.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-slate-500">ไม่พบประวัติการทำงาน</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Add Admin Modal */}
      <AnimatePresence>
        {isAddingAdmin && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[130] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-white">เพิ่มผู้ดูแลระบบใหม่</h3>
                <button onClick={() => setIsAddingAdmin(false)} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleAddAdmin} className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">เบอร์โทรศัพท์ (Username)</label>
                  <input 
                    type="text" 
                    value={newAdminPhone}
                    onChange={(e) => setNewAdminPhone(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-red-500 transition-all"
                    placeholder="09XXXXXXXX"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">รหัสผ่าน</label>
                  <input 
                    type="password" 
                    value={newAdminPass}
                    onChange={(e) => setNewAdminPass(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-red-500 transition-all"
                    placeholder="••••••••"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">บทบาท</label>
                  <select 
                    value={newAdminRole}
                    onChange={(e) => setNewAdminRole(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-red-500 transition-all"
                  >
                    <option value="manager">Manager</option>
                    <option value="staff">Staff</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => setIsAddingAdmin(false)}
                    className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition-all"
                  >
                    ยกเลิก
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-red-600/20"
                  >
                    เพิ่ม Admin
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Credit Adjustment Modal */}
      <AnimatePresence>
        {adjustingCredit && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[130] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-white">ปรับเครดิตสมาชิก</h3>
                <button onClick={() => setAdjustingCredit(null)} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleUpdateCredit} className="p-6 space-y-4">
                <div className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-xl border border-slate-700">
                  <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center">
                    <User size={20} className="text-slate-400" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{adjustingCredit.phone}</div>
                    <div className="text-xs text-green-500">เครดิตปัจจุบัน: {adjustingCredit.credit.toLocaleString()} ฿</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    type="button"
                    onClick={() => setCreditType('add')}
                    className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${creditType === 'add' ? 'bg-green-600 text-white shadow-lg shadow-green-600/20' : 'bg-slate-800 text-slate-500'}`}
                  >
                    <Plus size={18} /> เพิ่มเครดิต
                  </button>
                  <button 
                    type="button"
                    onClick={() => setCreditType('remove')}
                    className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${creditType === 'remove' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'bg-slate-800 text-slate-500'}`}
                  >
                    <Minus size={18} /> ลดเครดิต
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">จำนวนเงิน (฿)</label>
                  <input 
                    type="number" 
                    value={creditAmount || ''}
                    onChange={(e) => setCreditAmount(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-red-500 transition-all"
                    placeholder="0.00"
                    required
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => setAdjustingCredit(null)}
                    className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition-all"
                  >
                    ยกเลิก
                  </button>
                  <button 
                    type="submit"
                    className={`flex-1 py-3 rounded-xl font-bold transition-all text-white shadow-lg ${creditType === 'add' ? 'bg-green-600 hover:bg-green-700 shadow-green-600/20' : 'bg-red-600 hover:bg-red-700 shadow-red-600/20'}`}
                  >
                    ยืนยันการปรับ
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* User Details Modal */}
      <AnimatePresence>
        {selectedUserDetails && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700">
                    <User size={24} className="text-slate-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-xl">{selectedUserDetails.user.phone}</h3>
                    <div className="text-xs text-slate-500">ID: #{selectedUserDetails.user.id} | สมัครเมื่อ: {new Date(selectedUserDetails.user.created_at).toLocaleDateString('th-TH')}</div>
                  </div>
                </div>
                <button onClick={() => setSelectedUserDetails(null)} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                    <div className="text-slate-500 text-xs font-bold uppercase mb-1">เครดิตคงเหลือ</div>
                    <div className="text-2xl font-bold text-green-500">{selectedUserDetails.user.credit.toLocaleString()} ฿</div>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                    <div className="text-slate-500 text-xs font-bold uppercase mb-1">ยอดเดิมพันทั้งหมด</div>
                    <div className="text-2xl font-bold text-white">{selectedUserDetails.bets.length} บิล</div>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                    <div className="text-slate-500 text-xs font-bold uppercase mb-1">สถานะบัญชี</div>
                    <div className={`text-2xl font-bold ${selectedUserDetails.user.status === 'banned' ? 'text-red-500' : 'text-blue-500'}`}>
                      {selectedUserDetails.user.status.toUpperCase()}
                    </div>
                  </div>
                </div>

                {/* Tabs for Details */}
                <div className="space-y-6">
                  <div className="border-b border-slate-800 flex gap-8">
                    <button className="pb-4 border-b-2 border-red-500 text-red-500 font-bold text-sm">ประวัติการเดิมพัน</button>
                    <button className="pb-4 text-slate-500 font-bold text-sm hover:text-white transition-colors">ประวัติธุรกรรม</button>
                    <button className="pb-4 text-slate-500 font-bold text-sm hover:text-white transition-colors">โปรโมชั่น</button>
                  </div>

                  <div className="space-y-4">
                    {selectedUserDetails.bets.map((bet: any) => (
                      <div key={bet.id} className="bg-slate-800/30 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                        <div>
                          <div className="text-xs text-slate-500 mb-1">{new Date(bet.created_at).toLocaleString('th-TH')}</div>
                          <div className="font-bold text-white">เดิมพัน: {bet.stake.toLocaleString()} ฿ | อัตราจ่าย: <span className={bet.odds < 0 ? 'text-red-500' : ''}>@{bet.odds}</span></div>
                        </div>
                        <div className="text-right">
                          <div className={`font-bold ${bet.status === 'win' ? 'text-green-500' : bet.status === 'loss' ? 'text-red-500' : 'text-blue-500'}`}>
                            {bet.status === 'win' ? `ชนะ: +${bet.potential_win.toLocaleString()} ฿` : bet.status === 'loss' ? 'แพ้' : 'รอผล'}
                          </div>
                        </div>
                      </div>
                    ))}
                    {selectedUserDetails.bets.length === 0 && (
                      <div className="text-center py-8 text-slate-500">ไม่พบประวัติการเดิมพัน</div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reset Password Modal */}
      <AnimatePresence>
        {resettingUser && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-white">รีเซ็ทรหัสผ่าน</h3>
                <button onClick={() => setResettingUser(null)} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleResetPassword} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">เบอร์โทรศัพท์</label>
                  <div className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-400 font-bold">
                    {resettingUser.phone}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">รหัสผ่านใหม่</label>
                  <input 
                    type="text" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-red-500 transition-all"
                    placeholder="กรอกรหัสผ่านใหม่"
                    required
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => setResettingUser(null)}
                    className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition-all"
                  >
                    ยกเลิก
                  </button>
                  <button 
                    type="submit"
                    disabled={resetLoading}
                    className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                  >
                    {resetLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 'ยืนยัน'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Promo Modal */}
      <AnimatePresence>
        {showPromoModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-white">เพิ่มโปรโมชั่นใหม่</h3>
                <button onClick={() => setShowPromoModal(false)} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">ชื่อโปรโมชั่น</label>
                  <input type="text" className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white outline-none focus:ring-2 focus:ring-red-500" placeholder="เช่น โปรสมาชิกใหม่ 100%" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">รายละเอียด</label>
                  <textarea className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white outline-none focus:ring-2 focus:ring-red-500 h-24" placeholder="รายละเอียดโปรโมชั่น..." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">โบนัส (%)</label>
                    <input type="number" className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white outline-none focus:ring-2 focus:ring-red-500" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">เทิร์นโอเวอร์ (เท่า)</label>
                    <input type="number" className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white outline-none focus:ring-2 focus:ring-red-500" />
                  </div>
                </div>
                <button className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-red-600/20 mt-4">
                  สร้างโปรโมชั่น
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- BetSlip Component ---
function BetSlip({ 
  bets, 
  removeBet, 
  clearAllBets, 
  stake, 
  setStake, 
  totalOdds, 
  potentialWin, 
  betHistory, 
  setBetHistory,
  activeTab,
  setActiveTab,
  hasNewFinishedBets,
  setHasNewFinishedBets,
  notifiedMatches,
  currentUser,
  setCurrentUser
}: {
  bets: SelectedBet[],
  removeBet: (id: string) => void,
  clearAllBets: () => void,
  stake: string,
  setStake: (val: string) => void,
  totalOdds: string,
  potentialWin: string,
  betHistory: any[],
  setBetHistory: React.Dispatch<React.SetStateAction<any[]>>,
  activeTab: 'current' | 'history',
  setActiveTab: (tab: 'current' | 'history') => void,
  hasNewFinishedBets: boolean,
  setHasNewFinishedBets: (val: boolean) => void,
  notifiedMatches: Set<string>,
  currentUser: User | null,
  setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>
}) {
  const [showSuccess, setShowSuccess] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState<BetHistoryItem | null>(null);
  const [isBetsCollapsed, setIsBetsCollapsed] = useState(false);
  const [loading, setLoading] = useState(false);

  const [historyFilter, setHistoryFilter] = useState<'all' | 'win' | 'loss' | 'pending'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchHistory = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/bets/history/${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setBetHistory(data.history || []);
      }
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchHistory();
    }
  }, [currentUser]);

  const filteredHistory = betHistory.filter((item: any) => {
    const matchesStatus = historyFilter === 'all' || item.status === historyFilter;
    
    // Parse date from "DD/MM/YYYY HH:mm:ss" or ISO string
    const dateStr = item.date || item.created_at;
    if (!dateStr) return matchesStatus;

    let itemDate: Date;
    if (dateStr.includes('/')) {
      const dateParts = dateStr.split(' ')[0].split('/');
      itemDate = new Date(`${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`);
    } else {
      itemDate = new Date(dateStr);
    }
    
    const matchesStartDate = !startDate || itemDate >= new Date(startDate);
    const matchesEndDate = !endDate || itemDate <= new Date(endDate);
    
    return matchesStatus && matchesStartDate && matchesEndDate;
  });

  const handleSubmit = async () => {
    if (!currentUser) {
      toast.error("กรุณาเข้าสู่ระบบก่อนวางเดิมพัน");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/bets/place', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          bets: bets.map(b => ({
            matchId: b.matchId,
            type: b.type,
            odds: b.odds,
            selection: b.selection,
            market: b.market,
            match: {
              home: b.match.home,
              away: b.match.away
            }
          })),
          stake: parseFloat(stake),
          odds: parseFloat(totalOdds),
          potentialWin: parseFloat(potentialWin)
        })
      });

      const data = await res.json();
      if (res.ok) {
        setCurrentUser({ ...currentUser, credit: data.newCredit });
        setShowSuccess(true);
        fetchHistory();
        
        setTimeout(() => {
          setShowSuccess(false);
          clearAllBets();
          setStake("100");
          setActiveTab('history');
        }, 2000);
      } else {
        toast.error(data.error || "เกิดข้อผิดพลาด");
      }
    } catch (err) {
      toast.error("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="bg-[#fef08a] text-slate-900 rounded-t-2xl md:rounded shadow-2xl relative pt-4 pb-6 px-4 font-mono paper-texture flex flex-col h-full"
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
        <div className="text-center border-b-2 border-dashed border-slate-400 pb-2 mb-2 shrink-0">
          <h3 className="text-lg font-bold tracking-widest uppercase">ใบเสร็จรับเงิน</h3>
          <p className="text-[10px] text-slate-600 mt-0.5">STAR SOCCER BETTING</p>
          <p className="text-[10px] text-slate-600">{(() => {
            const d = getThaiDate();
            return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}:${String(d.getUTCSeconds()).padStart(2, '0')}`;
          })()}</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-2 shrink-0">
          <button 
            onClick={() => { setActiveTab('current'); setSelectedHistory(null); }} 
            className={`flex-1 py-1 text-xs font-bold rounded border border-slate-400 transition-colors ${activeTab === 'current' ? 'bg-slate-800 text-white' : 'bg-transparent text-slate-700 hover:bg-slate-200'}`}
          >
            บิลปัจจุบัน
          </button>
          <button 
            onClick={() => { setActiveTab('history'); setSelectedHistory(null); setHasNewFinishedBets(false); }} 
            className={`flex-1 py-1 text-xs font-bold rounded border border-slate-400 transition-colors relative ${activeTab === 'history' ? 'bg-slate-800 text-white' : 'bg-transparent text-slate-700 hover:bg-slate-200'}`}
          >
            ประวัติ ({betHistory?.length || 0})
            {hasNewFinishedBets && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-600 rounded-full border-2 border-[#fef08a] animate-pulse shadow-sm"></span>
            )}
          </button>
        </div>

        <div className="flex-1 pr-1 overflow-y-auto scrollbar-hide">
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
                    เลือกคู่บอลที่สนใจจากรายการด้านซ้ายเพื่อเริ่มเดิมพัน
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

                  {bets.length > 0 && (
                    <div className="bg-white/50 p-3 rounded border border-slate-300 space-y-2 text-sm">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-700">อัตราจ่ายรวม:</span>
                        <span className="font-bold text-green-700 text-lg">@{totalOdds}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-700">ยอดที่คาดว่าจะได้รับ:</span>
                        <span className="font-bold text-red-600 text-lg">{potentialWin} ฿</span>
                      </div>
                    </div>
                  )}

                  <div 
                    className="flex justify-between items-center text-sm font-bold border-b border-slate-400 pb-2 cursor-pointer hover:bg-black/5 p-1 rounded transition-colors"
                    onClick={() => setIsBetsCollapsed(!isBetsCollapsed)}
                  >
                    <div className="flex items-center gap-2">
                      <span>{bets.length > 1 ? `สเต็ป ${bets.length}` : 'บอลเต็ง'}</span>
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
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className=""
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
                          
                          {isBetsCollapsed ? (
                            <div className="pl-5 flex justify-between items-center text-xs">
                              <span className="truncate">
                                <span className={bet.match.isHomeFavorite ? 'text-red-600' : 'text-blue-600'}>{bet.match.home}</span>
                                <span className="mx-1 text-slate-400">vs</span>
                                <span className={bet.match.isAwayFavorite ? 'text-red-600' : 'text-blue-600'}>{bet.match.away}</span>
                              </span>
                              <span className={`font-bold ${!isParlay && bet.odds < 0 ? 'text-red-600' : 'text-green-600'}`}>
    {isParlay ? calculateEuroOdds(bet.odds).toFixed(2) : bet.odds.toFixed(2)}
  </span>
                            </div>
                          ) : (
                            <div className="pl-5">
                              <div className="text-xs font-medium truncate">
                                <span className={bet.match.isHomeFavorite ? 'text-red-600' : 'text-blue-600'}>{bet.match.home}</span>
                                <span className="mx-1 text-slate-400">vs</span>
                                <span className={bet.match.isAwayFavorite ? 'text-red-600' : 'text-blue-600'}>{bet.match.away}</span>
                              </div>
                              <div className="flex justify-between items-end mt-1">
                                <div>
                                  <div className={`font-bold text-sm flex items-center gap-1 ${
                                    (bet.type === 'home' && !bet.match.isHomeFavorite) || (bet.type === 'away' && !bet.match.isAwayFavorite) 
                                      ? 'text-blue-700' 
                                      : 'text-red-700'
                                  }`}>
                                    <CheckCircle2 size={14} /> {bet.market.includes('HDP') ? `${bet.market}: ${bet.selection} (${bet.odds.toFixed(2)})` : bet.selection}
                                  </div>
                                  <div className="text-xs text-slate-500">{bet.market}</div>
                                </div>
                                <div className={`font-bold text-lg ${!isParlay && bet.odds < 0 ? 'text-red-600' : 'text-green-600'}`}>
    {isParlay ? calculateEuroOdds(bet.odds).toFixed(2) : bet.odds.toFixed(2)}
  </div>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </motion.div>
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
                  <span className="font-bold">{selectedHistory.bets.length > 1 ? `สเต็ป ${selectedHistory.bets.length}` : 'บอลเต็ง'}</span>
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
                    <div className="text-xs font-medium truncate">
                      <span className={bet.match.isHomeFavorite ? 'text-red-600' : 'text-blue-600'}>{bet.match.home}</span>
                      <span className="mx-1 text-slate-400">vs</span>
                      <span className={bet.match.isAwayFavorite ? 'text-red-600' : 'text-blue-600'}>{bet.match.away}</span>
                    </div>
                    <div className="flex justify-between items-end mt-1">
                      <div>
                        <div className={`font-bold text-sm flex items-center gap-1 ${
                          (bet.type === 'home' && !bet.match.isHomeFavorite) || (bet.type === 'away' && !bet.match.isAwayFavorite) 
                            ? 'text-blue-700' 
                            : 'text-red-700'
                        }`}>
                          <CheckCircle2 size={14} /> {bet.market.includes('HDP') ? `${bet.market}: ${bet.selection} (${bet.odds.toFixed(2)})` : bet.selection}
                        </div>
                        <div className="text-xs text-slate-500">{bet.market}</div>
                      </div>
                      <div className={`font-bold text-lg ${!isParlay && bet.odds < 0 ? 'text-red-600' : 'text-green-600'}`}>
    {isParlay ? calculateEuroOdds(bet.odds).toFixed(2) : bet.odds.toFixed(2)}
  </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* History Filters */}
              {!selectedHistory && (
                <div className="space-y-2 mb-4 bg-white/40 p-2 rounded border border-slate-300">
                  <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
                    {(['all', 'pending', 'win', 'loss'] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => setHistoryFilter(f)}
                        className={`px-2 py-1 text-[10px] font-bold rounded uppercase transition-colors border ${
                          historyFilter === f 
                            ? 'bg-slate-800 text-white border-slate-800' 
                            : 'bg-white/50 text-slate-600 border-slate-300 hover:bg-white'
                        }`}
                      >
                        {f === 'all' ? 'ทั้งหมด' : f === 'pending' ? 'รอผล' : f === 'win' ? 'ชนะ' : 'แพ้'}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">เริ่ม</label>
                      <input 
                        type="date" 
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full text-[10px] bg-white/80 border border-slate-300 rounded px-1 py-0.5 focus:outline-none focus:border-slate-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-500 uppercase">สิ้นสุด</label>
                      <input 
                        type="date" 
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full text-[10px] bg-white/80 border border-slate-300 rounded px-1 py-0.5 focus:outline-none focus:border-slate-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {(!filteredHistory || filteredHistory.length === 0) ? (
                <div className="py-12 text-center text-slate-500 flex flex-col items-center justify-center h-full">
                  <div className="relative mb-4">
                    <div className="bg-slate-200 p-4 rounded-full relative z-10 border-2 border-slate-300">
                      <History size={48} className="text-slate-400" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1.5 shadow-sm border border-slate-300 z-20">
                      <Search size={16} className="text-slate-500" />
                    </div>
                  </div>
                  <h4 className="font-bold text-slate-700 text-lg mb-1">ไม่พบประวัติการเดิมพัน</h4>
                  <p className="text-xs text-slate-500 max-w-[200px] leading-relaxed">
                    ลองปรับเปลี่ยนตัวกรองเพื่อค้นหาบิลของคุณ
                  </p>
                </div>
              ) : (
                filteredHistory.map((item: BetHistoryItem) => (
                  <div 
                    key={item.id} 
                    onClick={() => setSelectedHistory(item)}
                    className="bg-white/60 p-3 rounded border border-slate-400 cursor-pointer hover:bg-white transition-colors relative overflow-hidden"
                  >
                    {/* Status Ribbon */}
                    <div className={`absolute top-0 right-0 px-2 py-0.5 text-[8px] font-bold uppercase text-white ${
                      item.status === 'win' ? 'bg-green-600' : item.status === 'loss' ? 'bg-red-600' : 'bg-blue-600'
                    }`}>
                      {item.status === 'win' ? 'ชนะ' : item.status === 'loss' ? 'แพ้' : 'รอผล'}
                    </div>

                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>{item.date}</span>
                      <span className="mr-12">#{item.id}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{item.bets.length > 1 ? `สเต็ป ${item.bets.length}` : 'บอลเต็ง'}</span>
                        {item.bets.some(b => notifiedMatches.has(b.matchId)) && item.status === 'pending' && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[8px] font-bold bg-yellow-400 text-slate-900 animate-pulse">
                            อัพเดต
                          </span>
                        )}
                      </div>
                      <span className="font-bold text-green-700">@{item.totalOdds}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-600">เดิมพัน: <span className="font-bold text-slate-900">{item.stake}</span></span>
                      <span className={`${item.status === 'win' ? 'text-green-600' : 'text-red-600'} font-bold`}>
                        {item.status === 'win' ? `ได้: ${item.potentialWin}` : `ชนะ: ${item.potentialWin}`}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {activeTab === 'current' && (
          <div className="shrink-0 mt-1">
            <div className="bg-white/50 p-3 rounded border border-slate-300 space-y-2 relative z-10 text-sm">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-700">อัตราจ่ายรวม:</span>
                <span className="font-bold text-green-700 text-lg">@{bets.length > 0 ? totalOdds : '0.00'}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-0.5">
                    <label className="text-[9px] font-bold text-slate-500 uppercase">จำนวนเงิน:</label>
                    <span className="text-[9px] font-bold text-slate-400">บาท</span>
                  </div>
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
                    className="w-full bg-white border border-slate-400 rounded px-2 py-1 text-right font-bold text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                    placeholder="0.00"
                  />
                </div>
                <div className="grid grid-cols-2 gap-1 shrink-0">
                  {['100', '500'].map(amt => (
                    <button 
                      key={amt}
                      onClick={() => {
                        const currentStake = parseFloat(stake) || 0;
                        setStake((currentStake + parseFloat(amt)).toString());
                      }}
                      className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-[9px] px-2 py-1 rounded border border-slate-300 transition-colors font-bold"
                    >
                      +{amt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center pt-1 border-t border-slate-300">
                <span className="text-[10px] font-bold text-slate-600">จ่ายสูงสุด:</span>
                <span className="text-sm font-bold text-red-600">{bets.length > 0 ? potentialWin : '0.00'}</span>
              </div>
            </div>

            <button 
              onClick={() => setShowConfirm(true)}
              disabled={bets.length === 0 || !stake || parseFloat(stake) <= 0}
              className="w-full mt-1.5 bg-red-600 hover:bg-red-700 disabled:bg-slate-400 text-white font-sans font-bold text-sm py-2 rounded shadow-md transition-colors flex items-center justify-center gap-2 relative z-10"
            >
              <CheckCircle2 size={16} /> ส่งบิลเดิมพัน
            </button>
          </div>
        )}
      </div>

      <div className="receipt-bottom z-10"></div>
    </div>
  );
}

function FishPrawnCrabModal({ onClose }: { onClose: () => void }) {
  return (
    <>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[95vw] max-w-4xl aspect-[4/3] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-[101] overflow-hidden flex flex-col"
      >
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
              <Dices className="text-yellow-500" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white leading-none">น้ำเต้าปูปลา</h3>
              <p className="text-xs text-slate-400 mt-1">เกมพื้นบ้านยอดนิยม (Demo Mode)</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                const iframe = document.querySelector('iframe[title="น้ำเต้าปูปลา"]') as HTMLIFrameElement;
                if (iframe) iframe.src = iframe.src;
              }}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-full transition-all"
              title="รีเฟรชเกม"
            >
              <RefreshCw size={20} />
            </button>
            <button 
              onClick={onClose} 
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-full transition-all"
            >
              <X size={24} />
            </button>
          </div>
        </div>
        
        <div className="flex-1 bg-black relative">
          <iframe 
            src="https://cdn.kingmidasgames.net/asia-ig7/thai-fish-prawn-crab-mini/2024-10-28-10-18-30/index.html?lang=th&test=1&disableBalance=1" 
            className="w-full h-full border-none"
            title="น้ำเต้าปูปลา"
            allow="autoplay; fullscreen"
          />
        </div>
      </motion.div>
    </>
  );
}

function MatchDetailsModal({ match, onClose }: { match: Match, onClose: () => void }) {
  const [newsData, setNewsData] = useState<any>(null);
  const [loadingNews, setLoadingNews] = useState(true);
  const [ratings, setRatings] = useState<any>(null);
  const [loadingRatings, setLoadingRatings] = useState(true);

  useEffect(() => {
    // Simulate fetching data from a sports news API
    setLoadingNews(true);
    const timer = setTimeout(() => {
      setNewsData({
        homeNews: `${match.home} ลงสนามนัดนี้ด้วยความมั่นใจเต็มเปี่ยม เพลย์เมกเกอร์ตัวเก่งฟิตสมบูรณ์หลังหายจากอาการบาดเจ็บเล็กน้อยเมื่อสัปดาห์ก่อน คาดว่าผู้จัดการทีมจะใช้ระบบ 4-3-3 ที่ทำผลงานได้ดีในช่วงหลัง`,
        awayNews: `${match.away} กำลังประสบปัญหาผู้เล่นบาดเจ็บในแนวรับ โดยเฉพาะเซนเตอร์แบ็คตัวจริงที่ยังต้องเช็คฟิต ซึ่งอาจทำให้ต้องปรับแท็กติกใหม่ และน่าจะเน้นการโต้กลับเร็วเพื่อหาช่องว่างในแนวรับคู่แข่ง`,
        headToHead: `จากการพบกัน 5 นัดหลังสุด ${match.home} ชนะ 3 ครั้ง ${match.away} ชนะ 1 ครั้ง และเสมอกัน 1 ครั้ง โดยการเจอกันครั้งล่าสุดจบลงด้วยผลเสมอ 2-2 อย่างสุดมันส์`,
        homeFormAnalysis: `ผลงานในบ้านแข็งแกร่งมาก ชนะ 4 จาก 5 นัดหลังสุด เกมรุกกำลังท็อปฟอร์ม ยิงเฉลี่ย 2.5 ประตูต่อเกม`,
        awayFormAnalysis: `ฟอร์มนอกบ้านช่วงหลังไม่ค่อยดีนัก เสียประตูก่อนถึง 4 จาก 5 นัดเยือนล่าสุด ทำให้ยากต่อการเก็บแต้มกลับออกไป`
      });
      setLoadingNews(false);
    }, 800);

    // Fetch real player ratings from SportAPI7
    const fetchRatings = async () => {
      setLoadingRatings(true);
      try {
        const res = await fetch(`/api/player-ratings?playerId=817181&tournamentId=132&seasonId=65360`);
        if (res.ok) {
          const data = await res.json();
          setRatings(data);
        }
      } catch (err) {
        console.error("Error fetching ratings:", err);
      } finally {
        setLoadingRatings(false);
      }
    };

    fetchRatings();

    return () => clearTimeout(timer);
  }, [match.home, match.away, match.id]);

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
    const baseClasses = "w-7 h-7 flex items-center justify-center text-white rounded shadow-lg border-b-2 transition-all duration-200 hover:-translate-y-0.5 relative z-10 font-black text-[10px]";
    let icon, colorClasses, title, label;
    
    switch(result) {
      case 'W':
        icon = <Check size={12} strokeWidth={4} />;
        colorClasses = "bg-emerald-500 border-emerald-700 shadow-emerald-900/20";
        title = "ชนะ (Win)";
        label = "W";
        break;
      case 'D':
        icon = <Minus size={12} strokeWidth={4} />;
        colorClasses = "bg-amber-500 border-amber-700 shadow-amber-900/20";
        title = "เสมอ (Draw)";
        label = "D";
        break;
      case 'L':
        icon = <X size={12} strokeWidth={4} />;
        colorClasses = "bg-rose-500 border-rose-700 shadow-rose-900/20";
        title = "แพ้ (Loss)";
        label = "L";
        break;
      default: return null;
    }

    return (
      <div className="group relative flex items-center cursor-help" title={title}>
        <div className={`${baseClasses} ${colorClasses} flex flex-col items-center justify-center`}>
          {icon}
          <span className="leading-none mt-0.5">{label}</span>
        </div>
        {!isLast && <div className="w-1 h-0.5 bg-slate-700 mx-0.5 opacity-20"></div>}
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
              <TeamLogo name={match.home} className="w-16 h-16" />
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
                {match.isFinished ? 'FT' : match.isLive ? (
                  <div className="flex flex-col items-center gap-1">
                    <div className="flex flex-col items-center mb-0.5">
                      <span className="text-[10px] font-bold text-slate-500 leading-none">{match.time}</span>
                      {match.date && (
                        <span className="text-[8px] text-slate-600 leading-none">
                          {match.date.slice(6, 8)}/{match.date.slice(4, 6)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_5px_rgba(239,68,68,0.8)]"></div>
                      <span className="text-red-500 font-bold text-[10px] tracking-wider uppercase animate-pulse">LIVE</span>
                      <TickingMatchMinute minute={match.minute} time={match.time} isLive={match.isLive} />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-bold text-slate-300">{match.time}</span>
                    {match.date && (
                      <span className="text-[10px] text-slate-500">
                        {match.date.slice(6, 8)}/{match.date.slice(4, 6)}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="text-center flex-1 flex flex-col items-center">
              <TeamLogo name={match.away} className="w-16 h-16" />
              <div className={`text-2xl font-bold mb-2 ${match.isAwayFavorite ? 'text-red-500' : 'text-white'}`}>{match.away}</div>
              <div className="flex justify-center items-center">
                {form.away.map((f, i) => <React.Fragment key={i}>{renderFormIcon(f, i === form.away.length - 1)}</React.Fragment>)}
              </div>
            </div>
          </div>

          {/* Prediction */}
          {match.prediction && (
            <div className="mb-8 p-4 bg-yellow-400/10 border border-yellow-400/30 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Trophy className="w-5 h-5 text-yellow-400" />
                <h4 className="text-sm font-bold text-yellow-400 uppercase tracking-wider">ทีเด็ด / บทวิเคราะห์</h4>
              </div>
              <p className="text-slate-200 text-lg font-medium leading-relaxed">
                {match.prediction}
              </p>
            </div>
          )}

          {/* Stats */}
          <div className="space-y-6 mb-8">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-2">สถิติการแข่งขัน</h4>
            
            <StatBar label="การครองบอล %" home={stats.possession[0]} away={stats.possession[1]} />
            <StatBar label="โอกาสยิง" home={stats.shots[0]} away={stats.shots[1]} />
            <StatBar label="ยิงเข้ากรอบ" home={stats.shotsOnTarget[0]} away={stats.shotsOnTarget[1]} />
            <StatBar label="เตะมุม" home={stats.corners[0]} away={stats.corners[1]} />
            <StatBar label="ใบเหลือง" home={stats.yellowCards[0]} away={stats.yellowCards[1]} reverseColors />
            <StatBar label="ใบแดง" home={stats.redCards[0]} away={stats.redCards[1]} reverseColors />
          </div>

          {/* Head-to-Head Section */}
          <div className="space-y-4 mb-8">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b border-slate-800 pb-2">
              <History size={16} className="text-purple-500" />
              สถิติการพบกัน (H2H)
            </h4>
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
              {[
                { date: '10/03/2026', home: match.home, away: match.away, score: '2-2', winner: 'D' },
                { date: '15/11/2025', home: match.away, away: match.home, score: '1-0', winner: 'A' },
                { date: '20/08/2025', home: match.home, away: match.away, score: '3-1', winner: 'H' },
                { date: '12/04/2025', home: match.away, away: match.home, score: '0-2', winner: 'H' },
                { date: '05/01/2025', home: match.home, away: match.away, score: '1-2', winner: 'A' },
              ].map((h2h, idx) => (
                <div key={idx} className="grid grid-cols-4 gap-2 p-3 text-xs border-b border-slate-700/50 last:border-0 hover:bg-slate-700/30 transition-colors">
                  <div className="text-slate-500">{h2h.date}</div>
                  <div className="col-span-2 text-slate-200 truncate">{h2h.home} vs {h2h.away}</div>
                  <div className="text-right font-bold text-yellow-400">{h2h.score}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Sportmonks Data Section */}
          <div className="space-y-4 mb-8">

          </div>

          {/* Player Ratings Section */}
          <div className="space-y-4 mb-8">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b border-slate-800 pb-2">
              <TrendingUp size={16} className="text-green-500" />
              เรตติ้งผู้เล่นล่าสุด (SportAPI7)
            </h4>
            
            {loadingRatings ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : ratings && ratings.seasonRatings ? (
              <div className="grid grid-cols-1 gap-3">
                {ratings.seasonRatings.slice(0, 5).map((rating: any, idx: number) => (
                  <div key={idx} className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 flex items-center justify-between hover:bg-slate-800 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center font-bold text-white">
                        {idx + 1}
                      </div>
                      <div>
                        <div className="font-bold text-white">Match {idx + 1}</div>
                        <div className="text-xs text-slate-500">
                          {rating.event.homeTeam.name} vs {rating.event.awayTeam.name}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-xl font-black text-green-400">{rating.rating.toFixed(1)}</div>
                        <div className="text-[10px] text-slate-500 uppercase font-bold">Rating</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500 bg-slate-800/20 rounded-xl border border-dashed border-slate-700">
                ไม่พบข้อมูลเรตติ้งสำหรับแมตช์นี้
              </div>
            )}
          </div>

          {/* Team News & Form Analysis */}
          <div className="space-y-6">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <Newspaper size={16} />
              ข่าวทีมและวิเคราะห์ฟอร์ม
            </h4>

            {loadingNews ? (
              <div className="flex flex-col items-center justify-center py-8 text-slate-500">
                <div className="w-8 h-8 border-4 border-slate-600 border-t-red-500 rounded-full animate-spin mb-4"></div>
                <p className="text-sm">กำลังดึงข้อมูลข่าวสารและบทวิเคราะห์ล่าสุด...</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                    <h5 className="font-bold text-white mb-2 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      ข่าวสาร {match.home}
                    </h5>
                    <p className="text-sm text-slate-300 leading-relaxed">{newsData.homeNews}</p>
                    
                    <div className="mt-4 pt-4 border-t border-slate-700/50">
                      <h6 className="text-xs font-bold text-slate-400 uppercase mb-1">ฟอร์มล่าสุด</h6>
                      <p className="text-sm text-slate-300">{newsData.homeFormAnalysis}</p>
                    </div>
                  </div>

                  <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                    <h5 className="font-bold text-white mb-2 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      ข่าวสาร {match.away}
                    </h5>
                    <p className="text-sm text-slate-300 leading-relaxed">{newsData.awayNews}</p>
                    
                    <div className="mt-4 pt-4 border-t border-slate-700/50">
                      <h6 className="text-xs font-bold text-slate-400 uppercase mb-1">ฟอร์มล่าสุด</h6>
                      <p className="text-sm text-slate-300">{newsData.awayFormAnalysis}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                  <h5 className="font-bold text-white mb-2 flex items-center gap-2">
                    <Activity size={16} className="text-yellow-500" />
                    วิเคราะห์สถิติการพบกัน (H2H)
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

function TopUpModal({ userId, onClose, onSuccess }: { userId: number, onClose: () => void, onSuccess: (newCredit: number) => void }) {
  const [amount, setAmount] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError("กรุณาระบุจำนวนเงินที่ถูกต้อง");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/user/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, amount: numAmount })
      });

      const data = await response.json();
      if (response.ok) {
        setTimeout(() => {
          toast.success(`เติมเงินสำเร็จ! ยอดเงินคงเหลือใหม่: ${data.newCredit.toLocaleString()} ฿`);
        }, 0);
        onSuccess(data.newCredit);
        onClose();
      } else {
        setError(data.error || "เกิดข้อผิดพลาด");
      }
    } catch (err) {
      setError("ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
      >
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-gradient-to-r from-green-900/20 to-slate-900">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Plus className="text-green-500" /> เติมเงินเข้าระบบ
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleTopUp} className="p-6 space-y-6">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm flex items-center gap-2">
              <AlertCircle size={16} /> {error}
            </div>
          )}
          
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">จำนวนเงินที่ต้องการเติม (฿)</label>
            <div className="relative">
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="ระบุจำนวนเงิน เช่น 500"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-4 text-white text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-green-500 transition-all placeholder:text-slate-600"
                autoFocus
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">THB</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[100, 300, 500, 1000, 3000, 5000].map(val => (
              <button 
                key={val}
                type="button"
                onClick={() => setAmount(val.toString())}
                className="py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-300 font-bold transition-colors text-sm"
              >
                +{val.toLocaleString()}
              </button>
            ))}
          </div>

          <div className="pt-4">
            <button 
              type="submit" 
              disabled={loading || !amount}
              className="w-full py-4 bg-green-600 hover:bg-green-700 disabled:bg-slate-700 text-white font-bold rounded-xl shadow-lg shadow-green-900/20 transition-all flex items-center justify-center gap-2 text-lg"
            >
              {loading ? "กำลังดำเนินการ..." : "ยืนยันการเติมเงิน"}
            </button>
            <p className="text-center text-xs text-slate-500 mt-4">
              * นี่คือการจำลองการเติมเงินเพื่อทดสอบระบบเท่านั้น
            </p>
          </div>
        </form>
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


