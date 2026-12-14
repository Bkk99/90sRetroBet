import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Receipt, Trash2, X, TrendingUp, Clock, CheckCircle2, AlertCircle, ChevronRight, ChevronLeft, 
  Trophy, Flame, Plus, Search, History, Ticket, Check, Minus, Newspaper, Activity, 
  ChevronDown, ChevronUp, Bell, BellRing, Home, LogIn, UserPlus, User, Users, LogOut, Eye, EyeOff, 
  LayoutDashboard, Menu, Wallet, ArrowUpRight, ArrowDownLeft, Dices, RefreshCw, 
  Settings, Shield, Gift, BarChart3, FileText, CheckCircle, XCircle, Ban, Star, 
  CreditCard, Landmark, Filter, Calendar, Video, ExternalLink, Play, Send,
  Mail, FileSpreadsheet, CalendarDays, Layout, ClipboardList, MessageSquare, Share2, Globe, Box, Sun, Moon,
  Sparkles, Swords, Layers, Zap, Terminal, Plane, Gamepad2, Flag
} from 'lucide-react';
import { UFABETAssistant } from './components/UFABETAssistant';
import { CommunityPunditHub } from './components/CommunityPunditHub';
import { WinParticles } from './components/WinParticles';
import { H2HComparisonModal } from './components/H2HComparisonModal';
import { HeaderMatchBar } from './components/HeaderMatchBar';
import { MatchSubscriptionModal, MatchAlertPreferences, DEFAULT_ALERT_PREFS } from './components/MatchSubscriptionModal';
import { QuickSearchModal } from './components/QuickSearchModal';
import { MatchPossessionMiniChart, getMatchPossessionStats } from './components/MatchPossessionMiniChart';
import { MatchFormSparkline, deriveCornerHandicap } from './components/MatchFormSparkline';
import { MatchStatsAndTipModal } from './components/MatchStatsAndTipModal';
import { DepositHistoryModal } from './components/DepositHistoryModal';
import { DepositAnalytics } from './components/DepositAnalytics';
import { TeamLogo, LeagueLogo } from './components/TeamLogo';
import { TournamentHeader } from './components/TournamentHeader';
import { CasinoSuiteView } from './components/CasinoSuiteView';
import { MarketingSuite } from './components/MarketingSuite';
import { TraditionalGamesView } from './components/TraditionalGamesView';
import { AnalysisHubView } from './components/AnalysisHubView';
import { SportsbooksHubView } from './components/SportsbooksHubView';
import { UfabetBoardView, ProviderBoardId } from './components/UfabetBoardView';
import { TeamSquadModal } from './components/TeamSquadModal';
import { GoogleFormsModal } from './components/GoogleFormsModal';
import { OpenClawApiModal } from './components/OpenClawApiModal';
import { getFootballLogoUrl, matchesTeamKeyword } from './services/footballLogos';
import { computeBetSlipSummary, BET_MODE_RULES, toDecimalOdds, BetMode } from './utils/betSlipEngine';
import { 
  subscribeToFollowedLeagues, 
  followLeague, 
  unfollowLeague, 
  notifyMatchStartForFollowedLeague, 
  requestNotificationPermission 
} from './services/leagueNotificationService';

import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { Toaster, toast } from 'sonner';
import { searchTeam, getTeamLogo, getSoccerLeagues, getSoccerLeagueStandings, getSoccerMatchDetail, getFallbackStandingsByLeagueId, PREMIER_LEAGUE_STANDINGS } from './services/sportService';

// --- Types ---
type BetType = 'home' | 'away' | 'over' | 'under' | 'corner_home' | 'corner_away' | 'corner_over' | 'corner_under' | 'card_over' | 'card_under';

interface User {
  id: number;
  phone: string;
  line_id: string | null;
  credit: number;
  role: string;
}

interface Match {
  id: string;
  liveId?: string;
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
  cornersHdp?: string;
  cornersHomeOdds?: number;
  cornersAwayOdds?: number;
  cornersOu?: string;
  cornersOverOdds?: number;
  cornersUnderOdds?: number;
  cardsHdp?: string;
  cardsOu?: string;
  cardsOverOdds?: number;
  cardsUnderOdds?: number;
  isLive?: boolean;
  isFinished?: boolean;
  score?: string;
  minute?: string | number;
  leagueName?: string;
  leagueLogo?: string;
  homeLogo?: string;
  awayLogo?: string;
  sourcePath?: string;
  espnEventId?: string;
  espnLeagueSlug?: string;
  hasH2H?: boolean;
  prediction?: string;
  tip?: string;
  fullTimeText?: string;
  source?: string;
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
  betMode?: 'single' | 'step' | 'parlay';
}

interface BetHistoryItem {
  id: string;
  date: string;
  bets: SelectedBet[];
  stake: string;
  totalOdds: string;
  potentialWin: string;
  status?: 'win' | 'loss' | 'pending';
  betMode?: 'single' | 'step' | 'parlay';
}

// --- Mock Data (Empty initial state, will be populated by API) ---
const LEAGUES: League[] = [];

const NEWS_TICKER = [
  "🔥 ด่วน! โรนัลโด้ (R9) ย้ายซบ อินเตอร์ มิลาน ด้วยค่าตัวสถิติโลก",
  "⚽️ แมนฯ ยูไนเต็ด คว้าทริปเปิ้ลแชมป์สุดยิ่งใหญ่",
  "👟 เดวิด เบ็คแฮม เปิดตัวรองเท้าสตั๊ด Predator รุ่นใหม่",
  "🏆 ฟันธง! นิวคาสเซิ่ล (รอง) บุกแบ่งแต้ม เพลินอุรา",
  "⭐️ อลัน เชียเรอร์ ซัดแฮตทริกพานิวคาสเซิ่ลถล่มคู่แข่ง"
];

// --- Global Cache ---
const logoCache = new Map<string, string | 'NOT_FOUND'>();

const TRANSLATIONS = {
  th: {
    home: "หน้าแรก",
    live: "บอลสด",
    today: "วันนี้",
    upcoming: "ล่วงหน้า",
    results: "ผลการแข่งขัน",
    myBets: "โพยของฉัน",
    history: "ประวัติ",
    newsLatest: "ข่าวล่าสุด",
    menuNav: "เมนูหลัก",
    topLeagues: "ลีกยอดนิยม",
    betslip: "บิลเดิมพัน",
    draw: "เสมอ",
    matches: "การแข่งขัน",
    leagues: "ลีก",
    standings: "ตารางคะแนน",
    status: "สถานะปัจจุบัน",
    liveMatches: "การแข่งขันสด",
    todayMatches: "การแข่งขันวันนี้",
    upcomingSchedule: "ตารางล่วงหน้า",
    matchResults: "ผลการแข่งขัน",
    liveScore: "ชุดบอลสด",
    matchesRunning: "คู่กำลังแข่ง",
    games: "เกมพื้นบ้าน",
    rank: "อันดับ",
    team: "ทีม",
    points: "แต้ม",
    selectFavLeague: "เลือกลีกโปรด",
    top5: "ตารางคะแนน (Top 5)",
    noStandings: "ไม่พบข้อมูลตารางคะแนน",
    loginRequired: "กรุณาเข้าสู่ระบบก่อนวางเดิมพัน",
    errorOccurred: "เกิดข้อผิดพลาด",
    login: "เข้าสู่ระบบ",
    register: "สมัครสมาชิก",
    quickBet: "เดิมพันทันที",
    stake: "เงินเดิมพัน",
    confirm: "ยืนยัน",
    cancel: "ยกเลิก",
    search: "ค้นหา...",
    noResults: "ไม่พบข้อมูล",
    notification: "แจ้งเตือน",
    settings: "ตั้งค่า",
    deposit: "ฝากเงิน",
    withdraw: "ถอนเงิน",
    credit: "ยอดเงิน",
    allSports: "กีฬาทั้งหมด",
    football: "ฟุตบอล",
    basketball: "บาสเกตบอล",
    tennis: "เทนนิส",
    esports: "อีสปอร์ต",
    league: "ลีก",
    time: "เวลา",
    teams: "ทีมแข่งขัน",
    hdp: "แฮนดิแคป",
    ou: "สูง/ต่ำ",
    odds: "ค่าน้ำ",
    tip: "ทิปบอล",
    betNow: "เดิมพันทันที",
    all: "ทั้งหมด",
    currentStatus: "สถานะปัจจุบัน",
    liveCompetitions: "บอลที่กำลังแข่ง",
  },
  en: {
    home: "Home",
    live: "Live",
    today: "Today",
    upcoming: "Upcoming",
    results: "Results",
    myBets: "My Bets",
    history: "History",
    newsLatest: "Latest News",
    menuNav: "Main Menu",
    topLeagues: "Top Leagues",
    betslip: "Betslip",
    draw: "Draw",
    matches: "Matches",
    leagues: "Leagues",
    standings: "Standings",
    status: "Current Status",
    liveMatches: "Live Matches",
    todayMatches: "Today's Matches",
    upcomingSchedule: "Upcoming Schedule",
    matchResults: "Match Results",
    liveScore: "Live Score",
    matchesRunning: "Matches Live",
    games: "Games",
    rank: "Rank",
    team: "Team",
    points: "Points",
    selectFavLeague: "Select Favorite League",
    top5: "Standings (Top 5)",
    noStandings: "No standings data found",
    loginRequired: "Please login to place a bet",
    errorOccurred: "An error occurred",
    login: "Login",
    register: "Register",
    quickBet: "Quick Bet",
    stake: "Stake",
    confirm: "Confirm",
    cancel: "Cancel",
    search: "Search...",
    noResults: "No results",
    notification: "Notifications",
    settings: "Settings",
    deposit: "Deposit",
    withdraw: "Withdraw",
    credit: "Credit",
    allSports: "All Sports",
    football: "Football",
    basketball: "Basketball",
    tennis: "Tennis",
    esports: "eSports",
    league: "League",
    time: "Time",
    teams: "Teams",
    hdp: "Handicap",
    ou: "Over/Under",
    odds: "Odds",
    tip: "Tip",
    betNow: "Bet Now",
    all: "All",
    currentStatus: "Current Status",
    liveCompetitions: "Live Competitions",
  }
};

const LeagueList = ({ 
  onSelect, 
  followedLeagues = [], 
  onToggleFollow 
}: { 
  onSelect: (league: any) => void; 
  followedLeagues?: string[];
  onToggleFollow?: (name: string) => void;
}) => {
  const [apiLeagues, setApiLeagues] = useState<any[]>([]);
  const [countries365, setCountries365] = useState<any[]>([]);
  const [selectedCountryId, setSelectedCountryId] = useState<number | 'all'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeagues = async () => {
      try {
        const [data, data365] = await Promise.all([
          getSoccerLeagues(),
          fetch('/api/365/competitions?sportId=1').then((r) => r.json()).catch(() => null),
        ]);
        if (data && data.leagues) {
          setApiLeagues(data.leagues);
        }
        if (data365?.countries) {
          setCountries365(data365.countries);
        }
      } catch (error) {
        console.error("Failed to fetch leagues", error);
      } finally {
        setLoading(false);
      }
    };
    fetchLeagues();
  }, []);

  const visibleLeagues = useMemo(() => {
    if (selectedCountryId === 'all') return apiLeagues;
    const countryObj = countries365.find((c) => Number(c.id) === Number(selectedCountryId));
    if (!countryObj) return apiLeagues;
    return apiLeagues.filter((l) => {
      const cText = `${l.country || ''} ${l.name || ''}`.toLowerCase();
      return (
        cText.includes((countryObj.nameEn || '').toLowerCase()) ||
        cText.includes((countryObj.name || '').toLowerCase()) ||
        (countryObj.id === 1 && cText.includes('premier')) ||
        (countryObj.id === 2 && cText.includes('la liga')) ||
        (countryObj.id === 3 && cText.includes('serie a')) ||
        (countryObj.id === 4 && cText.includes('bundesliga')) ||
        (countryObj.id === 5 && cText.includes('ligue 1')) ||
        (countryObj.id === 134 && cText.includes('thai')) ||
        (countryObj.id === 45 && cText.includes('j-league')) ||
        (countryObj.id === 0 && (cText.includes('champions') || cText.includes('uefa')))
      );
    });
  }, [apiLeagues, countries365, selectedCountryId]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-wider">
            ทุกลีกฟุตบอล & รายการแข่งขันตามประเทศ (langId: 88 · Asia/Bangkok)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            กรองตามประเทศหรือคลิกเพื่อดูตารางคะแนน สถิติผู้นำลีก และกดกระดิ่ง 🔔 เพื่อติดตามแจ้งเตือนเตะสด
          </p>
        </div>
      </div>

      {countries365.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
          <button
            type="button"
            onClick={() => setSelectedCountryId('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 border transition-colors ${
              selectedCountryId === 'all'
                ? 'bg-blue-600 text-white border-blue-500'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            ทุกประเทศ
          </button>
          {countries365.map((ct) => (
            <button
              key={ct.id}
              type="button"
              onClick={() => setSelectedCountryId(ct.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 border transition-colors flex items-center gap-1.5 ${
                selectedCountryId === ct.id
                  ? 'bg-blue-600 text-white border-blue-500'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>{ct.flag}</span>
              <span>{ct.name}</span>
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="text-slate-400 text-center py-8">Loading leagues...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleLeagues.map((league: any) => {
            const isFollowed = followedLeagues.includes(league.name);
            return (
              <div 
                key={league.slug || league.id} 
                onClick={() => onSelect({ id: league.slug || league.id, name: league.name })} 
                className="bg-white/80 dark:bg-slate-900 backdrop-blur-lg shadow-sm p-4 rounded-xl text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 flex items-center justify-between transition-all border border-blue-500/20 hover:border-blue-500 cursor-pointer group"
              >
                <div className="flex flex-col items-start pr-2">
                  <span className="font-bold text-base text-slate-900 dark:text-white group-hover:text-blue-500 transition-colors">{league.name}</span>
                  <span className="text-xs text-slate-400">{league.country}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {onToggleFollow && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFollow(league.name);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs border ${
                        isFollowed 
                          ? 'bg-amber-400 text-slate-950 border-amber-300 font-black' 
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-blue-50'
                      }`}
                      title={isFollowed ? 'ยกเลิกการติดตามลีก' : 'ติดตามการแจ้งเตือนเตะสด (Firestore)'}
                    >
                      <Bell size={13} fill={isFollowed ? 'currentColor' : 'none'} />
                      <span>{isFollowed ? 'ติดตามแล้ว' : 'ติดตาม'}</span>
                    </button>
                  )}
                  <ChevronRight className="text-slate-400 group-hover:translate-x-1 transition-transform" size={18} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const StandingsView = ({ 
  standings, 
  leagueName, 
  onSelectLeague, 
  onSelectTeam,
  onOpenClubProfile,
  currentLeagueId,
  onRefresh,
  loading
}: { 
  standings: any[], 
  leagueName?: string, 
  onSelectLeague?: (league: { name: string, id: string }) => void,
  onSelectTeam?: (teamName: string) => void,
  onOpenClubProfile?: (teamName: string) => void,
  currentLeagueId?: string,
  onRefresh?: () => void,
  loading?: boolean
}) => {
  const [standingsTab, setStandingsTab] = useState<'table' | 'leaders' | 'fixtures'>('table');
  const [compDetails, setCompDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    const lid = currentLeagueId || 'eng.1';
    let active = true;
    setLoadingDetails(true);
    fetch(`/api/365/competition/${encodeURIComponent(lid)}/details`)
      .then((r) => r.json())
      .then((data) => {
        if (active) setCompDetails(data);
      })
      .catch(() => {
        if (active) setCompDetails(null);
      })
      .finally(() => {
        if (active) setLoadingDetails(false);
      });
    return () => {
      active = false;
    };
  }, [currentLeagueId]);

  const topStandingsLeagues = [
    { name: 'Premier League', id: 'eng.1', icon: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
    { name: 'La Liga', id: 'esp.1', icon: '🇪🇸' },
    { name: 'Serie A', id: 'ita.1', icon: '🇮🇹' },
    { name: 'Bundesliga', id: 'ger.1', icon: '🇩🇪' },
    { name: 'Ligue 1', id: 'fra.1', icon: '🇫🇷' },
    { name: 'Thai League', id: 'tha.1', icon: '🇹🇭' },
    { name: 'J-League 1', id: 'jpn.1', icon: '🇯🇵' },
    { name: 'Champions League', id: 'uefa.champions', icon: '⭐' }
  ];

  const leaders = compDetails?.leaders || {};
  const fixtures: any[] = Array.isArray(compDetails?.fixtures) ? compDetails.fixtures : [];

  return (
    <div className="space-y-4">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white/80 dark:bg-slate-900 p-4 rounded-xl border border-blue-500/10 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-mono font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              2026/27 LIVE STANDINGS & 365SCORES STATS (TH · Asia/Bangkok)
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-0.5">
            {leagueName || 'Premier League'} ตารางคะแนน & สถิติผู้นำลีก
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            คลิกชื่อสโมสรเพื่อดูข้อมูลทีม รายชื่อนักเตะ (Squad) และตลาดย้ายทีม (Transfers)
          </p>
        </div>

        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition-all shadow-xs disabled:opacity-50 whitespace-nowrap shrink-0"
            title="อัปเดตตารางคะแนนสด"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>{loading ? 'กำลังอัปเดต...' : 'รีเฟรชเรียลไทม์'}</span>
          </button>
        )}
      </div>

      {/* League Selection Pills */}
      {onSelectLeague && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {topStandingsLeagues.map((l) => {
            const isActive = currentLeagueId === l.id || (!currentLeagueId && l.id === 'eng.1');
            return (
              <button
                key={l.id}
                onClick={() => onSelectLeague(l)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black shrink-0 whitespace-nowrap transition-all border ${
                  isActive
                    ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                    : 'bg-white/80 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-400'
                }`}
              >
                <span>{l.icon}</span>
                <span>{l.name}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Page Sub-Tabs: Standings / Competition Leaders / Fixtures */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
        {[
          { id: 'table', label: 'ตารางคะแนน (Standings)' },
          { id: 'leaders', label: 'ดาวซัลโว / แอสซิสต์ / ใบเหลือง-แดง' },
          { id: 'fixtures', label: `โปรแกรมแข่งของลีก (${fixtures.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStandingsTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 border ${
              standingsTab === tab.id
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-blue-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {standingsTab === 'table' && (
        <div className="bg-white/80 dark:bg-slate-900 backdrop-blur-lg border border-blue-500/10 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-slate-800 dark:text-slate-200 min-w-[740px] text-xs">
              <thead>
                <tr className="bg-blue-600 text-white text-[11px] font-black uppercase tracking-wider">
                  <th className="p-3 text-center w-12">#</th>
                  <th className="p-3 text-left">สโมสร (คลิกดูรายชื่อนักเตะ & ย้ายทีม)</th>
                  <th className="p-3 text-center w-11" title="Played">แข่ง</th>
                  <th className="p-3 text-center w-11" title="Won">ชนะ</th>
                  <th className="p-3 text-center w-11" title="Drawn">เสมอ</th>
                  <th className="p-3 text-center w-11" title="Lost">แพ้</th>
                  <th className="p-3 text-center w-11" title="Goals For">ได้</th>
                  <th className="p-3 text-center w-11" title="Goals Against">เสีย</th>
                  <th className="p-3 text-center w-12" title="Goal Difference">+/-</th>
                  <th className="p-3 text-center w-28" title="Recent 5 Form">ฟอร์ม 5 นัด</th>
                  <th className="p-3 text-center w-16 font-black bg-blue-700">แต้ม</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {standings.map((team: any, index: number) => {
                  const rank = team.rank || team.position || index + 1;
                  const isUCL = rank <= 4;
                  const isRelegation = rank >= standings.length - 2;
                  const teamLabel = team.team || team.team_name;
                  const formArr: string[] = Array.isArray(team.form) ? team.form : [];

                  return (
                    <tr 
                      key={team.team?.id || teamLabel || team.rank || index}
                      onClick={() => {
                        if (onOpenClubProfile && teamLabel) onOpenClubProfile(teamLabel);
                        else if (onSelectTeam && teamLabel) onSelectTeam(teamLabel);
                      }}
                      title={`คลิกดูข้อมูลสโมสร รายชื่อนักเตะ และการย้ายทีมของ ${teamLabel}`}
                      className={`hover:bg-blue-50/50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer ${
                        isUCL ? 'bg-blue-50/15' : isRelegation ? 'bg-red-50/15' : ''
                      }`}
                    >
                      <td className="p-3 text-center font-mono tabular-nums font-bold">
                        <span className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs font-black ${
                          rank === 1 
                            ? 'bg-amber-400 text-slate-950 shadow-xs' 
                            : isUCL 
                            ? 'bg-blue-600/10 text-blue-600 dark:text-sky-400' 
                            : isRelegation 
                            ? 'bg-red-500/10 text-red-500' 
                            : 'text-slate-500'
                        }`}>
                          {rank}
                        </span>
                      </td>
                      <td className="p-3 font-bold">
                        <div className="flex items-center gap-2.5">
                          <TeamLogo name={teamLabel} fallbackUrl={team.logo} className="w-5 h-5 object-contain shrink-0" />
                          <span className="text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-sky-400 transition-colors">{teamLabel}</span>
                        </div>
                      </td>
                      <td className="p-3 text-center font-mono tabular-nums text-slate-500 font-semibold">{team.played}</td>
                      <td className="p-3 text-center font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-bold">{team.wins}</td>
                      <td className="p-3 text-center font-mono tabular-nums text-slate-500 font-semibold">{team.draws}</td>
                      <td className="p-3 text-center font-mono tabular-nums text-rose-500 font-semibold">{team.losses}</td>
                      <td className="p-3 text-center font-mono tabular-nums text-slate-500">{team.goalsFor}</td>
                      <td className="p-3 text-center font-mono tabular-nums text-slate-500">{team.goalsAgainst}</td>
                      <td className="p-3 text-center font-mono tabular-nums font-bold">
                        <span className={parseInt(String(team.goalDifference), 10) > 0 ? 'text-emerald-600 dark:text-emerald-400' : parseInt(String(team.goalDifference), 10) < 0 ? 'text-rose-500' : 'text-slate-400'}>
                          {team.goalDifference}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-1">
                          {formArr.length > 0 ? (
                            formArr.slice(0, 5).map((res, fIdx) => (
                              <span
                                key={fIdx}
                                className={`font-mono w-4 h-4 rounded text-[9px] font-black inline-flex items-center justify-center text-white ${
                                  res === 'W'
                                    ? 'bg-emerald-500'
                                    : res === 'D'
                                    ? 'bg-amber-500'
                                    : 'bg-rose-500'
                                }`}
                              >
                                {res}
                              </span>
                            ))
                          ) : (
                            <span className="font-mono text-[10px] text-slate-400">-</span>
                          )}
                        </div>
                      </td>
                      <td className="p-3 text-center font-mono tabular-nums font-black text-blue-600 dark:text-sky-400 text-sm bg-slate-50 dark:bg-slate-800/40">
                        {team.points}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {standingsTab === 'leaders' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {loadingDetails ? (
            <div className="col-span-3 py-8 text-center text-xs text-slate-500">กำลังโหลดสถิติผู้นำลีก...</div>
          ) : (
            <>
              {/* Top Scorers */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Trophy size={15} className="text-amber-500" />
                  <span>ดาวซัลโว (Top Scorers)</span>
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(leaders.topScorers || []).map((pl: any) => (
                    <div
                      key={pl.playerId || pl.name}
                      onClick={() => onOpenClubProfile && onOpenClubProfile(pl.team)}
                      className="py-2 flex items-center justify-between gap-2 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded px-1"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-white truncate">{pl.rank}. {pl.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{pl.team}</div>
                      </div>
                      <span className="font-mono tabular-nums font-black text-emerald-600 dark:text-emerald-400 shrink-0">
                        {pl.goals} ประตู
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Assists */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Activity size={15} className="text-blue-500" />
                  <span>แอสซิสต์สูงสุด (Assists)</span>
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(leaders.topAssists || []).map((pl: any) => (
                    <div
                      key={pl.playerId || pl.name}
                      onClick={() => onOpenClubProfile && onOpenClubProfile(pl.team)}
                      className="py-2 flex items-center justify-between gap-2 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded px-1"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-white truncate">{pl.rank}. {pl.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{pl.team}</div>
                      </div>
                      <span className="font-mono tabular-nums font-black text-blue-600 dark:text-sky-400 shrink-0">
                        {pl.assists} แอสซิสต์
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cards */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <AlertCircle size={15} className="text-amber-500" />
                  <span>ใบเหลือง / ใบแดง</span>
                </h3>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(leaders.cards || []).map((pl: any) => (
                    <div
                      key={pl.playerId || pl.name}
                      onClick={() => onOpenClubProfile && onOpenClubProfile(pl.team)}
                      className="py-2 flex items-center justify-between gap-2 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded px-1"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-white truncate">{pl.rank}. {pl.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{pl.team}</div>
                      </div>
                      <span className="font-mono tabular-nums font-bold shrink-0">
                        <span className="text-amber-500">{pl.yellow}🟨</span>{' '}
                        <span className="text-rose-500">{pl.red}🟥</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {standingsTab === 'fixtures' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
          {fixtures.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              ไม่มีโปรแกรมลีกนี้เพิ่มเติมในรายการวันนี้ (สามารถดูทุกลีกในหน้าโปรแกรมหลักได้)
            </div>
          ) : (
            fixtures.map((fx: any) => (
              <div
                key={fx.id}
                onClick={() => onSelectTeam && onSelectTeam(fx.home)}
                className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-blue-50/40 dark:hover:bg-slate-800/40 cursor-pointer text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono tabular-nums font-bold text-slate-500 shrink-0 w-16">{fx.time || 'UPCOMING'}</span>
                  <span className="font-bold text-slate-900 dark:text-white truncate">{fx.home} vs {fx.away}</span>
                </div>
                <span className="font-mono tabular-nums font-black text-blue-600 dark:text-sky-400 shrink-0">
                  {fx.score || `HDP ${fx.hdp || '0.5'}`}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

const MatchDetailView = ({ match, onBack, onAddToCalendar, onAddToTasks, onExportToDocs }: { match: any, onBack: () => void, onAddToCalendar?: (match: any) => void, onAddToTasks?: (match: any) => void, onExportToDocs?: (match: any) => void }) => {
  const [lineupsData, setLineupsData] = useState<any>(null);

  useEffect(() => {
    if (!match?.id) return;
    let active = true;
    fetch(`/api/365/match/${encodeURIComponent(String(match.id))}?home=${encodeURIComponent(match.home || '')}&away=${encodeURIComponent(match.away || '')}`)
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.lineups) setLineupsData(data.lineups);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [match?.id, match?.home, match?.away]);

  return (
  <div className="space-y-6 text-slate-800 p-4">
    <div className="flex items-center justify-between">
      <button onClick={onBack} className="text-blue-500 flex items-center gap-1 font-bold">
        <ChevronLeft size={20} /> Back
      </button>
      <div className="flex items-center gap-2">
        <button 
          onClick={() => {
            if (navigator.share) {
              navigator.share({
                title: `${match.home} vs ${match.away}`,
                text: `Check out the match: ${match.home} vs ${match.away} at ${match.time} (${match.leagueName})`,
                url: window.location.href,
              }).catch(console.error);
            } else {
              toast.error('Share not supported on this browser');
            }
          }}
          className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
          title="Share"
        >
          <Share2 size={18} />
        </button>
        {onExportToDocs && (
          <button 
            onClick={() => onExportToDocs(match)}
            className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
            title="Export to Google Docs"
          >
            <FileText size={18} />
          </button>
        )}
        {onAddToCalendar && (
          <button 
            onClick={() => onAddToCalendar(match)}
            className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all shadow-sm"
            title="Add to Google Calendar"
          >
            <CalendarDays size={18} />
          </button>
        )}
        {onAddToTasks && (
          <button 
            onClick={() => onAddToTasks(match)}
            className="p-2 bg-sky-50 text-sky-600 rounded-lg hover:bg-sky-600 hover:text-white transition-all shadow-sm"
            title="Add to Google Tasks"
          >
            <ClipboardList size={18} />
          </button>
        )}
      </div>
    </div>
    
    <div className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md p-6 rounded-xl border border-blue-500/20">
      <div className="flex justify-between items-center mb-6">
        <div className="flex flex-col items-center gap-2">
          <TeamLogo name={match.home} className="w-16 h-16" />
          <span className="font-bold text-lg">{match.home}</span>
        </div>
        <div className="text-4xl font-mono tabular-nums font-bold">{match.score}</div>
        <div className="flex flex-col items-center gap-2">
          <TeamLogo name={match.away} className="w-16 h-16" />
          <span className="font-bold text-lg">{match.away}</span>
        </div>
      </div>
      <div className="text-center text-slate-400">
        <p>{match.status} | {match.venue?.name || 'Asia/Bangkok'}</p>
      </div>
    </div>

    {match.statistics && (
      <div className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md p-6 rounded-xl border border-blue-500/20">
        <h3 className="text-xl font-bold mb-4">Match Statistics</h3>
        <div className="space-y-4">
          {Object.keys(match.statistics.home || {}).map((stat) => (
            <div key={stat} className="grid grid-cols-3 gap-4 items-center">
              <div className="text-right font-mono tabular-nums">{match.statistics.home[stat]}</div>
              <div className="text-center text-sm text-slate-400 capitalize">{stat.replace(/([A-Z])/g, ' $1')}</div>
              <div className="text-left font-mono tabular-nums">{match.statistics.away[stat]}</div>
            </div>
          ))}
        </div>
      </div>
    )}

    {/* 365Scores Match Lineups (รายชื่อผู้เล่นตัวจริง) */}
    {lineupsData && (
      <div className="bg-white/80 dark:bg-slate-900 shadow-sm p-6 rounded-xl border border-blue-500/20 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Users size={18} className="text-blue-600" />
            <span>รายชื่อผู้เล่นตัวจริง (Starting XI Lineups)</span>
          </h3>
          <span className="text-xs font-mono text-slate-500">
            {lineupsData.homeFormation} vs {lineupsData.awayFormation}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="text-xs font-black text-blue-600 dark:text-sky-400">{match.home} ({lineupsData.homeFormation})</div>
            <div className="divide-y divide-slate-200/70 dark:divide-slate-700 text-xs">
              {(lineupsData.homeStarters || []).map((pl: any) => (
                <div key={`h-${pl.number}-${pl.name}`} className="py-1.5 flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    <span className="font-mono text-slate-400 mr-2">#{pl.number}</span>{pl.name}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-slate-500">{pl.pos}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
            <div className="text-xs font-black text-rose-600 dark:text-rose-400">{match.away} ({lineupsData.awayFormation})</div>
            <div className="divide-y divide-slate-200/70 dark:divide-slate-700 text-xs">
              {(lineupsData.awayStarters || []).map((pl: any) => (
                <div key={`a-${pl.number}-${pl.name}`} className="py-1.5 flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    <span className="font-mono text-slate-400 mr-2">#{pl.number}</span>{pl.name}
                  </span>
                  <span className="font-mono text-[10px] font-bold text-slate-500">{pl.pos}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )}

    {/* Bet Builder Section */}
    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-xl border border-blue-500/20 text-white shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold flex items-center gap-2"><Trophy size={20} className="text-yellow-400" /> Bet Builder</h3>
        <span className="bg-white/20 px-2 py-1 rounded text-xs font-bold uppercase tracking-widest">High Odds</span>
      </div>
      <p className="text-blue-100 text-sm mb-4">Combine multiple outcomes for {match.home} vs {match.away} to get higher odds.</p>
      <div className="space-y-3">
        <div className="flex items-center justify-between bg-black/20 p-3 rounded-lg border border-white/10 hover:bg-black/30 transition-colors cursor-pointer">
          <div className="flex items-center gap-3">
            <input type="checkbox" className="w-4 h-4 rounded border-white/20 bg-white/10 text-blue-500 focus:ring-0" />
            <span className="font-medium">{match.home} to Win</span>
          </div>
          <span className="font-bold text-yellow-400">@1.85</span>
        </div>
        <div className="flex items-center justify-between bg-black/20 p-3 rounded-lg border border-white/10 hover:bg-black/30 transition-colors cursor-pointer">
          <div className="flex items-center gap-3">
            <input type="checkbox" className="w-4 h-4 rounded border-white/20 bg-white/10 text-blue-500 focus:ring-0" />
            <span className="font-medium">Over 2.5 Goals</span>
          </div>
          <span className="font-bold text-yellow-400">@1.90</span>
        </div>
        <div className="flex items-center justify-between bg-black/20 p-3 rounded-lg border border-white/10 hover:bg-black/30 transition-colors cursor-pointer">
          <div className="flex items-center gap-3">
            <input type="checkbox" className="w-4 h-4 rounded border-white/20 bg-white/10 text-blue-500 focus:ring-0" />
            <span className="font-medium">Both Teams to Score</span>
          </div>
          <span className="font-bold text-yellow-400">@1.75</span>
        </div>
      </div>
      <div className="mt-6 pt-4 border-t border-white/20 flex items-center justify-between">
        <div>
          <div className="text-xs text-blue-200">Combined Odds</div>
          <div className="text-2xl font-bold text-yellow-400">@6.15</div>
        </div>
        <button className="px-6 py-2 bg-yellow-400 text-slate-900 font-bold rounded-lg hover:bg-yellow-300 transition-colors shadow-lg shadow-yellow-400/20">
          Add to Slip
        </button>
      </div>
    </div>

    <div className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md p-6 rounded-xl border border-blue-500/20">
      <h3 className="text-xl font-bold mb-4">Head-to-Head</h3>
      <p className="text-slate-400 italic">Head-to-head data is currently unavailable.</p>
    </div>
  </div>
  );
};

const QuickViewModal = ({ item, onClose }: { item: BetHistoryItem, onClose: () => void }) => {
  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
      {item.status === 'win' && <WinParticles />}
      <div className="bg-white/90 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 rounded-2xl p-6 max-w-lg w-full space-y-4 relative z-10" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center border-b pb-3">
          <div>
            <h3 className="text-xl font-bold text-slate-800">บิลเดิมพัน #{item.id}</h3>
            <span className="text-xs text-slate-500">{item.date}</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800"><X size={24} /></button>
        </div>
        <div className="space-y-3">
          {item.bets.map((bet, idx) => (
            <div key={idx} className="bg-blue-50/50 p-3 rounded border border-blue-100">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-slate-700">{bet.match.home} vs {bet.match.away}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600">ทาย: <span className="font-bold">{bet.type === 'home' ? bet.match.home : bet.type === 'away' ? bet.match.away : 'เสมอ'}</span></span>
                <span className="font-bold text-slate-800">@{bet.odds.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="border-t pt-3 flex justify-between items-center">
          <div>
            <div className="text-xs text-slate-500">ยอดเดิมพัน</div>
            <div className="font-bold text-slate-800">{item.stake} ฿</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">ชนะจะได้</div>
            <div className="font-bold text-green-600 text-xl">{item.potentialWin} ฿</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TeamDetailModal = ({ teamName, onClose }: { teamName: string, onClose: () => void }) => {
  const [teamInfo, setTeamInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeamInfo = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search-team?q=${encodeURIComponent(teamName)}`);
        if (!res.ok) throw new Error('Failed to fetch');
        const team = await res.json();
        if (team && team.id) {
          // Assuming there's an API to get team details
          // For now, I'll simulate it or use searchTeam result if it has enough info
          setTeamInfo(team);
        }
      } catch (error) {
        // Silently handle team info fetch errors to avoid console spam
      } finally {
        setLoading(false);
      }
    };
    fetchTeamInfo();
  }, [teamName]);

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/20 rounded-2xl p-6 max-w-lg w-full space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
             <TeamLogo name={teamName} className="w-10 h-10" />
             <h3 className="text-xl font-bold text-slate-800">{teamName}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800"><X size={24} /></button>
        </div>
        {loading ? (
          <div className="text-slate-400 text-center py-8">Loading team info...</div>
        ) : teamInfo ? (
          <div className="space-y-4 text-slate-400">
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
      <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/20 rounded-2xl p-6 max-w-lg w-full space-y-4">
        <h3 className="text-xl font-bold text-slate-800">{promo ? 'แก้ไขโปรโมชั่น' : 'เพิ่มโปรโมชั่น'}</h3>
        <input type="text" placeholder="ชื่อโปรโมชั่น" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-2 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded text-slate-800" />
        <textarea placeholder="รายละเอียด" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-2 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded text-slate-800" />
        <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full p-2 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded text-slate-800">
          <option value="New User Bonus">New User Bonus</option>
          <option value="Deposit Bonus">Deposit Bonus</option>
          <option value="Turnover Bonus">Turnover Bonus</option>
        </select>
        <input type="number" placeholder="โบนัส (%)" value={formData.bonus_percent} onChange={e => setFormData({...formData, bonus_percent: Number(e.target.value)})} className="w-full p-2 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded text-slate-800" />
        <input type="number" placeholder="โบนัสสูงสุด" value={formData.max_bonus} onChange={e => setFormData({...formData, max_bonus: Number(e.target.value)})} className="w-full p-2 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded text-slate-800" />
        <input type="number" placeholder="เทิร์นโอเวอร์" value={formData.turnover_req} onChange={e => setFormData({...formData, turnover_req: Number(e.target.value)})} className="w-full p-2 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded text-slate-800" />
        <div className="flex gap-4">
          <button onClick={onClose} className="flex-1 py-2 bg-slate-100 text-slate-800 rounded">ยกเลิก</button>
          <button onClick={() => onSave(formData)} className="flex-1 py-2 bg-blue-500 text-slate-800 rounded">บันทึก</button>
        </div>
      </div>
    </div>
  );
};

const RedMarker = () => (
  <motion.div 
    className="absolute inset-0 border-2 border-blue-400 rounded-md pointer-events-none z-10" 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 1.05 }}
    transition={{ duration: 0.2 }}
  />
);



function OddsDisplay({ value }: { value: number }) {
  const prevValue = useRef(value);
  const [flashType, setFlashType] = useState<'up' | 'down' | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (value > prevValue.current) {
      setFlashType('up');
    } else if (value < prevValue.current) {
      setFlashType('down');
    }
    
    if (value !== prevValue.current) {
      const timer = setTimeout(() => {
        setFlashType(null);
      }, 1800);

      prevValue.current = value;
      return () => clearTimeout(timer);
    }
  }, [value]);

  // High contrast for WCAG AA compliance in both Light and Dark mode
  const baseColor = value < 0 ? 'text-blue-600 dark:text-sky-300 font-black' : 'text-slate-900 dark:text-slate-100 font-bold';

  // Calculate potential payout for 100 THB stake using Euro equivalent conversion or standard formula
  const defaultStake = 100;
  const euroOdds = calculateEuroOdds(value);
  const calculatedReturn = (defaultStake * euroOdds).toFixed(2);
  const netProfit = (defaultStake * (euroOdds - 1)).toFixed(2);

  return (
    <div 
      className="relative inline-flex items-center"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <span
        className={`font-mono tabular-nums tracking-tight font-black text-sm sm:text-base px-2 py-0.5 rounded-md inline-flex items-center transition-all duration-500 transform-gpu ${
          flashType === 'up'
            ? 'bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/70 shadow-[0_0_12px_rgba(16,185,129,0.45)] scale-105'
            : flashType === 'down'
            ? 'bg-rose-500/25 text-rose-700 dark:text-rose-300 ring-2 ring-rose-500/70 shadow-[0_0_12px_rgba(244,63,94,0.45)] scale-95'
            : baseColor
        }`}
      >
        {flashType === 'up' && (
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-black mr-0.5 animate-bounce">▲</span>
        )}
        {flashType === 'down' && (
          <span className="text-[10px] text-rose-600 dark:text-rose-400 font-black mr-0.5 animate-bounce">▼</span>
        )}
        {value.toFixed(2)}
      </span>

      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 pointer-events-none whitespace-nowrap bg-slate-900/95 text-white backdrop-blur-md px-3 py-2 rounded-xl shadow-xl border border-blue-500/30 text-center"
          >
            <div className="text-[9px] font-bold uppercase tracking-wider text-slate-300 mb-0.5">
              เดิมพัน 100฿ (100 THB Stake)
            </div>
            <div className="text-xs font-black text-emerald-400">
              จ่ายรวม: {calculatedReturn}฿
            </div>
            <div className="text-[10px] text-slate-400 font-medium">
              กำไร: +{netProfit}฿ (@{euroOdds.toFixed(2)})
            </div>
            {/* Tooltip arrow */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900/95"></div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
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
            className="absolute bottom-full mb-2 z-[100] px-3 py-2 bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/20 rounded-lg shadow-2xl pointer-events-none whitespace-nowrap text-center"
          >
            <div className="text-[10px] font-bold text-yellow-500 uppercase tracking-wider mb-0.5">{text}</div>
            {subtext && <div className="text-xs text-slate-800 font-bold">{subtext}</div>}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-[6px] border-transparent border-t-slate-900"></div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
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

function H2HComparisonChart({ stats, homeTeam, awayTeam }: { stats: any, homeTeam: string, awayTeam: string }) {
  const data = [
    { name: 'ครองบอล (%)', home: stats.possession[0], away: stats.possession[1] },
    { name: 'โอกาสยิง', home: stats.shots[0], away: stats.shots[1] },
    { name: 'เตะมุม', home: stats.corners[0], away: stats.corners[1] },
  ];

  return (
    <div className="h-[250px] w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
          <XAxis type="number" hide />
          <YAxis 
            dataKey="name" 
            type="category" 
            axisLine={false} 
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }}
            width={80}
          />
          <RechartsTooltip 
            cursor={{ fill: '#f1f5f9' }}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '10px' }} />
          <Bar dataKey="home" name={homeTeam} fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
          <Bar dataKey="away" name={awayTeam} fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function HighlightsList({ match }: { match: Match }) {
  const [highlights, setHighlights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHighlights = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/match-media?eventId=${match.liveId || '12345'}`);
        if (res.ok) {
          const data = await res.json();
          setHighlights(data?.media || []);
        } else {
          setHighlights([
            { title: "ลูกยิงสุดสวย 1-0", time: "15", videoUrl: "#" },
            { title: "จังหวะเซฟพรีเมียร์", time: "42", videoUrl: "#" },
            { title: "ไฮไลท์ครึ่งแรก", time: "HT", videoUrl: "#" },
          ]);
        }
      } catch (err) {
        console.error("Error fetching highlights:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHighlights();
  }, [match.liveId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-20">
        <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-2">
      {highlights.length === 0 ? (
        <div className="text-center py-4 text-slate-400 text-xs">ไม่มีวิดีโอไฮไลท์ในขณะนี้</div>
      ) : (
        highlights.map((h, i) => (
          <div key={i} className="flex items-center gap-3 p-2 bg-blue-50/50 rounded-lg border border-blue-100 hover:bg-blue-100/50 transition-colors cursor-pointer group">
            <div className="w-12 h-12 bg-slate-200 rounded flex items-center justify-center relative overflow-hidden shrink-0">
              <Play size={16} className="text-blue-500 z-10 group-hover:scale-125 transition-transform" />
              <div className="absolute inset-0 bg-blue-500/5"></div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-slate-800 truncate">{h.title}</div>
              <div className="text-[10px] text-slate-400">คลิกเพื่อรับชม • นาทีที่ {h.time}</div>
            </div>
            <ExternalLink size={14} className="text-slate-300 group-hover:text-blue-500 transition-colors" />
          </div>
        ))
      )}
    </div>
  );
}

function TickingMatchMinute({ minute, time, isLive }: { minute?: string | number, time: string, isLive?: boolean }) {
  if (!isLive || !minute || minute === 'LIVE') return null;
  
  const showMinuteMark = typeof minute === 'number' || /^\d+\+?$/.test(minute.toString());

  return (
    <span className="text-blue-500 font-black text-base animate-pulse ml-1">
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

const getWeekOfMonth = (date: Date) => {
  if (isNaN(date.getTime())) return 0;
  const day = date.getDate();
  return Math.ceil(day / 7);
};

const formatDateTH = (dateStr?: string) => {
  if (!dateStr) return '';
  // Handle YYYY-MM-DD
  if (dateStr.includes('-')) {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const [y, m, d] = parts;
      return `${d}/${m}/${y}`;
    }
  }
  // Handle YYYYMMDD
  if (dateStr.length === 8 && !isNaN(Number(dateStr))) {
    const y = dateStr.substring(0, 4);
    const m = dateStr.substring(4, 6);
    const d = dateStr.substring(6, 8);
    return `${d}/${m}/${y}`;
  }
  return dateStr;
};

const parseMatchDate = (dateStr?: string) => {
  if (!dateStr) return new Date(NaN);
  if (dateStr.includes('-')) return new Date(dateStr);
  if (dateStr.length === 8) {
    const y = dateStr.substring(0, 4);
    const m = dateStr.substring(4, 6);
    const d = dateStr.substring(6, 8);
    return new Date(`${y}-${m}-${d}`);
  }
  return new Date(dateStr);
};

export const calculateEuroOdds = (malayOdds: number) => {
  if (malayOdds === 0) return 1;
  return malayOdds > 0 ? 1 + malayOdds : 1 + (1 / Math.abs(malayOdds));
};

export default function App() {
  const [leagues, setLeagues] = useState<any[]>([]);
  const [recentEvents, setRecentEvents] = useState<Record<string, { type: 'goal', timestamp: number }>>({});
  const [standings, setStandings] = useState<any[]>(PREMIER_LEAGUE_STANDINGS);
  const [activeSport, setActiveSport] = useState('football');

  const [selectedMatch, setSelectedMatch] = useState<any | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [h2hMatch, setH2hMatch] = useState<{home: string, away: string} | null>(null);
  const [expandedStatsMatchId, setExpandedStatsMatchId] = useState<string | null>(null);
  const [statsModalMatch, setStatsModalMatch] = useState<any | null>(null);
  const [selectedLeagueForStandings, setSelectedLeagueForStandings] = useState<any | null>(() => {
    if (typeof window !== 'undefined' && window.location.pathname.includes('/standings/thai-league')) {
      return { name: 'Thai League', id: 'tha.1' };
    }
    return { name: 'English Premier League', id: 'eng.1' };
  });
  const [casinoInitialProvider, setCasinoInitialProvider] = useState<string | 'all'>('all');
  const [selectedCatalogSportId, setSelectedCatalogSportId] = useState<number>(1);
  const [selectedClubModalTeam, setSelectedClubModalTeam] = useState<string | null>(null);
  const [liveGoalAlerts, setLiveGoalAlerts] = useState<string[]>([]);
  const pushMarqueeAlert = (msg: string) => {
    setLiveGoalAlerts(prev => [msg, ...prev.filter(x => x !== msg)].slice(0, 6));
  };
  const [wsConnected, setWsConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState(1);
  const [lastChatEvent, setLastChatEvent] = useState<{ type: string; data: any; seq: number } | null>(null);
  const chatSeqRef = useRef(0);
  const [activeView, setActiveView] = useState<'main' | 'ufabet' | 'leagues' | 'standings' | 'matchDetail' | 'casino' | 'games' | 'analysis' | 'providers' | 'community'>(() => {
    if (typeof window === 'undefined') return 'main';
    const path = window.location.pathname.toLowerCase();
    if (path.startsWith('/ufabet')) return 'ufabet';
    if (path.startsWith('/standings')) return 'standings';
    if (path.startsWith('/analysis')) return 'analysis';
    if (path.startsWith('/providers')) return 'providers';
    if (path.startsWith('/community')) return 'community';
    return 'main';
  });
  const [selectedProviderBoard, setSelectedProviderBoard] = useState<ProviderBoardId>('ufabet');

  // Dynamically computed & sorted top leagues
  const topLeaguesList = useMemo(() => {
    const priorityLeagues = [
      { name: 'Premier League', id: 'eng.1', logo: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
      { name: 'La Liga', id: 'esp.1', logo: '🇪🇸' },
      { name: 'UEFA Champions League', id: 'uefa.champions', logo: '⭐' },
      { name: 'Serie A', id: 'ita.1', logo: '🇮🇹' },
      { name: 'Bundesliga', id: 'ger.1', logo: '🇩🇪' },
      { name: 'Ligue 1', id: 'fra.1', logo: '🇫🇷' },
      { name: 'Thai League 1', id: 'tha.1', logo: '🇹🇭' }
    ];

    return priorityLeagues.map(p => {
      const matchCount = leagues
        .filter(l => l.name.toLowerCase().includes(p.name.toLowerCase()) || (l.id && l.id.includes(p.id)))
        .reduce((sum, l) => sum + (l.matches?.length || 0), 0);
      return {
        ...p,
        count: matchCount || (p.id === 'eng.1' ? 10 : p.id === 'esp.1' ? 8 : 6)
      };
    });
  }, [leagues]);
  const [bets, setBets] = useState<SelectedBet[]>([]);
  const betsRef = useRef<SelectedBet[]>([]);
  useEffect(() => {
    betsRef.current = bets;
  }, [bets]);
  const [slipAnimation, setSlipAnimation] = useState(false);

  useEffect(() => {
    if (bets.length > 0) {
      setSlipAnimation(true);
      const t = setTimeout(() => setSlipAnimation(false), 300);
      return () => clearTimeout(t);
    }
  }, [bets.length]);
  const [betHistory, setBetHistory] = useState<any[]>([]);
  const [isSlipOpen, setIsSlipOpen] = useState(false);
  const [isDesktopSlipOpen, setIsDesktopSlipOpen] = useState(true);
  const [stake, setStake] = useState<string>("100");
  const [betMode, setBetMode] = useState<BetMode>('single');
  const [singleStakes, setSingleStakes] = useState<Record<string, string>>({});
  const [slipGoalAlertsEnabled, setSlipGoalAlertsEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('slip_goal_alerts_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [globalGoalAlertsEnabled, setGlobalGoalAlertsEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('global_goal_alerts_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [slipAlertMatchIds, setSlipAlertMatchIds] = useState<Set<string>>(new Set());
  const slipGoalAlertsEnabledRef = useRef<boolean>(slipGoalAlertsEnabled);
  const globalGoalAlertsEnabledRef = useRef<boolean>(globalGoalAlertsEnabled);
  const slipAlertMatchIdsRef = useRef<Set<string>>(slipAlertMatchIds);
  useEffect(() => {
    slipGoalAlertsEnabledRef.current = slipGoalAlertsEnabled;
    try {
      localStorage.setItem('slip_goal_alerts_v1', String(slipGoalAlertsEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [slipGoalAlertsEnabled]);
  useEffect(() => {
    globalGoalAlertsEnabledRef.current = globalGoalAlertsEnabled;
    try {
      localStorage.setItem('global_goal_alerts_v1', String(globalGoalAlertsEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [globalGoalAlertsEnabled]);
  useEffect(() => {
    slipAlertMatchIdsRef.current = slipAlertMatchIds;
  }, [slipAlertMatchIds]);

  const handleToggleGlobalGoalAlerts = async () => {
    if (globalGoalAlertsEnabled) {
      setGlobalGoalAlertsEnabled(false);
      toast.info(lang === 'th' ? 'ปิดแจ้งเตือนประตูทุกคู่สดแล้ว' : 'Global Goal Alerts turned off', {
        id: 'global-goal-alert-status',
      });
      return;
    }
    if (typeof window !== 'undefined' && 'Notification' in window) {
      let perm = Notification.permission;
      if (perm === 'default') {
        perm = await Notification.requestPermission();
      }
      if (perm === 'denied') {
        toast.info(
          lang === 'th'
            ? 'เบราว์เซอร์ปิดกั้นสิทธิ์แจ้งเตือน — ระบบจะแสดงผ่านแถบข่าวสดด้านบนแทน'
            : 'Browser notifications blocked; alerts will show in the live bar.',
          { id: 'global-goal-alert-status' }
        );
      } else if (perm === 'granted') {
        try {
          new Notification(lang === 'th' ? 'เปิดแจ้งเตือนประตูทุกคู่สดแล้ว!' : 'Global Goal Alerts Enabled!', {
            body: lang === 'th'
              ? 'ระบบจะแจ้งเตือนทันทีเมื่อมีการทำประตูในทุกคู่ที่กำลังแข่งขันสด'
              : 'You will receive real-time Web Notifications for goals in any active match.',
            tag: 'global-goal-alerts-enabled',
          });
        } catch {
          // Ignore notification constructor errors
        }
        toast.success(lang === 'th' ? 'เปิดแจ้งเตือนประตูทุกคู่สดแล้ว' : 'Global Goal Alerts enabled', {
          id: 'global-goal-alert-status',
        });
      }
    }
    setGlobalGoalAlertsEnabled(true);
  };

  const handleToggleSlipGoalAlerts = async () => {
    if (slipGoalAlertsEnabled) {
      setSlipGoalAlertsEnabled(false);
      return;
    }
    if (typeof window !== 'undefined' && 'Notification' in window) {
      let perm = Notification.permission;
      if (perm === 'default') {
        perm = await Notification.requestPermission();
      }
      if (perm === 'denied') {
        toast.info(lang === 'th' ? 'เบราว์เซอร์ปิดกั้นสิทธิ์แจ้งเตือน — จะแสดงผ่านแถบข่าวสดด้านบนแทน' : 'Browser notifications blocked; alerts will show in the live bar.');
      } else if (perm === 'granted') {
        new Notification(lang === 'th' ? 'เปิดแจ้งเตือนประตูสดสำหรับบิลนี้แล้ว!' : 'BetSlip Goal Alerts Enabled!', {
          body: lang === 'th' ? 'ระบบจะแจ้งเตือนทันทีเมื่อคู่ที่คุณเลือกในบิลมีการทำประตู' : 'You will receive live goal alerts for matches in your betslip.',
          tag: 'slip-alerts-enabled',
        });
      }
    }
    setSlipAlertMatchIds((prev) => {
      const next = new Set(prev);
      betsRef.current.forEach((b) => next.add(b.matchId));
      return next;
    });
    setSlipGoalAlertsEnabled(true);
  };

  const handleToggleSlipMatchAlert = async (matchId: string) => {
    if (!slipGoalAlertsEnabled && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
    setSlipAlertMatchIds((prev) => {
      const next = new Set(prev);
      if (next.has(matchId)) {
        next.delete(matchId);
      } else {
        next.add(matchId);
        if (!slipGoalAlertsEnabled) setSlipGoalAlertsEnabled(true);
      }
      return next;
    });
  };

  const [notifiedMatches, setNotifiedMatches] = useState<Set<string>>(new Set());
  const [hasNewFinishedBets, setHasNewFinishedBets] = useState(false);
  const [activeTab, setActiveTab] = useState<'current' | 'history'>('current');
  const [tickerText, setTickerText] = useState("");
  const [matchFilter, setMatchFilter] = useState<'live' | 'today' | 'upcoming' | 'upcoming_h2h' | 'results' | 'favorites' | 'followed'>('today');
  const [leagueFilter, setLeagueFilter] = useState<string>("ทั้งหมด");
  const [dateFilter, setDateFilter] = useState<string>('today');
  const [isLeaguePopupOpen, setIsLeaguePopupOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  
  useEffect(() => {
    const saved = (localStorage.getItem('app_theme') as 'light' | 'dark') || 'dark';
    setTheme(saved);
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const handleToggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('app_theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };
  
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [isWorkspaceInitialized, setIsWorkspaceInitialized] = useState(false);

  const initGoogleAuth = (callback?: (token: string) => void) => {
    if (!(window as any).google) {
      toast.error("Google library not loaded. Please wait.");
      return;
    }

    const client = (window as any).google.accounts.oauth2.initTokenClient({
      client_id: '284159224380-q5n3k6p5i7k2m5p3n7l5p4n5l5p4n5l5.apps.googleusercontent.com',
      scope: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/tasks https://www.googleapis.com/auth/documents https://www.googleapis.com/auth/presentations https://www.googleapis.com/auth/contacts.readonly',
      callback: (response: any) => {
        if (response.error) {
          toast.error(`Authentication failed: ${response.error}`);
          return;
        }
        setGoogleToken(response.access_token);
        setIsWorkspaceInitialized(true);
        if (callback) callback(response.access_token);
        toast.success("Google Workspace Connected!");
      },
    });
    client.requestAccessToken();
  };

  const callGoogleApi = async (endpoint: string, method: string = 'GET', body?: any, tokenOverride?: string) => {
    const token = tokenOverride || googleToken;
    if (!token) {
      initGoogleAuth((newToken) => callGoogleApi(endpoint, method, body, newToken));
      return;
    }

    try {
      const response = await fetch(`https://www.googleapis.com/${endpoint}`, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: body ? JSON.stringify(body) : undefined
      });
      
      if (response.status === 401) {
        setGoogleToken(null);
        initGoogleAuth((newToken) => callGoogleApi(endpoint, method, body, newToken));
        return;
      }

      return await response.json();
    } catch (e) {
      console.error("Google API error:", e);
      toast.error("Failed to call Google API");
    }
  };

  const exportHistoryToSheets = async () => {
    toast.loading("กำลังส่งข้อมูลไปยัง Google Sheets...", { id: 'sheets-export' });
    
    // 1. Create a new Spreadsheet
    const sheet = await callGoogleApi('sheets/v4/spreadsheets', 'POST', {
      properties: { title: `Football Betting History - ${new Date().toLocaleDateString()}` }
    });

    if (!sheet || !sheet.spreadsheetId) {
      toast.dismiss('sheets-export');
      return;
    }

    const spreadsheetId = sheet.spreadsheetId;

    // 2. Add header and data
    const values = [
      ['Date', 'Match', 'Selection', 'Stake', 'Odds', 'Potential Win', 'Status'],
      ...betHistory.map(h => [
        h.date,
        h.bets.map((b: any) => `${b.match.home} vs ${b.match.away}`).join(', '),
        h.bets.map((b: any) => `${b.selection} (@${b.odds})`).join(', '),
        h.stake,
        h.totalOdds,
        h.potentialWin,
        h.status || 'pending'
      ])
    ];

    await callGoogleApi(`sheets/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:append?valueInputOption=RAW`, 'POST', {
      values
    });

    toast.success("ส่งข้อมูลไปยัง Google Sheets เรียบร้อยแล้ว!", { 
      id: 'sheets-export',
      description: `สร้างไฟล์ชื่อ: ${sheet.properties.title}` 
    });
    window.open(`https://docs.google.com/spreadsheets/d/${spreadsheetId}`, '_blank');
  };

  const addMatchToCalendar = async (match: Match) => {
    toast.loading("กำลังเพิ่มนัดแข่งลงใน Google Calendar...", { id: 'calendar-add' });
    
    const startTime = new Date();
    const [hours, minutes] = match.time.split(':').map(Number);
    startTime.setHours(hours, minutes, 0, 0);

    const endTime = new Date(startTime);
    endTime.setHours(endTime.getHours() + 2);

    const event = {
      summary: `⚽️ ${match.home} vs ${match.away}`,
      description: `เชียร์บอลคู่เด็ด: ${match.home} vs ${match.away}\nรายการ: ${match.leagueName}\nราคา HDP: ${match.hdp}\nดูผ่าน retroBET App`,
      start: { dateTime: startTime.toISOString() },
      end: { dateTime: endTime.toISOString() },
      reminders: { useDefault: true }
    };

    const res = await callGoogleApi('calendar/v3/calendars/primary/events', 'POST', event);

    if (res && res.id) {
      toast.success("เพิ่มลงในปฏิทินเรียบร้อย!", { id: 'calendar-add' });
    } else {
      toast.dismiss('calendar-add');
    }
  };

  const addMatchToTasks = async (match: Match) => {
    toast.loading("กำลังเพิ่มงานลงใน Google Tasks...", { id: 'tasks-add' });
    
    const task = {
      title: `เชียร์บอล: ${match.home} vs ${match.away}`,
      notes: `รายการ: ${match.leagueName}\nเวลา: ${match.time}\nราคา: ${match.hdp}`,
      due: new Date().toISOString()
    };

    const res = await callGoogleApi('tasks/v1/lists/@default/tasks', 'POST', task);

    if (res && res.id) {
      toast.success("เพิ่มลงใน Google Tasks เรียบร้อย!", { id: 'tasks-add' });
    } else {
      toast.dismiss('tasks-add');
    }
  };

  const sendBetReceiptEmail = async (bet: BetHistoryItem) => {
    toast.loading("กำลังส่งอีเมลใบเสร็จ...", { id: 'email-send' });
    
    const subject = `[retroBET] รายงานผลการเดิมพัน - ${bet.date}`;
    const body = `
      เรียน คุณลูกค้า,
      
      นี่คือสรุปรายงานการเดิมพันของคุณ:
      วันที่: ${bet.date}
      รายการ: ${bet.bets.map(b => `${b.match.home} vs ${b.match.away} (${b.selection})`).join(', ')}
      ยอดเดิมพัน: ${bet.stake} บาท
      อัตราต่อรองรวม: ${bet.totalOdds}
      กำไรที่คาดได้รับ: ${bet.potentialWin} บาท
      สถานะ: ${bet.status || 'รอผล'}
      
      ขอบคุณที่ใช้บริการ retroBET!
    `;

    const encodedEmail = btoa(
      `To: me\r\n` +
      `Subject: ${subject}\r\n\r\n` +
      `${body}`
    ).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    const res = await callGoogleApi('gmail/v1/users/me/messages/send', 'POST', {
      raw: encodedEmail
    });

    if (res && res.id) {
      toast.success("ส่งอีเมลใบเสร็จเรียบร้อยแล้ว!", { id: 'email-send' });
    } else {
      toast.dismiss('email-send');
    }
  };

  const exportMatchToDocs = async (match: Match) => {
    toast.loading("กำลังสร้างเอกสารรายงานใน Google Docs...", { id: 'docs-export' });
    
    // 1. Create a new Document
    const doc = await callGoogleApi('docs/v1/documents', 'POST', {
      title: `Match Report: ${match.home} vs ${match.away}`
    });

    if (!doc || !doc.documentId) {
      toast.dismiss('docs-export');
      return;
    }

    const documentId = doc.documentId;

    // 2. Insert content
    const requests = [
      {
        insertText: {
          location: { index: 1 },
          text: `Match Analysis Report\n\n${match.home} vs ${match.away}\nLeague: ${match.leagueName}\nTime: ${match.time}\n\nPrediction: ${match.prediction || 'N/A'}\nTip: ${match.tip || 'N/A'}\n\nGenerated by retroBET App\n`
        }
      },
      {
        updateTextStyle: {
          range: { startIndex: 1, endIndex: 22 },
          textStyle: { bold: true, fontSize: { magnitude: 18, unit: 'PT' } },
          fields: 'bold,fontSize'
        }
      }
    ];

    await callGoogleApi(`docs/v1/documents/${documentId}:batchUpdate`, 'POST', { requests });

    toast.success("สร้างเอกสาร Google Docs เรียบร้อยแล้ว!", { 
      id: 'docs-export',
      description: `ชื่อไฟล์: ${doc.title}` 
    });
    window.open(`https://docs.google.com/document/d/${documentId}`, '_blank');
  };

  const generateMatchPdfReport = async (match: Match) => {
    toast.loading(lang === 'th' ? 'กำลังสร้างรายงาน PDF สถิติและ H2H...' : 'Generating Match Statistics & H2H PDF Report...', { id: 'pdf-gen' });
    
    if (isWorkspaceInitialized) {
      try {
        await exportMatchToDocs(match);
      } catch {
        // Fallback to local print report window
      }
    }

    const reportWindow = window.open('', '_blank');
    if (!reportWindow) {
      toast.error(lang === 'th' ? 'โปรดอนุญาต Pop-up เพื่อพิมพ์รายงาน PDF' : 'Please allow pop-ups to generate PDF report');
      toast.dismiss('pdf-gen');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="utf-8">
        <title>Match Report: ${match.home} vs ${match.away}</title>
        <style>
          body { font-family: 'Sarabun', 'Plus Jakarta Sans', Arial, sans-serif; padding: 32px; color: #0f172a; max-width: 800px; margin: 0 auto; }
          .header { text-align: center; border-bottom: 3px solid #155dfc; padding-bottom: 20px; margin-bottom: 24px; }
          .header h1 { font-size: 24px; margin: 0 0 8px 0; color: #155dfc; }
          .header p { font-size: 13px; color: #64748b; margin: 0; }
          .match-box { display: flex; justify-content: space-between; align-items: center; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 24px; text-align: center; }
          .team { font-size: 18px; font-weight: bold; width: 40%; }
          .score { font-size: 22px; font-family: monospace; font-weight: 900; background: #e0f2fe; padding: 8px 16px; border-radius: 8px; color: #0369a1; }
          .section { margin-bottom: 20px; }
          .section h3 { font-size: 14px; text-transform: uppercase; color: #334155; border-bottom: 1px solid #cbd5e1; padding-bottom: 6px; margin-bottom: 10px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 13px; }
          .card { background: #f1f5f9; padding: 12px; border-radius: 8px; }
          .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 12px; }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>retroBET 2027 · Match Statistics & H2H Report</h1>
          <p>League: ${match.leagueName || 'Official League'} | Date: ${match.date || 'Today'} | Time: ${match.time || 'Live'}</p>
        </div>

        <div class="match-box">
          <div class="team">${match.home}</div>
          <div class="score">${match.score || 'VS'}</div>
          <div class="team">${match.away}</div>
        </div>

        <div class="section">
          <h3>Match Analytics & Smart Tip</h3>
          <div class="card">
            <p><strong>Prediction / ฟันธง:</strong> ${match.prediction || 'N/A'}</p>
            <p><strong>Smart Tip:</strong> ${match.tip || 'พิจารณาฝั่งต่อตามฟอร์มล่าสุดและสถิติ H2H'}</p>
            <p><strong>Handicap (HDP):</strong> ${match.hdp || '0.5'} (Home: @${match.homeOdds || '1.90'} | Away: @${match.awayOdds || '1.90'})</p>
            <p><strong>Over / Under (O/U):</strong> ${match.ou || '2.5'} (Over: @${match.overOdds || '1.90'} | Under: @${match.underOdds || '1.90'})</p>
          </div>
        </div>

        <div class="section">
          <h3>Head-to-Head & Form Guide</h3>
          <div class="grid">
            <div class="card">
              <strong>${match.home} Recent Form</strong>
              <p>Strong home attacking pressure and clean sheet conversion.</p>
            </div>
            <div class="card">
              <strong>${match.away} Recent Form</strong>
              <p>Solid tactical discipline and counter-attack efficiency.</p>
            </div>
          </div>
        </div>

        <div class="no-print" style="text-align: center; margin-top: 30px;">
          <button onclick="window.print();" style="background: #155dfc; color: white; border: none; padding: 12px 24px; font-size: 14px; font-weight: bold; border-radius: 8px; cursor: pointer;">
            Print / Save as PDF
          </button>
        </div>

        <div class="footer">
          Generated automatically via retroBET 2027 Google Workspace & PDF Report Architecture.
        </div>
      </body>
      </html>
    `;

    reportWindow.document.write(htmlContent);
    reportWindow.document.close();
    toast.success(lang === 'th' ? 'สร้างรายงาน PDF สำเร็จ!' : 'PDF Report Generated!', { id: 'pdf-gen' });
  };

  const [favoriteLeague, setFavoriteLeague] = useState<{ id: string, name: string }>(() => {
    try {
      const saved = localStorage.getItem('retro_favorite_league');
      return saved ? JSON.parse(saved) : { id: 'eng.1', name: 'English Premier League' };
    } catch {
      return { id: 'eng.1', name: 'English Premier League' };
    }
  });
  const [favoriteStandings, setFavoriteStandings] = useState<any[]>(() => getFallbackStandingsByLeagueId('eng.1'));
  const [loadingFavoriteStandings, setLoadingFavoriteStandings] = useState(false);

  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('retro_search_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('retro_favorite_league', JSON.stringify(favoriteLeague));
    } catch {}
  }, [favoriteLeague]);

  useEffect(() => {
    try {
      localStorage.setItem('retro_search_history', JSON.stringify(searchHistory));
    } catch {}
  }, [searchHistory]);

  const addSearchHistory = (term: string) => {
    if (!term || !term.trim()) return;
    const cleanTerm = term.trim();
    setSearchHistory(prev => {
      const filtered = prev.filter(item => item.toLowerCase() !== cleanTerm.toLowerCase());
      return [cleanTerm, ...filtered].slice(0, 8);
    });
  };

  useEffect(() => {
    let isMounted = true;
    const fetchFavStandings = async () => {
      setLoadingFavoriteStandings(true);
      try {
        const data = await getSoccerLeagueStandings(favoriteLeague.id);
        if (!isMounted) return;
        if (data && data.table && data.table.length > 0) {
          setFavoriteStandings(data.table);
        } else if (data && Array.isArray(data) && data.length > 0) {
          setFavoriteStandings(data);
        } else {
          setFavoriteStandings(getFallbackStandingsByLeagueId(favoriteLeague.id));
        }
      } catch {
        if (isMounted) {
          setFavoriteStandings(getFallbackStandingsByLeagueId(favoriteLeague.id));
        }
      } finally {
        if (isMounted) {
          setLoadingFavoriteStandings(false);
        }
      }
    };
    fetchFavStandings();
    return () => {
      isMounted = false;
    };
  }, [favoriteLeague]);
  const [sortBy, setSortBy] = useState<'time' | 'league' | 'odds'>('time');
  const [selectedMatchDetails, setSelectedMatchDetails] = useState<Match | null>(null);
  const [lang, setLang] = useState<'th' | 'en'>('th');
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const favoritesRef = useRef(favorites);

  useEffect(() => {
    favoritesRef.current = favorites;
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (teamName: string) => {
    setFavorites(prev => {
      const next = prev.includes(teamName) 
        ? prev.filter(t => t !== teamName) 
        : [...prev, teamName];
      return next;
    });
    toast.success(favorites.includes(teamName) ? `เลิกติดตาม ${teamName}` : `ติดตาม ${teamName} แล้ว`);
  };
  const t = (key: keyof typeof TRANSLATIONS['th']) => (TRANSLATIONS[lang] as any)[key] || key;

  useEffect(() => {
    // Request notification permission if not asked yet
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    
    // Real-time match status notifications for betslip
    const checkMatchStatuses = () => {
      if (bets.length === 0) return;
      
      bets.forEach(bet => {
        let foundMatch: any = null;
        leagues.forEach(league => {
          const match = league.matches.find((m: any) => m.id === bet.matchId);
          if (match) foundMatch = match;
        });

        if (foundMatch) {
          const htKey = `${foundMatch.id}-ht`;
          const ftKey = `${foundMatch.id}-ft`;
          const upcomingKey = `${foundMatch.id}-upcoming`;
          
          if (foundMatch.isFinished && !notifiedMatches.has(ftKey)) {
            pushMarqueeAlert(`🏁 จบเกม (FT): ${foundMatch.home} ${foundMatch.score || '0-0'} ${foundMatch.away} - สรุปผลบิลแล้ว`);
            setNotifiedMatches(prev => new Set(prev).add(ftKey));
          } else if (foundMatch.isLive && (foundMatch.minute === 'HT' || foundMatch.time === 'HT') && !notifiedMatches.has(htKey)) {
            pushMarqueeAlert(`⏸️ พักครึ่ง (HT): ${foundMatch.home} ${foundMatch.score || '0-0'} ${foundMatch.away}`);
            setNotifiedMatches(prev => new Set(prev).add(htKey));
          } else if (!foundMatch.isLive && !foundMatch.isFinished && foundMatch.time && !notifiedMatches.has(upcomingKey)) {
            const now = new Date();
            const [hours, minutes] = foundMatch.time.split(':').map(Number);
            const matchTime = new Date();
            matchTime.setHours(hours, minutes, 0, 0);
            
            const diffMs = matchTime.getTime() - now.getTime();
            const diffMins = Math.floor(diffMs / 60000);
            
            if (diffMins > 0 && diffMins <= 15) {
              pushMarqueeAlert(`⏰ ใกล้เริ่มเตะ (${diffMins} นาที): ${foundMatch.home} vs ${foundMatch.away}`);
              setNotifiedMatches(prev => new Set(prev).add(upcomingKey));
            }
          }
        }
      });

      // Check for match kickoffs in followed leagues (Real-time Firebase Firestore)
      if (followedLeaguesRef.current.length > 0) {
        leagues.forEach(league => {
          if (followedLeaguesRef.current.includes(league.name)) {
            league.matches.forEach(match => {
              if (match.isLive && !match.isFinished) {
                const matchStartKey = `kickoff_${match.id}`;
                if (!notifiedMatches.has(matchStartKey)) {
                  setNotifiedMatches(prev => new Set(prev).add(matchStartKey));
                  notifyMatchStartForFollowedLeague(league.name, match.home, match.away, match.id, lang === 'th');
                }
              }
            });
          }
        });
      }
    };

    const interval = setInterval(checkMatchStatuses, 15000);
    return () => clearInterval(interval);
  }, [bets, leagues, notifiedMatches]);

  const sidebarItems = [
    { id: 'all', label: t('allSports'), icon: <Trophy size={16} /> },
    { id: 'ufabet', label: lang === 'th' ? 'แทงบอลออนไลน์' : 'Online Betting', icon: <Zap size={16} /> },
    { id: 'football', label: `${t('football')} (LIVE)`, icon: <Activity size={16} />, active: true },
    { id: 'community', label: lang === 'th' ? 'คอมมูนิตี้ & เซียน 90s' : 'Community & 90s AI', icon: <MessageSquare size={16} /> },
    { id: 'providers', label: lang === 'th' ? 'รวมค่ายเดิมพัน & Odds' : 'All Providers & Odds', icon: <Layers size={16} /> },
    { id: 'analysis', label: lang === 'th' ? 'วิเคราะห์บอล' : 'Analysis Hub', icon: <Newspaper size={16} /> },
    { id: 'casino', label: lang === 'th' ? 'คาสิโนทุกค่าย' : 'Casino Hub', icon: <Sparkles size={16} /> },
    { id: 'games', label: lang === 'th' ? 'เกมพื้นบ้านไทย' : 'Traditional Games', icon: <Dices size={16} /> },
    { id: 'basketball', label: t('basketball'), icon: <Trophy size={16} /> },
    { id: 'tennis', label: t('tennis'), icon: <Flame size={16} /> },
    { id: 'esports', label: t('esports'), icon: <LayoutDashboard size={16} /> },
  ];

  const [showQuickBet, setShowQuickBet] = useState(false);
  const [pendingBet, setPendingBet] = useState<SelectedBet | null>(null);
  const [historySearch, setHistorySearch] = useState("");
  const [subscribedMatches, setSubscribedMatches] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('subscribed_matches_v1');
      if (saved) return new Set(JSON.parse(saved));
    } catch {
      // Ignore storage errors
    }
    return new Set();
  });
  const [subscriptionModalMatch, setSubscriptionModalMatch] = useState<any | null>(null);
  const [matchAlertPreferences, setMatchAlertPreferences] = useState<Record<string, MatchAlertPreferences>>(() => {
    try {
      const saved = localStorage.getItem('match_alert_prefs_v1');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });
  const [isQuickSearchOpen, setIsQuickSearchOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [currentView, setCurrentView] = useState<'main' | 'admin'>('main');
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [showDepositHistory, setShowDepositHistory] = useState(false);
  const [showGoogleFormsModal, setShowGoogleFormsModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Real-time Firebase Firestore Followed Leagues State
  const [followedLeagues, setFollowedLeagues] = useState<string[]>([]);
  const followedLeaguesRef = useRef<string[]>([]);
  useEffect(() => {
    followedLeaguesRef.current = followedLeagues;
  }, [followedLeagues]);

  // Real-time Firebase Firestore subscription to user's followed leagues
  useEffect(() => {
    const userId = currentUser ? currentUser.id.toString() : 'guest_user';
    const unsubscribe = subscribeToFollowedLeagues(userId, (leagues) => {
      setFollowedLeagues(leagues);
    });
    return () => {
      unsubscribe();
    };
  }, [currentUser]);

  const handleToggleFollowLeague = async (leagueName: string) => {
    const userId = currentUser ? currentUser.id.toString() : 'guest_user';
    const isCurrentlyFollowed = followedLeagues.includes(leagueName);

    if (isCurrentlyFollowed) {
      await unfollowLeague(userId, leagueName);
      toast.info(lang === 'th' ? `ยกเลิกการติดตามลีก ${leagueName}` : `Unfollowed ${leagueName}`);
    } else {
      const granted = await requestNotificationPermission();
      await followLeague(userId, leagueName);
      toast.success(
        lang === 'th' ? `ติดตามลีก ${leagueName} สำเร็จ!` : `Followed ${leagueName}!`,
        {
          description: granted 
            ? (lang === 'th' ? 'ระบบเชื่อมต่อ Firebase Firestore เรียลไทม์ จะส่ง Push Notification ทันทีที่บอลเริ่มเตะ' : 'Subscribed via Firebase Firestore: alerts when matches start.')
            : (lang === 'th' ? 'คลิกอนุญาตแจ้งเตือนในเบราว์เซอร์เพื่อรับการแจ้งเตือนเตะสด' : 'Enable browser notifications for kickoff alerts.'),
          icon: '🔔',
          duration: 6000
        }
      );
    }
  };
  const [lastUpdated, setLastUpdated] = useState<string>(() => {
    const thaiNow = getThaiDate();
    return thaiNow.getUTCHours().toString().padStart(2, '0') + ':' + 
           thaiNow.getUTCMinutes().toString().padStart(2, '0') + ':' + 
           thaiNow.getUTCSeconds().toString().padStart(2, '0');
  });

  const footballPulseColor = "#ff0000";
  const footballLabelStyle = { color: '#000000', fontSize: '12px', lineHeight: '16px', borderColor: '#ffffff' };
  const footballIconColor = "#ffe000";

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

  // Deduplication: Track matches globally across providers
  const uniqueMatchKeys = new Set<string>();
  let globalMatchCount = 0;

  const filteredLeagues = leagues.map(league => {
    // League Filter Logic
    if (leagueFilter !== "ทั้งหมด" && !league.name.toLowerCase().includes(leagueFilter.toLowerCase())) {
      return { ...league, matches: [] };
    }

    const filteredMatches = league.matches.filter(match => {
      // Robust Deduplication: Normalize names and check for existing pairs
      const homeNorm = match.home.toLowerCase().replace(/fc|united|utd|town|city/g, '').trim();
      const awayNorm = match.away.toLowerCase().replace(/fc|united|utd|town|city/g, '').trim();
      const matchKey = `${homeNorm}-${awayNorm}`;
      
      if (uniqueMatchKeys.has(matchKey)) {
        return false;
      }
      uniqueMatchKeys.add(matchKey);
      globalMatchCount++;

      // Bilingual Search Query Logic (Thai <-> English aliases via matchesTeamKeyword)
      if (
        searchQuery &&
        !matchesTeamKeyword(match.home, searchQuery) &&
        !matchesTeamKeyword(match.away, searchQuery) &&
        !matchesTeamKeyword(league.name, searchQuery)
      ) {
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
      } else if (matchFilter === 'upcoming_h2h') {
        // Show upcoming matches that have available Head-to-Head data for the user to compare
        const isUpcoming = (matchDate >= todayStr || matchDate === tomorrowStr) && !match.isFinished;
        passView = isUpcoming && match.hasH2H !== false;
      } else if (matchFilter === 'results') {
        passView = matchDate < todayStr || !!match.isFinished;
      } else if (matchFilter === 'favorites') {
        passView = favorites.includes(match.home) || favorites.includes(match.away);
      } else if (matchFilter === 'followed') {
        passView = followedLeagues.includes(league.name);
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
      if (matchFilter === 'upcoming' || matchFilter === 'upcoming_h2h') {
        const dateA = a.date || '';
        const dateB = b.date || '';
        if (dateA !== dateB) return dateA.localeCompare(dateB);
      }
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

  const liveMatches = useMemo(() => {
    const seen = new Set<string>();
    const result: Array<Match & { leagueName: string; leagueLogo: string }> = [];
    for (const l of leagues) {
      for (const m of l.matches) {
        if (!m.isLive) continue;
        const homeNorm = m.home.toLowerCase().replace(/fc|united|utd|town|city/g, '').trim();
        const awayNorm = m.away.toLowerCase().replace(/fc|united|utd|town|city/g, '').trim();
        const key = `${homeNorm}-${awayNorm}`;
        if (seen.has(key)) continue;
        seen.add(key);
        result.push({ ...m, leagueName: l.name, leagueLogo: l.logo });
      }
    }
    return result;
  }, [leagues]);

  useEffect(() => {
    const fetchStandings = async () => {
      const initialId = selectedLeagueForStandings?.id || 'eng.1';
      const standingsData = await getSoccerLeagueStandings(initialId);
      if (standingsData && standingsData.table) {
        setStandings(standingsData.table);
      } else if (standingsData && Array.isArray(standingsData)) {
        setStandings(standingsData);
      }
    };
    fetchStandings();
  }, []);

  // Sync clean URL routes (/standings, /standings/thai-league, /analysis, /match-centre)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let targetPath = '/';
    if (activeView === 'standings') {
      targetPath = selectedLeagueForStandings?.id === 'tha.1' ? '/standings/thai-league' : '/standings';
    } else if (activeView === 'analysis') {
      targetPath = '/analysis';
    } else if (activeView === 'providers') {
      targetPath = '/providers';
    } else if (activeView === 'community') {
      targetPath = '/community';
    } else if (activeView === 'matchDetail') {
      targetPath = '/match-centre';
    }
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  }, [activeView, selectedLeagueForStandings?.id]);

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path.startsWith('/standings/thai-league')) {
        handleSelectLeagueForStandings({ name: 'Thai League', id: 'tha.1' });
      } else if (path.startsWith('/standings')) {
        setActiveView('standings');
      } else if (path.startsWith('/analysis')) {
        setActiveView('analysis');
      } else if (path.startsWith('/providers')) {
        setActiveView('providers');
      } else if (path.startsWith('/community')) {
        setActiveView('community');
      } else {
        setActiveView('main');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const notifiedScoresRef = useRef(new Set<string>());
  const leaguesRef = useRef(leagues);
  const subscribedMatchesRef = useRef(subscribedMatches);
  useEffect(() => {
    leaguesRef.current = leagues;
  }, [leagues]);

  // Clear recent events (glow) after 15 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setRecentEvents(prev => {
        const now = Date.now();
        const next = { ...prev };
        let changed = false;
        for (const [key, val] of Object.entries(next) as [string, { type: "goal", timestamp: number }][]) {
          if (now - val.timestamp > 15000) {
            delete next[key];
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    subscribedMatchesRef.current = subscribedMatches;
  }, [subscribedMatches]);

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
        setWsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'chat:presence') {
            setOnlineCount(Number(message.data?.onlineCount) || 1);
            return;
          }
          if (message.type === 'chat:message' || message.type === 'chat:like') {
            chatSeqRef.current += 1;
            setLastChatEvent({ type: message.type, data: message.data, seq: chatSeqRef.current });
            return;
          }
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
                      const isInBetSlip = betsRef.current.some(b => b.matchId === match.id);
                      const isSlipAlertActive = slipGoalAlertsEnabledRef.current && isInBetSlip && slipAlertMatchIdsRef.current.has(match.id);
                      const isGlobalAlertActive = globalGoalAlertsEnabledRef.current;
                      
                      // Trigger glowing animation for this match card + slide cleanly in top marquee bar (no stacking popups)
                      setRecentEvents(prev => ({
                        ...prev,
                        [match.id]: { type: 'goal', timestamp: Date.now() }
                      }));
                      pushMarqueeAlert(`⚽ ประตู! ${match.home} ${update.score} ${match.away} (${league.name} · นาทีที่ ${update.minute || '0'}')`);

                      // Real-time Web Notification for Global Goal Alert (any active match) OR BetSlip-pinned matches
                      if ((isGlobalAlertActive || isSlipAlertActive) && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
                        try {
                          const contextTag = isSlipAlertActive
                            ? (lang === 'th' ? 'คู่ในบิลเดิมพันของคุณ' : 'In your betslip')
                            : (lang === 'th' ? 'แจ้งเตือนประตูทุกคู่สด' : 'Global Goal Alert');
                          new Notification(`⚽ ประตู! ${match.home} ${update.score} ${match.away}`, {
                            body: `${league.name} · นาทีที่ ${update.minute || '0'}' (${contextTag})`,
                            tag: `goal-${match.id}-${update.score}`,
                          });
                        } catch {
                          // Ignore notification constructor errors
                        }
                      }
                    }
                }

                // Match started notification for followed leagues and favorites -> marquee ticker only
                if (update && update.isLive && !match.isLive) {
                  if (followedLeaguesRef.current.includes(league.name)) {
                    notifyMatchStartForFollowedLeague(league.name, match.home, match.away, match.id, lang === 'th');
                    pushMarqueeAlert(`🔔 เริ่มเตะสด: ${match.home} vs ${match.away} (${league.name})`);
                  }
                  if (favoritesRef.current.includes(match.home) || favoritesRef.current.includes(match.away)) {
                    pushMarqueeAlert(`🔥 คู่เด็ดทีมโปรดเริ่มแข่ง: ${match.home} vs ${match.away} (${league.name})`);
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
        setWsConnected(false);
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

    const finishedMatchesInBets: { match: Match, betItem: any, result: 'win' | 'loss' | 'pending', type: 'HT' | 'FT' }[] = [];
    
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
            
            if (matchInLeagues && (matchInLeagues.isFinished || (matchInLeagues.score && matchInLeagues.time === 'HT'))) {
              const isHT = matchInLeagues.time === 'HT' && !matchInLeagues.isFinished;
              const result = calculateBetResult(bet, matchInLeagues.score || '');
              
              if (matchInLeagues.isFinished) {
                if (result === 'loss') anyLoss = true;
                if (result !== 'win') allWin = false;
              } else {
                allFinished = false;
                allWin = false;
              }
              
              const notificationKey = `${matchInLeagues.id}-${isHT ? 'HT' : 'FT'}`;
              if (!notifiedRef.current.has(notificationKey)) {
                // Only notify if it's a match from today
                const isToday = !matchInLeagues.date || matchInLeagues.date === todayStr;
                if (isToday) {
                  finishedMatchesInBets.push({ 
                    match: matchInLeagues, 
                    betItem: item, 
                    result, 
                    type: isHT ? 'HT' : 'FT' 
                  });
                }
                notifiedRef.current.add(notificationKey);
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
      finishedMatchesInBets.forEach(({ match, betItem, result, type }) => {
        if (type === 'FT') setHasNewFinishedBets(true);
        const title = type === 'HT' ? 'พักครึ่ง (HT)' : 'จบเกม (FT)';
        const resultText = type === 'HT' ? 'อัปเดตสกอร์' : (result === 'win' ? `ชนะ ${betItem.potentialWin}฿` : result === 'loss' ? 'แพ้' : 'รอผล');
        pushMarqueeAlert(`📢 ${title}: ${match.home} ${match.score} ${match.away} · ${resultText}`);
        setNotifiedMatches(new Set(notifiedRef.current));
      });
    }
  }, [leagues, todayStr, isReadyToNotify]);

  const headerMatches = useMemo(() => {
    const today = new Date();
    // Offset for GMT+7
    const bangkokTime = new Date(today.getTime() + (7 * 60 * 60 * 1000));
    const todayStr = `${bangkokTime.getUTCFullYear()}${String(bangkokTime.getUTCMonth() + 1).padStart(2, '0')}${String(bangkokTime.getUTCDate()).padStart(2, '0')}`;
    const yesterdayTime = new Date(bangkokTime.getTime() - (24 * 60 * 60 * 1000));
    const yesterdayStr = `${yesterdayTime.getUTCFullYear()}${String(yesterdayTime.getUTCMonth() + 1).padStart(2, '0')}${String(yesterdayTime.getUTCDate()).padStart(2, '0')}`;
    const tomorrowTime = new Date(bangkokTime.getTime() + (24 * 60 * 60 * 1000));
    const tomorrowStr = `${tomorrowTime.getUTCFullYear()}${String(tomorrowTime.getUTCMonth() + 1).padStart(2, '0')}${String(tomorrowTime.getUTCDate()).padStart(2, '0')}`;
    const in2DaysTime = new Date(bangkokTime.getTime() + (2 * 24 * 60 * 60 * 1000));
    const in2DaysStr = `${in2DaysTime.getUTCFullYear()}${String(in2DaysTime.getUTCMonth() + 1).padStart(2, '0')}${String(in2DaysTime.getUTCDate()).padStart(2, '0')}`;
    const in3DaysTime = new Date(bangkokTime.getTime() + (3 * 24 * 60 * 60 * 1000));
    const in3DaysStr = `${in3DaysTime.getUTCFullYear()}${String(in3DaysTime.getUTCMonth() + 1).padStart(2, '0')}${String(in3DaysTime.getUTCDate()).padStart(2, '0')}`;

    return leagues.flatMap(league => league.matches.map((match: any) => {
      let homeScore, awayScore;
      if (match.score) {
        const [h, a] = match.score.split('-');
        if (h && a) {
          homeScore = parseInt(h.trim());
          awayScore = parseInt(a.trim());
        }
      }
      
      let dateOffset = 0;
      if (match.date === yesterdayStr) dateOffset = -1;
      else if (match.date === tomorrowStr) dateOffset = 1;
      else if (match.date === in2DaysStr) dateOffset = 2;
      else if (match.date === in3DaysStr) dateOffset = 3;
      else if (match.date && match.date !== todayStr) {
         if (match.date < todayStr) dateOffset = -1;
         else dateOffset = 1;
      }
      if (match.isLive) dateOffset = 0;

      return {
        id: match.id,
        leagueId: league.id,
        leagueName: league.name,
        leagueCountry: league.country || 'International',
        status: match.isLive ? 'LIVE' : match.isFinished ? 'FT' : 'UPCOMING',
        time: match.time,
        dateOffset,
        minute: match.minute,
        homeTeam: {
          name: match.home,
          score: homeScore,
          logo: match.homeLogo,
        },
        awayTeam: {
          name: match.away,
          score: awayScore,
          logo: match.awayLogo,
        },
        odds: {
          home1X2: match.homeOdds,
          draw1X2: 3.2, // mock or you can parse from data
          away1X2: match.awayOdds,
          hdp: match.hdp,
          homeHdpOdds: match.homeOdds,
          awayHdpOdds: match.awayOdds,
          ou: match.ou,
          overOdds: match.overOdds,
          underOdds: match.underOdds
        },
        hasRecentEvent: recentEvents[match.id] ? recentEvents[match.id].type : null,
        eventMessage: recentEvents[match.id] ? `⚽ GOAL! ${match.home} vs ${match.away}` : undefined
      };
    }));
  }, [leagues, recentEvents]);

  const handleBetClick = (match: Match, type: BetType, odds: number, selection: string, market: string) => {
    const bet: SelectedBet = { matchId: match.id, match, type, odds, selection, market };
    const betKey = `${bet.matchId}__${bet.type}`;

    setBets(prev => {
      const exists = prev.some(b => b.matchId === bet.matchId && b.type === bet.type);
      if (exists) {
        return prev.filter(b => !(b.matchId === bet.matchId && b.type === bet.type));
      }

      let filtered: SelectedBet[];
      if (betMode === 'parlay') {
        const getMarketGroup = (t: BetType) => {
          if (t === 'home' || t === 'away') return 'hdp';
          if (t === 'over' || t === 'under') return 'ou';
          if (t === 'corner_home' || t === 'corner_away') return 'corners_hdp';
          if (t === 'corner_over' || t === 'corner_under') return 'corners';
          if (t === 'card_over' || t === 'card_under') return 'cards';
          return 'other';
        };
        const currentGroup = getMarketGroup(bet.type);
        filtered = prev.filter(b => {
          if (b.matchId !== bet.matchId) return true;
          return getMarketGroup(b.type) !== currentGroup;
        });
      } else {
        filtered = prev.filter(b =>
          !(b.match.home === bet.match.home &&
            b.match.away === bet.match.away &&
            b.match.date === bet.match.date)
        );
      }

      return [...filtered, bet];
    });

    setSingleStakes(prev => ({ ...prev, [betKey]: prev[betKey] || stake || "100" }));
    if (slipGoalAlertsEnabledRef.current) {
      setSlipAlertMatchIds(prev => {
        const next = new Set(prev);
        next.add(match.id);
        return next;
      });
    }
    setActiveTab('current');
    setIsDesktopSlipOpen(true);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsSlipOpen(true);
    }
    setTimeout(() => {
      const el = document.getElementById('betslip-stake-input');
      if (el) el.focus();
    }, 80);
  };

  const confirmQuickBet = (stakeAmount: string) => {
    if (!pendingBet) return;
    handleBetClick(pendingBet.match, pendingBet.type, pendingBet.odds, pendingBet.selection, pendingBet.market);
    setStake(stakeAmount);
    setShowQuickBet(false);
    setPendingBet(null);
  };

  // Global Keyboard Shortcuts for power users (Ctrl + B: Betslip, Ctrl + /: Quick Search)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle Betslip: Ctrl + B or Cmd + B
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setIsDesktopSlipOpen(prev => !prev);
        setIsSlipOpen(prev => !prev);
        return;
      }

      // Quick Search Palette: Ctrl + / or Cmd + / or Ctrl + K
      if ((e.ctrlKey || e.metaKey) && (e.key === '/' || e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        setIsQuickSearchOpen(prev => !prev);
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleRebet = (rebetBets: SelectedBet[], rebetStake?: number | string) => {
    if (!rebetBets || rebetBets.length === 0) return;
    setBets(rebetBets);
    if (rebetStake) {
      setStake(String(rebetStake));
    }
    setActiveTab('current');
    setIsDesktopSlipOpen(true);
    setIsSlipOpen(true);
    toast.success(lang === 'th' ? 'เพิ่มรายการเดิมพันเดิมเข้าสู่สลิปแล้ว!' : 'Past bets added to active slip!');
  };

  const openSubscriptionModal = (match: any) => {
    setSubscriptionModalMatch(match);
  };

  const handleSaveSubscriptionConfig = (matchId: string, config: MatchAlertPreferences, isSubscribed: boolean) => {
    setMatchAlertPreferences(prev => {
      const next = { ...prev, [matchId]: config };
      localStorage.setItem('match_alert_prefs_v1', JSON.stringify(next));
      return next;
    });

    setSubscribedMatches(prev => {
      const next = new Set(prev);
      if (isSubscribed) {
        next.add(matchId);
        toast.success(lang === 'th' ? 'บันทึกการตั้งค่าการแจ้งเตือนแมตช์นี้แล้ว' : 'Match alert preferences saved');
        if ('Notification' in window && Notification.permission !== 'granted') {
          Notification.requestPermission();
        }
      } else {
        next.delete(matchId);
        toast.info(lang === 'th' ? 'ยกเลิกการติดตามแมตช์นี้แล้ว' : 'Unsubscribed from match');
      }
      try {
        localStorage.setItem('subscribed_matches_v1', JSON.stringify(Array.from(next)));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const toggleSubscription = (matchId: string) => {
    const match = leagues.flatMap(l => l.matches).find(m => m.id === matchId);
    if (match) {
      openSubscriptionModal(match);
    }
  };

  const removeBet = (matchId: string, betType?: BetType) => {
    setBets(prev => prev.filter(b => !(b.matchId === matchId && (!betType || b.type === betType))));
  };

  const clearAllBets = () => {
    setBets([]);
    setSingleStakes({});
  };

  const isSelected = (matchId: string, type: BetType) => {
    return bets.some(b => b.matchId === matchId && b.type === type);
  };

  const handleSelectMatch = async (league: string, id: string) => {
    const match = await getSoccerMatchDetail(league, id);
    if (match) {
      setSelectedMatch(match);
      setActiveView('matchDetail');
    }
  };

  const [loadingStandings, setLoadingStandings] = useState(false);

  const handleSelectLeagueForStandings = async (league: any) => {
    setSelectedLeagueForStandings(league);
    setActiveView('standings');
    setLoadingStandings(true);
    try {
      const standingsData = await getSoccerLeagueStandings(league.id);
      if (standingsData && standingsData.table) {
        setStandings(standingsData.table);
      } else if (standingsData && Array.isArray(standingsData)) {
        setStandings(standingsData);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingStandings(false);
    }
  };

  const renderWorkspaceView = () => (
    <div className="space-y-6 max-w-4xl mx-auto p-4 md:p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-blue-600 rounded-xl text-white shadow-xl rotate-3">
          <Globe size={28} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Google Workspace Tools</h2>
          <p className="text-xs text-slate-500 font-medium">เชื่อมต่อ retroBET กับชุดเครื่องมือระดับโลกของ Google</p>
        </div>
      </div>

      <div className="bg-gradient-to-r from-purple-900/80 via-indigo-900/80 to-slate-900 rounded-2xl border border-purple-500/30 p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-purple-500/20 rounded-xl border border-purple-400/30 text-purple-300 shrink-0">
            <ClipboardList size={22} />
          </div>
          <div>
            <h3 className="text-base font-black text-white">Google Forms Builder &amp; Survey Admin</h3>
            <p className="text-xs text-slate-300 mt-0.5">
              สร้างแบบฟอร์มสำรวจความพึงพอใจ ทายผลกิจกรรม และตรวจสอบคำตอบจากสมาชิกทั้งหมดได้จากหลังบ้าน
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowGoogleFormsModal(true)}
          className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-black transition-all shadow-md whitespace-nowrap shrink-0 flex items-center gap-2"
        >
          <ClipboardList size={15} />
          <span>จัดการ Google Forms</span>
        </button>
      </div>

      {!isWorkspaceInitialized ? (
        <div className="bg-white rounded-3xl border border-blue-500/10 p-12 text-center shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl group-hover:bg-blue-500/10 transition-all duration-700"></div>
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 relative">
            <Shield size={40} className="text-blue-500" />
            <div className="absolute inset-0 bg-blue-500/10 rounded-full animate-ping"></div>
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-3">เชื่อมต่อ Google Workspace สำหรับผู้ดูแลระบบ</h3>
          <p className="text-sm text-slate-500 mb-8 max-w-md mx-auto leading-relaxed">
            เชื่อมต่อบัญชี Google ของแอดมินเพื่อใช้งาน Google Forms, ส่งออกสเปรดชีต, ตั้งเตือนปฏิทิน และส่งรายงานผ่าน Gmail
          </p>
          <button 
            onClick={() => initGoogleAuth()}
            className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl hover:shadow-blue-500/25 active:scale-95 flex items-center gap-3 mx-auto"
          >
            <LogIn size={20} />
            เชื่อมต่อ Google Account
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Sheets Export */}
          <div className="bg-white rounded-3xl border border-emerald-500/10 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
            <div className="flex items-start justify-between mb-6">
              <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-all shadow-sm">
                <FileSpreadsheet size={24} />
              </div>
              <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-bold">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                เชื่อมต่อแล้ว
              </div>
            </div>
            <h4 className="font-bold text-slate-800 text-lg mb-2">Google Sheets</h4>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">บันทึกประวัติการเดิมพันและสถิติส่วนตัวลงในสเปรดชีตอัตโนมัติ เพื่อการวิเคราะห์ผลกำไรที่แม่นยำ</p>
            <button 
              onClick={exportHistoryToSheets}
              className="w-full py-3 bg-emerald-500 text-white rounded-xl text-sm font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
            >
              สร้างรายงานประวัติการเล่น
            </button>
          </div>

          {/* Calendar Sync */}
          <div className="bg-white rounded-3xl border border-blue-500/10 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
            <div className="flex items-start justify-between mb-6">
              <div className="p-3 bg-blue-50 rounded-xl text-blue-600 group-hover:bg-blue-500 group-hover:text-white transition-all shadow-sm">
                <CalendarDays size={24} />
              </div>
              <div className="flex items-center gap-1.5 bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-bold">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
                เชื่อมต่อแล้ว
              </div>
            </div>
            <h4 className="font-bold text-slate-800 text-lg mb-2">Google Calendar</h4>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">ซิงค์นัดแข่งที่คุณสนใจเข้ากับปฏิทินส่วนตัว พร้อมระบบแจ้งเตือนก่อนเริ่มการแข่งขัน เพื่อไม่ให้พลาดทุกนัดสำคัญ</p>
            <button 
              onClick={() => setActiveView('main')}
              className="w-full py-3 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/20 active:scale-95"
            >
              ไปเลือกคู่บอลที่หน้าหลัก
            </button>
          </div>

          {/* Gmail Reports */}
          <div className="bg-white rounded-3xl border border-red-500/10 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
            <div className="flex items-start justify-between mb-6">
              <div className="p-3 bg-red-50 rounded-xl text-red-600 group-hover:bg-red-500 group-hover:text-white transition-all shadow-sm">
                <Mail size={24} />
              </div>
              <div className="flex items-center gap-1.5 bg-red-50 text-red-600 px-3 py-1 rounded-full text-[10px] font-bold">
                <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
                เชื่อมต่อแล้ว
              </div>
            </div>
            <h4 className="font-bold text-slate-800 text-lg mb-2">Gmail Integration</h4>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">รับใบเสร็จยืนยันการเดิมพันและสรุปผลรายวันผ่านอีเมล เพื่อเก็บเป็นหลักฐานและตรวจสอบย้อนหลังได้ทุกเมื่อ</p>
            <button 
              onClick={() => setActiveTab('history')}
              className="w-full py-3 bg-red-500 text-white rounded-xl text-sm font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-500/20 active:scale-95"
            >
              เลือกบิลจากประวัติเพื่อส่งเมล
            </button>
          </div>

          {/* Google Tasks */}
          <div className="bg-white rounded-3xl border border-sky-500/10 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
            <div className="flex items-start justify-between mb-6">
              <div className="p-3 bg-sky-50 rounded-xl text-sky-600 group-hover:bg-sky-500 group-hover:text-white transition-all shadow-sm">
                <ClipboardList size={24} />
              </div>
              <div className="flex items-center gap-1.5 bg-sky-50 text-sky-600 px-3 py-1 rounded-full text-[10px] font-bold">
                <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse"></div>
                เชื่อมต่อแล้ว
              </div>
            </div>
            <h4 className="font-bold text-slate-800 text-lg mb-2">Google Tasks</h4>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">เพิ่มรายการตรวจสอบผลบอลหรือแผนการเดินเงินลงใน Google Tasks เพื่อช่วยให้คุณมีวินัยในการเล่นมากขึ้น</p>
            <button 
              onClick={() => setActiveView('main')}
              className="w-full py-3 bg-sky-500 text-white rounded-xl text-sm font-bold hover:bg-sky-600 transition-all shadow-lg shadow-sky-500/20 active:scale-95"
            >
              สร้างรายการเตือนใน Tasks
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const renderView = () => {
    switch (activeView) {
      case 'ufabet': return (
        <UfabetBoardView 
          leagues={leagues}
          onBetClick={handleBetClick}
          isSelected={isSelected}
          onOpenStats={(m) => setStatsModalMatch(m)}
          onOpenH2H={(home, away) => setH2hMatch({ home, away })}
          lang={lang}
          followedLeagues={followedLeagues}
          onToggleFollowLeague={handleToggleFollowLeague}
          favorites={favorites}
          toggleFavorite={toggleFavorite}
          selectedProviderId={selectedProviderBoard}
          onChangeProvider={setSelectedProviderBoard}
        />
      );
      case 'leagues': return (
        <LeagueList 
          onSelect={handleSelectLeagueForStandings} 
          followedLeagues={followedLeagues}
          onToggleFollow={handleToggleFollowLeague}
        />
      );
      case 'standings': return (
        <StandingsView 
          standings={standings} 
          leagueName={selectedLeagueForStandings?.name}
          onSelectLeague={handleSelectLeagueForStandings}
          onSelectTeam={(teamName) => {
            setSearchQuery(teamName);
            setActiveView('main');
          }}
          onOpenClubProfile={(teamName) => setSelectedClubModalTeam(teamName)}
          currentLeagueId={selectedLeagueForStandings?.id}
          onRefresh={() => handleSelectLeagueForStandings(selectedLeagueForStandings || { name: 'Premier League', id: 'eng.1' })}
          loading={loadingStandings}
        />
      );
      case 'analysis': return (
        <AnalysisHubView
          lang={lang}
          leagues={leagues}
          onQuickSearchTeam={(team) => {
            setSearchQuery(team);
            setActiveView('main');
          }}
          onSelectMatchForStats={(m) => setStatsModalMatch(m)}
        />
      );
      case 'community': return (
        <CommunityPunditHub
          leagues={leagues}
          currentUser={currentUser}
          lang={lang}
          onBetClick={handleBetClick}
          isSelected={isSelected}
          onOpenStats={(m) => setStatsModalMatch(m)}
          wsConnected={wsConnected}
          onlineCount={onlineCount}
          lastChatEvent={lastChatEvent}
        />
      );
      case 'matchDetail': return selectedMatch ? (
        <MatchDetailView 
          match={selectedMatch} 
          onBack={() => setActiveView('main')} 
          onAddToCalendar={isWorkspaceInitialized ? addMatchToCalendar : undefined}
          onAddToTasks={isWorkspaceInitialized ? addMatchToTasks : undefined}
          onExportToDocs={isWorkspaceInitialized ? exportMatchToDocs : undefined}
        />
      ) : null;
      case 'providers': return (
        <SportsbooksHubView
          lang={lang}
          leagues={leagues}
          initialSportId={selectedCatalogSportId}
          onSelectOddForSlip={(match, type, odds, selection, market) => {
            handleBetClick(match, type, odds, selection, market);
          }}
          onOpenCasinoProvider={(providerId) => {
            setCasinoInitialProvider(providerId);
            setActiveView('casino');
          }}
          onOpenProviderBoard={(providerId) => {
            setSelectedProviderBoard(providerId);
            setCurrentView('main');
            setActiveView('ufabet');
          }}
          onBackToMatches={() => setActiveView('main')}
        />
      );
      case 'casino': return (
        <CasinoSuiteView 
          currentUser={currentUser} 
          onUpdateCredit={(newCredit) => {
            if (currentUser) setCurrentUser({ ...currentUser, credit: newCredit });
          }}
          onOpenAuth={() => {
            setAuthMode('login');
            setShowAuthModal(true);
          }}
          lang={lang}
          initialProviderId={casinoInitialProvider}
        />
      );
      case 'games': return (
        <TraditionalGamesView
          currentUser={currentUser}
          onUpdateCredit={(newCredit) => {
            if (currentUser) setCurrentUser({ ...currentUser, credit: newCredit });
          }}
          onOpenAuth={() => {
            setAuthMode('login');
            setShowAuthModal(true);
          }}
          lang={lang}
        />
      );
      default: return null;
    }
  };

  return (
    <div className="min-h-screen pb-32 md:pb-0 relative">
      <Toaster position="bottom-right" visibleToasts={1} richColors closeButton />

      <AnimatePresence>
        {selectedTeam && (
          <TeamDetailModal 
            teamName={selectedTeam} 
            onClose={() => setSelectedTeam(null)} 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {h2hMatch && (
          <H2HComparisonModal 
            home={h2hMatch.home}
            away={h2hMatch.away}
            onClose={() => setH2hMatch(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedMatchDetails && (
          <MatchDetailsModal 
            match={selectedMatchDetails} 
            onClose={() => setSelectedMatchDetails(null)} 
            favorites={favorites}
            toggleFavorite={toggleFavorite}
          />
        )}
      </AnimatePresence>

      {/* Top Header Match Bar */}
      <HeaderMatchBar 
        matches={headerMatches}
        lang={lang} 
        onSelectMatch={(m) => {
          // Open details modal or notify
          const fullMatch = leagues.flatMap(l => l.matches).find(match => 
            match.home.toLowerCase().includes(m.homeTeam.name.toLowerCase()) || 
            match.away.toLowerCase().includes(m.awayTeam.name.toLowerCase())
          );
          if (fullMatch) {
            setSelectedMatchDetails(fullMatch);
          }
        }} 
        onCompare={(m) => {
          setH2hMatch({ home: m.homeTeam.name, away: m.awayTeam.name });
        }}
        onSubscribe={(m) => {
          // You can also expand to let the user select teams, for now just show modal with basic info
          const fullMatch = leagues.flatMap(l => l.matches).find(match => 
            match.home.toLowerCase().includes(m.homeTeam.name.toLowerCase()) || 
            match.away.toLowerCase().includes(m.awayTeam.name.toLowerCase())
          );
          if (fullMatch) {
             setSubscriptionModalMatch(fullMatch);
          } else {
             // Mock one just to open the modal
             setSubscriptionModalMatch({
                id: m.id,
                time: m.time,
                home: m.homeTeam.name,
                away: m.awayTeam.name,
                leagueName: m.leagueName
             } as any);
          }
        }}
        onQuickBetPlace={(betData) => {
          const fakeMatch: Match = {
            id: betData.match.id,
            time: betData.match.time,
            home: betData.match.homeTeam.name,
            away: betData.match.awayTeam.name,
            hdp: betData.match.odds?.hdp || '0',
            homeOdds: betData.match.odds?.homeHdpOdds || 0.95,
            awayOdds: betData.match.odds?.awayHdpOdds || 0.95,
            ou: betData.match.odds?.ou || '2.5',
            overOdds: betData.match.odds?.overOdds || 0.95,
            underOdds: betData.match.odds?.underOdds || 0.95,
            leagueName: betData.match.leagueName
          };

          const newBet: SelectedBet = {
            matchId: betData.match.id,
            match: fakeMatch,
            type: betData.selection.includes('สูง') ? 'over' : betData.selection.includes('ต่ำ') ? 'under' : betData.selection.includes(betData.match.awayTeam.name) ? 'away' : 'home',
            odds: betData.odds,
            selection: betData.selection,
            market: betData.market
          };

          setBets(prev => [...prev.filter(b => b.matchId !== betData.match.id), newBet]);
          setStake(String(betData.stake));
          toast.success(lang === 'th' ? `เพิ่ม ${betData.selection} ลงในบิลเรียบร้อยแล้ว` : `Added ${betData.selection} to betslip`);
        }}
      />

      {/* Header */}
      <header className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-blue-500/15 dark:border-slate-800 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 h-12 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 shrink-0">
            <button 
              onClick={() => setCurrentView('main')} 
              className="flex items-center gap-2 group text-left shrink-0"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-lg flex items-center justify-center shadow-xs text-white font-black text-xs ring-1 ring-blue-400/30">
                UFA
              </div>
              <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                UFABET<span className="text-blue-500 font-medium">2027</span>
              </h1>
            </button>

            {/* Top Navigation Links - Sleek 5-Item Single-Line Bar */}
            <div className="hidden lg:flex items-center gap-1 ml-2.5 border-l border-slate-200 dark:border-slate-800 pl-2.5">
              <button
                onClick={() => { setCurrentView('main'); setActiveView('ufabet'); }}
                className={`h-7 px-2.5 rounded-md text-xs font-black transition-all inline-flex items-center gap-1 whitespace-nowrap shrink-0 border ${
                  currentView === 'main' && activeView === 'ufabet'
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-xs'
                    : 'bg-amber-400/10 text-amber-600 dark:text-amber-400 border-amber-400/30 hover:bg-amber-400/20'
                }`}
              >
                <Zap size={12} className={currentView === 'main' && activeView === 'ufabet' ? 'fill-slate-950 text-slate-950' : 'fill-amber-400 text-amber-500'} />
                <span>{lang === 'th' ? 'แทงบอลออนไลน์' : 'Online Betting'}</span>
              </button>

              <button
                onClick={() => { setCurrentView('main'); setActiveView('main'); setMatchFilter('live'); }}
                className={`h-7 px-2.5 rounded-md text-xs font-bold transition-all inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border ${
                  currentView === 'main' && activeView === 'main' && matchFilter === 'live'
                    ? 'bg-red-600 text-white border-red-500 shadow-xs'
                    : 'border-transparent text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
                <span>{lang === 'th' ? 'บอลสด' : 'Live'}</span>
              </button>

              <button
                onClick={() => { setCurrentView('main'); setActiveView('main'); setMatchFilter('today'); }}
                className={`h-7 px-2.5 rounded-md text-xs font-bold transition-all inline-flex items-center gap-1 whitespace-nowrap shrink-0 border ${
                  currentView === 'main' && activeView === 'main' && matchFilter !== 'live'
                    ? 'bg-blue-600 text-white border-blue-500 shadow-xs'
                    : 'border-transparent text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Trophy size={12} className={currentView === 'main' && activeView === 'main' && matchFilter !== 'live' ? 'text-white' : 'text-blue-500'} />
                <span>{lang === 'th' ? 'โปรแกรม' : 'Matches'}</span>
              </button>

              <button
                onClick={() => { setCurrentView('main'); setActiveView('providers'); }}
                className={`h-7 px-2.5 rounded-md text-xs font-bold transition-all inline-flex items-center gap-1 whitespace-nowrap shrink-0 border ${
                  currentView === 'main' && activeView === 'providers'
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-xs'
                    : 'border-transparent text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Layers size={12} className={currentView === 'main' && activeView === 'providers' ? 'text-white' : 'text-emerald-500'} />
                <span>{lang === 'th' ? 'ทุกค่าย' : 'Providers'}</span>
              </button>

              <button
                onClick={() => { setCurrentView('main'); setCasinoInitialProvider('all'); setActiveView('casino'); }}
                className={`h-7 px-2.5 rounded-md text-xs font-bold transition-all inline-flex items-center gap-1 whitespace-nowrap shrink-0 border ${
                  currentView === 'main' && activeView === 'casino'
                    ? 'bg-amber-400 text-slate-950 border-amber-300 font-black shadow-xs'
                    : 'border-transparent text-amber-600 dark:text-amber-400 hover:bg-amber-400/10'
                }`}
              >
                <Sparkles size={12} />
                <span>{lang === 'th' ? 'คาสิโน' : 'Casino'}</span>
              </button>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Quick Search */}
            <button
              onClick={() => setIsQuickSearchOpen(true)}
              className="hidden md:flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-500/50 shadow-xs text-xs font-bold whitespace-nowrap shrink-0"
              title="Ctrl + /"
            >
              <Search size={13} className="text-blue-600 dark:text-sky-400 shrink-0" />
              <span>{lang === 'th' ? 'ค้นหา' : 'Search'}</span>
            </button>

            {/* Language Toggle */}
            <div className="hidden sm:flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 h-8 shrink-0">
              <button 
                onClick={() => setLang('th')}
                className={`h-6 px-2 text-[10px] font-bold rounded-md transition-all whitespace-nowrap ${lang === 'th' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
              >
                TH
              </button>
              <button 
                onClick={() => setLang('en')}
                className={`h-6 px-2 text-[10px] font-bold rounded-md transition-all whitespace-nowrap ${lang === 'en' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
              >
                EN
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={handleToggleTheme}
              className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 flex items-center justify-center shrink-0"
              title={theme === 'dark' ? "สลับเป็นธีมสว่าง" : "สลับเป็นธีมมืด"}
            >
              {theme === 'dark' ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} className="text-blue-600" />}
            </button>

            {currentUser !== null ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="hidden lg:flex items-center h-8 px-2.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-mono font-bold text-xs whitespace-nowrap shrink-0">
                  {currentUser.credit.toLocaleString()} ฿
                </div>
                <button 
                  onClick={() => setShowTopUpModal(true)}
                  className="hidden sm:flex h-8 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs transition-colors items-center gap-1 shadow-xs whitespace-nowrap shrink-0"
                >
                  <Plus size={13} /> <span>{lang === 'th' ? 'เติมเงิน' : 'Deposit'}</span>
                </button>
                <button 
                  onClick={() => setShowDepositHistory(true)}
                  className="hidden md:flex h-8 px-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-lg font-bold text-xs transition-colors items-center gap-1 border border-slate-200 dark:border-slate-700 whitespace-nowrap shrink-0"
                  title={lang === 'th' ? 'ประวัติการฝากเงิน' : 'Deposit History'}
                >
                  <History size={13} className="text-blue-500" />
                  <span>{lang === 'th' ? 'ประวัติ' : 'History'}</span>
                </button>
                {(currentUser.role === 'admin' || currentUser.role === 'super_admin' || currentUser.role === 'manager' || currentUser.role === 'staff') && (
                  <button onClick={() => setCurrentView('admin')} className="h-8 px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs shadow-xs whitespace-nowrap shrink-0">
                    {lang === 'th' ? 'หลังบ้าน' : 'Admin'}
                  </button>
                )}
                <button onClick={() => setCurrentUser(null)} className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0" title={lang === 'th' ? 'ออกจากระบบ' : 'Logout'}>
                  <LogOut size={15} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <button 
                  onClick={() => { setAuthMode('login'); setShowAuthModal(true); }}
                  className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-all whitespace-nowrap shrink-0"
                >
                  {t('login')}
                </button>
                <button 
                  onClick={() => { setAuthMode('register'); setShowAuthModal(true); }}
                  className="h-8 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs transition-all shadow-xs whitespace-nowrap shrink-0"
                >
                  {t('register')}
                </button>
              </div>
            )}

            {/* Desktop Betslip Open Button */}
            <button 
              onClick={() => setIsDesktopSlipOpen(!isDesktopSlipOpen)}
              className={`hidden lg:flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold transition-all border whitespace-nowrap shrink-0 ${
                isDesktopSlipOpen 
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs' 
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100'
              } ${slipAnimation ? 'scale-105' : ''}`}
            >
              <Receipt size={14} className="shrink-0" />
              <span>{lang === 'th' ? 'บิลเดิมพัน' : 'Betslip'}</span>
              {bets.length > 0 && (
                <span className={`text-[10px] font-mono font-bold px-1.5 rounded-full ${isDesktopSlipOpen ? 'bg-white text-blue-600' : 'bg-blue-600 text-white'}`}>
                  {bets.length}
                </span>
              )}
            </button>
          </div>
        </div>
        
        {/* News & Live Events Ticker */}
        <div className="bg-[#003492] border-y border-sky-500/20 text-white overflow-hidden flex items-center h-10 px-3 gap-3 shadow-inner">
          {/* Main Label */}
          <div className="bg-blue-600 text-white font-black text-xs px-3 py-1 rounded flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-ping"></span>
            {t('newsLatest')}
          </div>

          {/* Live Events Highlight Badge */}
          <div className="hidden sm:flex items-center gap-2 bg-red-600/90 text-white px-2.5 py-0.5 rounded text-[11px] font-black shrink-0 animate-pulse">
            <span>⚽ GOAL ALERT</span>
            <span className="bg-white/20 px-1 rounded text-[10px]">LIVE</span>
          </div>

          <div className="flex-1 overflow-hidden relative h-full flex items-center group/ticker">
            <div 
              className="absolute whitespace-nowrap text-sky-100 text-xs font-bold flex items-center gap-4 animate-marquee"
              style={{ animationDuration: `${Math.max(60, (headerMatches.filter(m => m.status === 'LIVE').length + liveGoalAlerts.length) * 18)}s` }}
            >
              {liveGoalAlerts.map((alertMsg, idx) => (
                <span
                  key={`goal-alert-${idx}`}
                  className="inline-flex items-center gap-1.5 bg-red-600/90 text-white px-3 py-1 rounded-full text-xs font-black border border-yellow-300/60 shadow-xs"
                >
                  {alertMsg}
                </span>
              ))}
              {headerMatches.filter(m => m.status === 'LIVE').length > 0 ? (
                headerMatches.filter(m => m.status === 'LIVE').map(m => (
                  <button 
                    key={m.id}
                    onClick={() => {
                      const fullMatch = leagues.flatMap(l => l.matches).find(match => match.id === m.id);
                      if (fullMatch) setSelectedMatchDetails(fullMatch);
                    }}
                    className="flex items-center gap-3 bg-white/10 hover:bg-white/20 px-4 py-1.5 rounded-full transition-colors border border-sky-400/30 shadow-sm group cursor-pointer"
                  >
                    {m.hasRecentEvent === 'goal' && (
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500"></span>
                      </span>
                    )}
                    <span className="text-red-400 font-black animate-pulse text-[10px]">LIVE {m.minute}'</span>
                    <div className="flex items-center gap-1.5 text-white text-xs font-bold">
                      <TeamLogo name={m.homeTeam.name} fallbackUrl={m.homeTeam.logo} className="w-4 h-4" />
                      <span>{m.homeTeam.name}</span>
                      <span className="text-yellow-400 mx-1">{m.homeTeam.score ?? 0} - {m.awayTeam.score ?? 0}</span>
                      <span>{m.awayTeam.name}</span>
                      <TeamLogo name={m.awayTeam.name} fallbackUrl={m.awayTeam.logo} className="w-4 h-4" />
                    </div>
                    <div className="flex items-center gap-2 text-[10px] bg-black/40 px-2 py-0.5 rounded text-sky-200 ml-1">
                      <span>HDP: <span className="text-yellow-400">@{m.odds?.hdp}</span></span>
                      <span className="text-slate-400">|</span>
                      <span>O/U: <span className="text-yellow-400">@{m.odds?.ou}</span></span>
                    </div>
                    <span className="text-[10px] text-blue-300 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 ml-1">
                      <BarChart3 size={12}/> สถิติ/H2H
                    </span>
                  </button>
                ))
              ) : liveGoalAlerts.length === 0 ? (
                <span className="text-white">{tickerText}</span>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      {currentView === 'admin' && currentUser ? (
        <AdminPanel
          onBack={() => setCurrentView('main')}
          currentUser={currentUser}
          leagues={leagues}
          setSelectedTeam={setSelectedTeam}
          lang={lang}
          workspaceToolsNode={renderWorkspaceView()}
        />
      ) : (
        <main className="max-w-[1440px] mx-auto px-4 py-6 flex gap-6 pb-24 lg:pb-6 items-start">
          {/* Left Sidebar - Navigation */}
          <aside className="hidden lg:flex flex-col w-64 shrink-0 space-y-6 sticky top-24">
            {/* Menu Navigation */}
            <div className="space-y-1">
              <h3 className="text-[11px] font-black text-slate-900 dark:text-slate-200 uppercase tracking-widest px-2 mb-2">{t('menuNav')}</h3>
              {sidebarItems.map(item => {
                const isItemActive =
                  (item.id === 'ufabet' && activeView === 'ufabet') ||
                  (item.id === 'community' && activeView === 'community') ||
                  (item.id === 'casino' && activeView === 'casino') ||
                  (item.id === 'games' && activeView === 'games') ||
                  (item.id === 'analysis' && activeView === 'analysis') ||
                  (item.id === 'providers' && activeView === 'providers' && ![3, 4, 40].includes(selectedCatalogSportId)) ||
                  (item.id === 'basketball' && activeView === 'providers' && selectedCatalogSportId === 3) ||
                  (item.id === 'tennis' && activeView === 'providers' && selectedCatalogSportId === 4) ||
                  (item.id === 'esports' && activeView === 'providers' && selectedCatalogSportId === 40) ||
                  (!['ufabet', 'community', 'casino', 'games', 'analysis', 'providers', 'basketball', 'tennis', 'esports'].includes(item.id) && activeView === 'main' && activeSport === item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (item.id === 'ufabet') {
                        setCurrentView('main');
                        setActiveView('ufabet');
                      } else if (item.id === 'community') {
                        setCurrentView('main');
                        setActiveView('community');
                      } else if (item.id === 'casino') {
                        setCasinoInitialProvider('all');
                        setActiveView('casino');
                      } else if (item.id === 'games') {
                        setActiveView('games');
                      } else if (item.id === 'analysis') {
                        setActiveView('analysis');
                      } else if (item.id === 'providers') {
                        setSelectedCatalogSportId(1);
                        setActiveView('providers');
                      } else if (item.id === 'basketball') {
                        setSelectedCatalogSportId(3);
                        setActiveSport('basketball');
                        setActiveView('providers');
                      } else if (item.id === 'tennis') {
                        setSelectedCatalogSportId(4);
                        setActiveSport('tennis');
                        setActiveView('providers');
                      } else if (item.id === 'esports') {
                        setSelectedCatalogSportId(40);
                        setActiveSport('esports');
                        setActiveView('providers');
                      } else {
                        setActiveSport(item.id);
                        setActiveView('main');
                      }
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-md transition-all border ${
                      isItemActive 
                        ? 'bg-blue-600 border-blue-500 text-white font-bold shadow-md' 
                        : 'bg-white/80 dark:bg-slate-900 border-slate-200/60 dark:border-slate-800 text-slate-900 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className={isItemActive ? 'text-white' : 'text-blue-500'} style={item.id === 'football' && !isItemActive ? { color: footballIconColor } : {}}>{item.icon}</span>
                    <span className={`text-xs tracking-wide font-bold ${isItemActive ? 'text-white' : 'text-slate-900 dark:text-slate-100'}`}>{item.label}</span>
                    {item.id === 'football' && (
                      <span 
                        className="ml-auto w-2 h-2 rounded-full animate-pulse" 
                        style={{ backgroundColor: footballPulseColor, color: footballPulseColor, borderColor: footballPulseColor }}
                      ></span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Top Leagues */}
            <div className="space-y-1">
              <h3 className="text-[11px] font-black text-slate-900 dark:text-slate-200 uppercase tracking-widest px-2 mb-2">{t('topLeagues')}</h3>
              <div className="bg-white/80 dark:bg-slate-900 border border-blue-500/10 dark:border-slate-800 rounded-lg overflow-hidden shadow-xs divide-y divide-blue-500/5 dark:divide-slate-800">
                {topLeaguesList.map((league, idx) => (
                  <div
                    key={league.id}
                    onClick={() => {
                      setLeagueFilter(league.name);
                      setActiveView('main');
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs transition-all hover:bg-blue-50/70 dark:hover:bg-slate-800 text-left cursor-pointer ${
                      leagueFilter === league.name 
                        ? 'text-blue-600 dark:text-sky-400 font-black bg-blue-50/80 dark:bg-slate-800/80 border-l-4 border-blue-600' 
                        : 'text-slate-800 dark:text-slate-200 font-bold hover:translate-x-0.5'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <LeagueLogo src={league.logo} name={league.name} className="w-4 h-4 shrink-0" />
                      <span className="truncate">{league.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-mono px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold">
                        {league.count}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleFollowLeague(league.name);
                        }}
                        className={`p-1 rounded transition-transform hover:scale-110 ${
                          followedLeagues.includes(league.name)
                            ? 'text-amber-500 hover:text-amber-600'
                            : 'text-slate-300 dark:text-slate-600 hover:text-blue-500'
                        }`}
                        title={followedLeagues.includes(league.name) ? 'กำลังติดตามเตะสด' : 'ติดตามแจ้งเตือนเตะสด (Firestore)'}
                      >
                        <Bell size={12} fill={followedLeagues.includes(league.name) ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Content - Matches */}
          <div className="flex-1 space-y-4 min-w-0">
            <div className="flex items-center justify-between bg-white/85 dark:bg-slate-900 backdrop-blur-md border border-blue-500/10 dark:border-slate-800 rounded-lg p-1.5 shadow-sm overflow-x-auto touch-pan-x [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <div className="flex gap-1.5 min-w-max">
                <button 
                  onClick={() => setActiveView('main')} 
                  className={`h-8 px-3 text-xs font-black rounded-md transition-all whitespace-nowrap shrink-0 flex items-center gap-1 ${activeView === 'main' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-800 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800'}`}
                >
                  <span>🏆 {t('matches')}</span>
                </button>
                <button 
                  onClick={() => setActiveView('ufabet')} 
                  className={`h-8 px-3 text-xs font-black rounded-md transition-all whitespace-nowrap shrink-0 flex items-center gap-1 ${activeView === 'ufabet' ? 'bg-amber-400 text-slate-950 shadow-sm' : 'bg-amber-400/10 text-amber-600 dark:text-amber-400 hover:bg-amber-400/20'}`}
                >
                  <Zap size={12} className={activeView === 'ufabet' ? 'fill-slate-950' : 'fill-amber-400'} />
                  <span>{lang === 'th' ? 'แทงบอลออนไลน์' : 'Online Betting'}</span>
                </button>
                <button 
                  onClick={() => setActiveView('leagues')} 
                  className={`h-8 px-3 text-xs font-black rounded-md transition-all whitespace-nowrap shrink-0 ${activeView === 'leagues' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-800 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800'}`}
                >
                  {t('leagues')}
                </button>
                <button 
                  onClick={() => setActiveView('standings')} 
                  className={`h-8 px-3 text-xs font-black rounded-md transition-all whitespace-nowrap shrink-0 ${activeView === 'standings' && selectedLeagueForStandings?.id !== 'tha.1' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-800 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800'}`}
                >
                  {t('standings')}
                </button>
                <button 
                  onClick={() => handleSelectLeagueForStandings({ name: 'Thai League', id: 'tha.1' })} 
                  className={`h-8 px-3 text-xs font-black rounded-md transition-all whitespace-nowrap shrink-0 ${activeView === 'standings' && selectedLeagueForStandings?.id === 'tha.1' ? 'bg-emerald-600 text-white shadow-sm' : 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800'}`}
                >
                  🇹🇭 {lang === 'th' ? 'ไทยลีก' : 'Thai League'}
                </button>
                <button 
                  onClick={() => setActiveView('analysis')} 
                  className={`h-8 px-3 text-xs font-black rounded-md transition-all whitespace-nowrap shrink-0 ${activeView === 'analysis' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-800 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800'}`}
                >
                  📰 {lang === 'th' ? 'วิเคราะห์บอล' : 'Analysis'}
                </button>
                <button 
                  onClick={() => setActiveView('community')} 
                  className={`h-8 px-3 text-xs font-black rounded-md transition-all whitespace-nowrap shrink-0 flex items-center gap-1 ${activeView === 'community' ? 'bg-amber-400 text-slate-950 shadow-sm' : 'bg-amber-400/10 text-amber-700 dark:text-amber-300 hover:bg-amber-400/20'}`}
                >
                  <MessageSquare size={12} />
                  <span>{lang === 'th' ? 'คอมมูนิตี้ & เซียน 90s' : 'Community & 90s AI'}</span>
                </button>
                <button 
                  onClick={() => setActiveView('providers')} 
                  className={`h-8 px-3 text-xs font-black rounded-md transition-all whitespace-nowrap shrink-0 ${activeView === 'providers' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-800 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800'}`}
                >
                  🎯 {lang === 'th' ? 'รวมค่าย & Odds' : 'Providers & Odds'}
                </button>
                <button 
                  onClick={() => { setCasinoInitialProvider('all'); setActiveView('casino'); }} 
                  className={`h-8 px-3 text-xs font-black rounded-md transition-all whitespace-nowrap shrink-0 ${activeView === 'casino' ? 'bg-amber-400 text-slate-950 shadow-sm' : 'text-amber-600 dark:text-amber-400 hover:bg-amber-400/10'}`}
                >
                  🎰 {lang === 'th' ? 'คาสิโน & Mini' : 'Casino & Mini'}
                </button>
                <button 
                  onClick={() => setActiveView('games')} 
                  className={`h-8 px-3 text-xs font-black rounded-md transition-all whitespace-nowrap shrink-0 ${activeView === 'games' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-800 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800'}`}
                >
                  🎲 {lang === 'th' ? 'เกมพื้นบ้าน' : 'Traditional Games'}
                </button>
              </div>
            </div>

            {activeView !== 'main' ? renderView() : (
              <>
                <LiveMatchScoreboard
                  matches={liveMatches}
                  onSelect={setSelectedMatchDetails}
                  lang={lang}
                  onTeamClick={(home, away) => setH2hMatch({home, away})}
                  isLiveFilterActive={matchFilter === 'live'}
                  onToggleLiveFilter={() => setMatchFilter(prev => prev === 'live' ? 'today' : 'live')}
                />

                {/* Unified Status + Filter Toolbar Card (Precision Grid & Zero Overlap) */}
                <div className="bg-white/90 dark:bg-slate-900/95 backdrop-blur-md border border-blue-500/20 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden mb-4">
                  {/* Top Row: Status Summary + Quick Actions */}
                  <div className="px-3.5 py-2.5 border-b border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">{t('status')}:</span>
                      <span className="px-2 py-0.5 rounded-md bg-blue-500/10 dark:bg-sky-500/15 text-[11px] font-black text-blue-600 dark:text-sky-400 whitespace-nowrap">
                        {matchFilter === 'live' ? t('liveMatches') : 
                         matchFilter === 'today' ? t('todayMatches') : 
                         matchFilter === 'upcoming' ? t('upcomingSchedule') : 
                         matchFilter === 'upcoming_h2h' ? (lang === 'th' ? 'แมตช์ล่วงหน้า (H2H)' : 'Upcoming (H2H)') :
                         matchFilter === 'favorites' ? (lang === 'th' ? 'รายการโปรด' : 'Favorites') : 
                         matchFilter === 'followed' ? (lang === 'th' ? `ลีกที่ติดตาม (${followedLeagues.length})` : `Followed (${followedLeagues.length})`) : t('matchResults')}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono tabular-nums text-[11px] font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        TOTAL <span className="text-blue-600 dark:text-sky-400 font-black">{matchFilter === 'live' ? liveMatches.length : globalMatchCount}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        aria-pressed={matchFilter === 'live'}
                        onClick={() => setMatchFilter(prev => prev === 'live' ? 'today' : 'live')}
                        className={`h-7 inline-flex items-center gap-1.5 px-2.5 rounded-lg text-[11px] font-black transition-all border whitespace-nowrap ${
                          matchFilter === 'live'
                            ? 'bg-red-600 text-white border-red-500 shadow-sm'
                            : 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-600 hover:text-white'
                        }`}
                        title={lang === 'th' ? 'สลับแสดงเฉพาะคู่ที่กำลังแข่งสด (Live)' : 'Toggle ongoing Live matches'}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${matchFilter === 'live' ? 'bg-white animate-ping' : 'bg-red-500 animate-pulse'}`}></span>
                        <span>{lang === 'th' ? 'Live สด' : 'Live'}</span>
                        <span className={`font-mono tabular-nums text-[10px] px-1.5 py-0.2 rounded-full ${matchFilter === 'live' ? 'bg-black/25 text-white' : 'bg-red-600 text-white'}`}>
                          {liveMatches.length}
                        </span>
                      </button>
                      <button 
                        type="button"
                        onClick={() => setMatchFilter(prev => prev === 'upcoming_h2h' ? 'today' : 'upcoming_h2h')}
                        className={`h-7 inline-flex items-center gap-1.5 px-2.5 rounded-lg text-[11px] font-bold transition-colors border whitespace-nowrap ${
                          matchFilter === 'upcoming_h2h'
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                        title={lang === 'th' ? 'กรองเฉพาะแมตช์ที่มีข้อมูลสถิติ H2H ให้เปรียบเทียบ' : 'Filter upcoming matches with Head-to-Head data'}
                      >
                        <History size={12} className={matchFilter === 'upcoming_h2h' ? 'text-white' : 'text-blue-600 dark:text-sky-400'} />
                        <span>{lang === 'th' ? 'เปรียบเทียบ H2H' : 'Compare H2H'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleToggleGlobalGoalAlerts}
                        className={`h-7 inline-flex items-center gap-1.5 px-2.5 rounded-lg text-[11px] font-bold transition-colors border whitespace-nowrap ${
                          globalGoalAlertsEnabled
                            ? 'bg-emerald-600 text-white border-emerald-500'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {globalGoalAlertsEnabled ? <BellRing size={12} className="text-amber-200" /> : <Bell size={12} className="text-slate-400" />}
                        <span>{lang === 'th' ? (globalGoalAlertsEnabled ? 'เตือนประตู: เปิด' : 'เตือนประตู') : 'Alerts'}</span>
                      </button>
                      <button 
                        type="button"
                        onClick={() => setIsLeaguePopupOpen(true)}
                        className="h-7 inline-flex items-center gap-1.5 px-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-[11px] font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                      >
                        <Filter size={12} className="text-blue-600 dark:text-sky-400" />
                        <span>{lang === 'th' ? 'ตัวกรอง' : 'Filter'}</span>
                      </button>
                      <button 
                        type="button"
                        onClick={() => window.location.reload()}
                        className="h-7 inline-flex items-center gap-1.5 px-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-[11px] font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                      >
                        <RefreshCw size={12} className="text-blue-600 dark:text-sky-400" />
                        <span>{lang === 'th' ? 'รีเฟรช' : 'Refresh'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Bottom Row: Wrapped Segmented Filter Tabs (No horizontal clipping) */}
                  <div className="px-3.5 py-2 bg-slate-50/70 dark:bg-slate-950/40 flex flex-wrap items-center gap-1.5">
                    {[
                      { id: 'live', label: t('live'), icon: <Activity size={11} className={matchFilter === 'live' ? 'text-white' : 'text-red-500'} /> },
                      { id: 'today', label: t('today'), icon: <Clock size={11} /> },
                      { id: 'upcoming', label: t('upcoming'), icon: <Calendar size={11} /> },
                      { id: 'upcoming_h2h', label: lang === 'th' ? 'มีข้อมูล H2H' : 'H2H Ready', icon: <History size={11} /> },
                      { id: 'results', label: t('results'), icon: <CheckCircle2 size={11} /> },
                      { id: 'favorites', label: lang === 'th' ? 'โปรด' : 'Favorites', icon: <Star size={11} /> },
                      { 
                        id: 'followed', 
                        label: lang === 'th' ? `ลีกที่ติดตาม (${followedLeagues.length})` : `Followed (${followedLeagues.length})`, 
                        icon: <Bell size={11} className={followedLeagues.length > 0 ? "text-amber-400 fill-amber-400" : ""} /> 
                      }
                    ].map((view) => (
                      <button 
                        key={view.id}
                        type="button"
                        onClick={() => setMatchFilter(view.id as any)}
                        className={`h-7 px-2.5 text-[11px] font-bold rounded-lg whitespace-nowrap transition-all inline-flex items-center gap-1.5 border ${
                          matchFilter === view.id 
                            ? 'bg-blue-600 text-white border-blue-500 shadow-xs' 
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {view.icon}
                        <span>{view.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Table Header Columns (Balanced Proportional Grid) */}
                <div className="hidden md:grid md:grid-cols-[78px_minmax(220px,1fr)_136px_112px_112px_100px] gap-0 bg-[#0047cc] dark:bg-[#003492] text-white py-2 px-2.5 rounded-t-lg text-[10px] font-black tracking-wider uppercase shadow-sm select-none">
                  <div className="text-center">{t('time')}</div>
                  <div className="pl-2">{lang === 'th' ? 'คู่แข่งขัน & ราคาต่อ' : `${t('teams')} & HDP`}</div>
                  <div className="text-center">{lang === 'th' ? 'ราคาต่อรอง (ต่อ/รอง)' : 'FT. HDP'}</div>
                  <div className="text-center">{lang === 'th' ? 'สูง-ต่ำ (ประตู)' : 'FT. O/U'}</div>
                  <div className="text-center">{lang === 'th' ? 'เตะมุม (สูง-ต่ำ)' : 'CORNERS'}</div>
                  <div className="text-center">{lang === 'th' ? 'ใบเตือน' : 'CARDS'}</div>
                </div>

          {sortedLeagues.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Search size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg">{t('noResults')}</p>
            </div>
          ) : (
            sortedLeagues.map((league, lIdx) => {
              const firstMatchDate = league.matches[0]?.date;
              const prevLeagueFirstMatchDate = lIdx > 0 ? sortedLeagues[lIdx - 1].matches[0]?.date : null;
              
              const showDateHeader = matchFilter === 'upcoming' && firstMatchDate && (lIdx === 0 || firstMatchDate !== prevLeagueFirstMatchDate);
              
              let dateHeaderEl = null;
              if (showDateHeader) {
                const d = parseMatchDate(firstMatchDate);
                const weekNum = getWeekOfMonth(d);
                const dateStr = formatDateTH(firstMatchDate);
                dateHeaderEl = (
                  <div className="bg-white/60 backdrop-blur-md border border-blue-500/10 px-4 py-2.5 my-3 flex items-center gap-3 rounded-lg shadow-sm">
                    <div className="bg-blue-600 p-1.5 rounded-lg text-white">
                      <Calendar size={16} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[11px] font-bold text-blue-800 tracking-wide uppercase">
                        {lang === 'th' ? `แมตช์ประจำวันที่ ${dateStr}` : `Matches for ${dateStr}`}
                      </span>
                      {weekNum > 0 && (
                        <span className="text-[10px] font-medium text-slate-400 italic">
                          {lang === 'th' ? `(สัปดาห์ที่ ${weekNum})` : `(Week ${weekNum})`}
                        </span>
                      )}
                    </div>
                  </div>
                );
              }

              return (
                <React.Fragment key={league.id}>
                  {dateHeaderEl}
                  <div
                    data-testid="league-group"
                    className="league-group bg-white/80 dark:bg-slate-900 border border-blue-500/20 dark:border-slate-800 rounded-lg overflow-hidden shadow-sm mb-4"
                  >
                    {/* Tournament Header Bar with Custom Theme Graphics */}
                    <TournamentHeader 
                      leagueName={league.name} 
                      leagueLogo={league.logo} 
                      isFollowed={followedLeagues.includes(league.name)} 
                      onToggleFollow={() => handleToggleFollowLeague(league.name)} 
                      lang={lang} 
                    />
                    <div className="divide-y divide-blue-500/10 dark:divide-slate-800/80 bg-white/50 dark:bg-slate-900/90">
                      {league.matches.map((match, index) => {
                        const isFirstOfGroup = index === 0 || 
                          (match.home !== league.matches[index-1].home || 
                           match.away !== league.matches[index-1].away || 
                           match.time !== league.matches[index-1].time);

                        return (
                          <div
                            key={match.id}
                            data-testid="match-item"
                            data-match-href={match.sourcePath || `/match/${match.id}`}
                            className={`match-item match-card relative group hover:bg-blue-50/40 dark:hover:bg-slate-800/60 transition-colors ${match.isFinished ? 'opacity-65 grayscale-[30%]' : ''} ${!isFirstOfGroup ? 'border-t-0' : ''}`}
                          >
                            <AnimatePresence>
                              {match.score && (
                                <motion.div
                                  key={`pulse-${match.score}`}
                                  initial={{ opacity: 0.8, scale: 0.98 }}
                                  animate={{ opacity: 0, scale: 1 }}
                                  transition={{ duration: 2, ease: "easeOut" }}
                                  className="absolute inset-0 bg-yellow-400/20 border-2 border-yellow-400 rounded pointer-events-none z-20 flex items-center justify-center"
                                >
                                  <span className="bg-yellow-400 text-slate-950 px-3 py-1 rounded-full text-xs font-black shadow-lg animate-bounce">
                                    ⚽ GOAL! {match.score}
                                  </span>
                                </motion.div>
                              )}
                            </AnimatePresence>
                            {(() => {
                              const cornersOu = match.cornersOu || '9.5';
                              const cornersOverOdds = match.cornersOverOdds || Number((((parseFloat(match.overOdds as any) || 1.90) * 0.98)).toFixed(2));
                              const cornersUnderOdds = match.cornersUnderOdds || Number((((parseFloat(match.underOdds as any) || 1.90) * 0.96)).toFixed(2));
                              const { cornersHdp, cornersHomeOdds, cornersAwayOdds } = deriveCornerHandicap(match);
                              const cardsOu = match.cardsOu || '3.5';
                              const cardsOverOdds = match.cardsOverOdds || 1.88;
                              const cardsUnderOdds = match.cardsUnderOdds || 1.92;
                              const liveStats = getMatchPossessionStats(match);
                              const favSideLabel = match.isHomeFavorite
                                ? (lang === 'th' ? `เจ้าบ้านต่อ ${match.hdp}` : `Home -${match.hdp}`)
                                : match.isAwayFavorite
                                  ? (lang === 'th' ? `ทีมเยือนต่อ ${match.hdp}` : `Away -${match.hdp}`)
                                  : (lang === 'th' ? `ราคาเสมอ ${match.hdp}` : `Draw ${match.hdp}`);

                              return (
                                <>
                                  {/* --- DESKTOP VIEW (Balanced High-Density Asian Board) --- */}
                                  <div className="hidden md:grid md:grid-cols-[78px_minmax(220px,1fr)_136px_112px_112px_100px] gap-0 items-stretch relative z-10 border-b border-blue-500/10 dark:border-slate-800">
                                    {/* TIME Column */}
                                    <div className={`px-2 border-r border-blue-500/10 dark:border-slate-800 flex flex-col items-center justify-center gap-1.5 ${!isFirstOfGroup ? 'invisible h-0 py-0' : 'py-2.5'}`}>
                                      <span className="font-mono tabular-nums text-xs font-black text-slate-950 dark:text-white leading-none">
                                        {match.time}
                                      </span>
                                      {match.isLive ? (
                                        <span className="font-mono tabular-nums text-[9px] font-black bg-red-600 text-white px-1.5 py-0.2 rounded uppercase inline-flex items-center gap-1 shadow-xs animate-pulse">
                                          <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                                          {match.minute}'
                                        </span>
                                      ) : match.isFinished ? (
                                        <span className="font-mono text-[9px] font-black bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-1.5 py-0.2 rounded">FT</span>
                                      ) : (
                                        <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                          {lang === 'th' ? 'รอเตะ' : 'SCHED'}
                                        </span>
                                      )}
                                      {(match.isLive || match.isFinished) && match.score && (
                                        <span className="font-mono tabular-nums text-xs font-black px-2 py-0.5 rounded bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-sky-300">
                                          {match.score}
                                        </span>
                                      )}
                                    </div>

                                    {/* TEAMS Column */}
                                    <div className={`px-2.5 border-r border-blue-500/10 dark:border-slate-800 flex flex-col justify-center min-w-0 ${!isFirstOfGroup ? 'invisible h-0 py-0' : 'py-2'}`}>
                                      <div className="space-y-1">
                                        <div className="flex items-center justify-between gap-1.5">
                                          <div className="flex items-center gap-1.5 min-w-0">
                                            <TeamLogo name={match.home} fallbackUrl={match.homeLogo} className="w-4 h-4 shrink-0" />
                                            <button 
                                              onClick={(e) => { e.stopPropagation(); setH2hMatch({home: match.home, away: match.away}); }} 
                                              className={`text-xs truncate hover:underline text-left ${
                                                match.isHomeFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'
                                              }`}
                                            >
                                              {match.home}
                                            </button>
                                            <span className={`text-[9px] font-black px-1 py-0.2 rounded shrink-0 ${
                                              match.isHomeFavorite
                                                ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                                                : 'bg-sky-500/10 text-sky-500 dark:text-sky-300 border border-sky-400/20'
                                            }`}>
                                              {match.isHomeFavorite ? `ต่อ ${match.hdp}` : `รอง ${match.hdp}`}
                                            </span>
                                            <button 
                                              onClick={(e) => { e.stopPropagation(); toggleFavorite(match.home); }}
                                              className={`shrink-0 ${favorites.includes(match.home) ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600 hover:text-amber-400'}`}
                                            >
                                              <Star size={10} fill={favorites.includes(match.home) ? "currentColor" : "none"} />
                                            </button>
                                          </div>
                                          <MatchFormSparkline teamName={match.home} isFavorite={match.isHomeFavorite} />
                                        </div>

                                        <div className="flex items-center justify-between gap-1.5">
                                          <div className="flex items-center gap-1.5 min-w-0">
                                            <TeamLogo name={match.away} fallbackUrl={match.awayLogo} className="w-4 h-4 shrink-0" />
                                            <button 
                                              onClick={(e) => { e.stopPropagation(); setH2hMatch({home: match.home, away: match.away}); }} 
                                              className={`text-xs truncate hover:underline text-left ${
                                                match.isAwayFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'
                                              }`}
                                            >
                                              {match.away}
                                            </button>
                                            <span className={`text-[9px] font-black px-1 py-0.2 rounded shrink-0 ${
                                              match.isAwayFavorite
                                                ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                                                : 'bg-sky-500/10 text-sky-500 dark:text-sky-300 border border-sky-400/20'
                                            }`}>
                                              {match.isAwayFavorite ? `ต่อ ${match.hdp}` : `รอง ${match.hdp}`}
                                            </span>
                                            <button 
                                              onClick={(e) => { e.stopPropagation(); toggleFavorite(match.away); }}
                                              className={`shrink-0 ${favorites.includes(match.away) ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600 hover:text-amber-400'}`}
                                            >
                                              <Star size={10} fill={favorites.includes(match.away) ? "currentColor" : "none"} />
                                            </button>
                                          </div>
                                          <MatchFormSparkline teamName={match.away} isFavorite={match.isAwayFavorite} />
                                        </div>
                                      </div>

                                      {/* Mini Toolbar: Favorite Line + Live Corners + SMART TIP & Stats */}
                                      <div className="mt-1.5 pt-1 border-t border-slate-200/50 dark:border-slate-800/80 flex items-center justify-between gap-1.5 text-[10px] flex-wrap">
                                        <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                          <span className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[9px] font-black border shrink-0 ${
                                            (match.isHomeFavorite || match.isAwayFavorite)
                                              ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
                                              : 'bg-sky-500/10 text-sky-500 dark:text-sky-300 border-sky-400/20'
                                          }`}>
                                            {favSideLabel}
                                          </span>
                                          {match.isLive && (
                                            <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[9px] font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                                              <Flag size={9} />
                                              <span>{lang === 'th' ? `เตะมุม ${liveStats.homeCorners}-${liveStats.awayCorners}` : `CK ${liveStats.homeCorners}-${liveStats.awayCorners}`}</span>
                                            </span>
                                          )}
                                          <button
                                            type="button"
                                            onClick={(e) => { e.stopPropagation(); setStatsModalMatch(match); }}
                                            className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold hover:underline truncate max-w-[140px]"
                                          >
                                            <Sparkles size={10} className="text-amber-500 animate-pulse shrink-0" />
                                            <span className="truncate">TIP: {match.prediction || (match.isHomeFavorite ? match.home : match.away)}</span>
                                          </button>
                                        </div>
                                        <div className="flex items-center gap-1 shrink-0">
                                          <button
                                            type="button"
                                            onClick={(e) => { e.stopPropagation(); setExpandedStatsMatchId((prev) => prev === match.id ? null : match.id); }}
                                            className={`px-1.5 py-0.5 rounded font-bold text-[9px] flex items-center gap-0.5 transition-colors ${
                                              expandedStatsMatchId === match.id
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-600 dark:text-slate-300'
                                            }`}
                                          >
                                            <Activity size={9} /> {lang === 'th' ? 'ครองบอล' : 'Stats'}
                                          </button>
                                          <button 
                                            onClick={(e) => { e.stopPropagation(); setStatsModalMatch(match); }}
                                            className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-600 dark:text-slate-300 font-bold text-[9px] flex items-center gap-0.5"
                                          >
                                            <BarChart3 size={9} /> สถิติ
                                          </button>
                                          <button 
                                            onClick={(e) => { e.stopPropagation(); toggleSubscription(match.id); }}
                                            className={`p-1 rounded ${subscribedMatches.has(match.id) ? 'text-blue-600' : 'text-slate-400 hover:text-blue-500'}`}
                                          >
                                            <Bell size={10} fill={subscribedMatches.has(match.id) ? 'currentColor' : 'none'} />
                                          </button>
                                        </div>
                                      </div>
                                    </div>

                                    {/* 1. FT. HANDICAP Column */}
                                    <div className="p-1 grid grid-rows-2 gap-1 border-r border-blue-500/10 dark:border-slate-800">
                                      <button 
                                        onClick={() => handleBetClick(match, 'home', match.homeOdds, match.home, `HDP ${match.hdp}`)}
                                        className={`flex items-center justify-between gap-1 px-1.5 py-1 rounded border text-[10px] font-bold transition-all ${
                                          isSelected(match.id, 'home') 
                                            ? 'bg-blue-600 border-blue-500 text-white shadow-xs' 
                                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500/50'
                                        }`}
                                      >
                                        <span className={`truncate ${!isSelected(match.id, 'home') ? (match.isHomeFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold') : ''}`}>
                                          {match.isHomeFavorite ? `ต่อ ${match.hdp}` : `รอง ${match.hdp}`}
                                        </span>
                                        <OddsDisplay value={match.homeOdds} />
                                      </button>
                                      <button 
                                        onClick={() => handleBetClick(match, 'away', match.awayOdds, match.away, `HDP ${match.hdp}`)}
                                        className={`flex items-center justify-between gap-1 px-1.5 py-1 rounded border text-[10px] font-bold transition-all ${
                                          isSelected(match.id, 'away') 
                                            ? 'bg-blue-600 border-blue-500 text-white shadow-xs' 
                                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500/50'
                                        }`}
                                      >
                                        <span className={`truncate ${!isSelected(match.id, 'away') ? (match.isAwayFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold') : ''}`}>
                                          {match.isAwayFavorite ? `ต่อ ${match.hdp}` : `รอง ${match.hdp}`}
                                        </span>
                                        <OddsDisplay value={match.awayOdds} />
                                      </button>
                                    </div>

                                    {/* 2. FT. OVER/UNDER Column */}
                                    <div className="p-1 grid grid-rows-2 gap-1 border-r border-blue-500/10 dark:border-slate-800">
                                      <button 
                                        onClick={() => handleBetClick(match, 'over', match.overOdds, lang === 'th' ? `สูง ${match.ou}` : `Over ${match.ou}`, `O/U ${match.ou}`)}
                                        className={`flex items-center justify-between gap-1 px-1.5 py-1 rounded border text-[10px] font-bold transition-all ${
                                          isSelected(match.id, 'over') 
                                            ? 'bg-blue-600 border-blue-500 text-white shadow-xs' 
                                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500/50'
                                        }`}
                                      >
                                        <span>สูง {match.ou}</span>
                                        <OddsDisplay value={match.overOdds} />
                                      </button>
                                      <button 
                                        onClick={() => handleBetClick(match, 'under', match.underOdds, lang === 'th' ? `ต่ำ ${match.ou}` : `Under ${match.ou}`, `O/U ${match.ou}`)}
                                        className={`flex items-center justify-between gap-1 px-1.5 py-1 rounded border text-[10px] font-bold transition-all ${
                                          isSelected(match.id, 'under') 
                                            ? 'bg-blue-600 border-blue-500 text-white shadow-xs' 
                                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500/50'
                                        }`}
                                      >
                                        <span>ต่ำ {match.ou}</span>
                                        <OddsDisplay value={match.underOdds} />
                                      </button>
                                    </div>

                                    {/* 3. CORNERS (ลูกเตะมุม) Column */}
                                    <div className="p-1 grid grid-rows-2 gap-1 border-r border-blue-500/10 dark:border-slate-800">
                                      <button 
                                        onClick={() => handleBetClick(match, 'corner_over', cornersOverOdds, lang === 'th' ? `เตะมุม สูง ${cornersOu}` : `Corners Over ${cornersOu}`, `Corners O/U ${cornersOu}`)}
                                        className={`flex items-center justify-between gap-1 px-1.5 py-1 rounded border text-[9px] font-bold transition-all ${
                                          isSelected(match.id, 'corner_over') 
                                            ? 'bg-blue-600 border-blue-500 text-white shadow-xs' 
                                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500/50'
                                        }`}
                                        title={`ลูกเตะมุม สูง ${cornersOu}`}
                                      >
                                        <span className="truncate">มุมสูง {cornersOu}</span>
                                        <span className="font-mono tabular-nums">@{cornersOverOdds.toFixed(2)}</span>
                                      </button>
                                      <button 
                                        onClick={() => handleBetClick(match, 'corner_under', cornersUnderOdds, lang === 'th' ? `เตะมุม ต่ำ ${cornersOu}` : `Corners Under ${cornersOu}`, `Corners O/U ${cornersOu}`)}
                                        className={`flex items-center justify-between gap-1 px-1.5 py-1 rounded border text-[9px] font-bold transition-all ${
                                          isSelected(match.id, 'corner_under') 
                                            ? 'bg-blue-600 border-blue-500 text-white shadow-xs' 
                                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500/50'
                                        }`}
                                        title={`ลูกเตะมุม ต่ำ ${cornersOu}`}
                                      >
                                        <span className="truncate">มุมต่ำ {cornersOu}</span>
                                        <span className="font-mono tabular-nums">@{cornersUnderOdds.toFixed(2)}</span>
                                      </button>
                                    </div>

                                    {/* 4. CARDS (ใบเหลือง-แดง) Column */}
                                    <div className="p-1 grid grid-rows-2 gap-1">
                                      <button 
                                        onClick={() => handleBetClick(match, 'card_over', cardsOverOdds, lang === 'th' ? `ใบเตือน สูง ${cardsOu}` : `Cards Over ${cardsOu}`, `Cards O/U ${cardsOu}`)}
                                        className={`flex items-center justify-between gap-1 px-1.5 py-1 rounded border text-[9px] font-bold transition-all ${
                                          isSelected(match.id, 'card_over') 
                                            ? 'bg-blue-600 border-blue-500 text-white shadow-xs' 
                                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500/50'
                                        }`}
                                        title={`ใบเหลือง-แดง สูง ${cardsOu}`}
                                      >
                                        <span className="truncate">สูง {cardsOu}</span>
                                        <span className="font-mono tabular-nums">@{cardsOverOdds.toFixed(2)}</span>
                                      </button>
                                      <button 
                                        onClick={() => handleBetClick(match, 'card_under', cardsUnderOdds, lang === 'th' ? `ใบเตือน ต่ำ ${cardsOu}` : `Cards Under ${cardsOu}`, `Cards O/U ${cardsOu}`)}
                                        className={`flex items-center justify-between gap-1 px-1.5 py-1 rounded border text-[9px] font-bold transition-all ${
                                          isSelected(match.id, 'card_under') 
                                            ? 'bg-blue-600 border-blue-500 text-white shadow-xs' 
                                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500/50'
                                        }`}
                                        title={`ใบเหลือง-แดง ต่ำ ${cardsOu}`}
                                      >
                                        <span className="truncate">ต่ำ {cardsOu}</span>
                                        <span className="font-mono tabular-nums">@{cardsUnderOdds.toFixed(2)}</span>
                                      </button>
                                    </div>
                                  </div>

                                  {/* --- MOBILE & TABLET VIEW (Clean 2-Row Match Card + Corner HDP/O-U Toggles) --- */}
                                  <div className="md:hidden flex flex-col relative z-10 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                                    {/* Top Match Status & Quick Action Bar */}
                                    <div className="px-3 py-1.5 bg-slate-50/90 dark:bg-slate-800/50 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5 min-w-0">
                                        <span className="font-mono tabular-nums text-xs font-black text-slate-900 dark:text-white">
                                          {match.time}
                                        </span>
                                        {match.isLive ? (
                                          <span className="font-mono tabular-nums text-[10px] font-black bg-red-600 text-white px-1.5 py-0.5 rounded inline-flex items-center gap-1">
                                            <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                                            {match.minute}'
                                          </span>
                                        ) : match.isFinished ? (
                                          <span className="font-mono text-[10px] font-black bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 px-1.5 py-0.5 rounded">
                                            FT
                                          </span>
                                        ) : (
                                          <span className="text-[10px] font-bold text-slate-400">
                                            {lang === 'th' ? 'รอเตะ' : 'PRE'}
                                          </span>
                                        )}
                                        {(match.isLive || match.isFinished) && match.score && match.score !== 'VS' && (
                                          <span className="font-mono tabular-nums text-xs font-black text-blue-700 dark:text-sky-300 bg-blue-500/10 border border-blue-500/20 px-1.5 py-0.5 rounded">
                                            {match.score}
                                          </span>
                                        )}
                                      </div>

                                      <div className="flex items-center gap-1 shrink-0">
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setExpandedStatsMatchId((prev) => prev === match.id ? null : match.id);
                                          }}
                                          className={`px-2 py-1 rounded text-[10px] font-black border transition-colors inline-flex items-center gap-1 ${
                                            expandedStatsMatchId === match.id
                                              ? 'bg-blue-600 text-white border-blue-500'
                                              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                                          }`}
                                          aria-label={lang === 'th' ? 'ดูสถิติในหน้า' : 'Inline Stats'}
                                        >
                                          <Activity size={11} />
                                          <span>{lang === 'th' ? 'สถิติ' : 'Stats'}</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => { e.stopPropagation(); setStatsModalMatch(match); }}
                                          className="px-2 py-1 rounded bg-amber-400/15 text-amber-700 dark:text-amber-300 border border-amber-400/30 text-[10px] font-black"
                                        >
                                          TIP
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => { e.stopPropagation(); setH2hMatch({ home: match.home, away: match.away }); }}
                                          className="px-2 py-1 rounded bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-[10px] font-bold"
                                          aria-label="H2H"
                                        >
                                          H2H
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => { e.stopPropagation(); toggleSubscription(match.id); }}
                                          className={`p-1.5 rounded border transition-colors ${
                                            subscribedMatches.has(match.id)
                                              ? 'bg-blue-600/10 border-blue-500/30 text-blue-600 dark:text-sky-400'
                                              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                                          }`}
                                          aria-label={lang === 'th' ? 'แจ้งเตือนแมตช์' : 'Notify me'}
                                        >
                                          <Bell size={11} fill={subscribedMatches.has(match.id) ? 'currentColor' : 'none'} />
                                        </button>
                                      </div>
                                    </div>

                                    {/* Two-Row Team Stack with Crests + Form SVG Sparklines */}
                                    <div className="px-3 py-2 space-y-1.5">
                                      <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 min-w-0 flex-1">
                                          <TeamLogo name={match.home} fallbackUrl={match.homeLogo} className="w-5 h-5 shrink-0" />
                                          <span className={`text-[13px] truncate ${
                                            match.isHomeFavorite
                                              ? 'text-red-600 dark:text-red-400 font-black'
                                              : 'text-sky-600 dark:text-sky-300 font-bold'
                                          }`}>
                                            {match.home}
                                          </span>
                                          <span className={`text-[9px] font-black px-1 py-0.2 rounded shrink-0 ${
                                            match.isHomeFavorite
                                              ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                                              : 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border border-sky-400/20'
                                          }`}>
                                            {match.isHomeFavorite ? `ต่อ ${match.hdp}` : `รอง ${match.hdp}`}
                                          </span>
                                        </div>
                                        <MatchFormSparkline teamName={match.home} isFavorite={match.isHomeFavorite} />
                                      </div>

                                      <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 min-w-0 flex-1">
                                          <TeamLogo name={match.away} fallbackUrl={match.awayLogo} className="w-5 h-5 shrink-0" />
                                          <span className={`text-[13px] truncate ${
                                            match.isAwayFavorite
                                              ? 'text-red-600 dark:text-red-400 font-black'
                                              : 'text-sky-600 dark:text-sky-300 font-bold'
                                          }`}>
                                            {match.away}
                                          </span>
                                          <span className={`text-[9px] font-black px-1 py-0.2 rounded shrink-0 ${
                                            match.isAwayFavorite
                                              ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                                              : 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border border-sky-400/20'
                                          }`}>
                                            {match.isAwayFavorite ? `ต่อ ${match.hdp}` : `รอง ${match.hdp}`}
                                          </span>
                                        </div>
                                        <MatchFormSparkline teamName={match.away} isFavorite={match.isAwayFavorite} />
                                      </div>
                                    </div>

                                    {/* Meta Strip: Favorite Line + Corner Stats */}
                                    <div className="px-3 py-1 bg-slate-50/80 dark:bg-slate-950/40 border-y border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[10px]">
                                      <span className={`font-black truncate ${
                                        (match.isHomeFavorite || match.isAwayFavorite)
                                          ? 'text-red-600 dark:text-red-400'
                                          : 'text-sky-600 dark:text-sky-300'
                                      }`}>
                                        {favSideLabel}
                                      </span>
                                      <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                                        <Flag size={10} />
                                        {match.isLive
                                          ? (lang === 'th' ? `มุม ${liveStats.homeCorners}-${liveStats.awayCorners} · HDP ${cornersHdp} · O/U ${cornersOu}` : `CK ${liveStats.homeCorners}-${liveStats.awayCorners} · O/U ${cornersOu}`)
                                          : (lang === 'th' ? `เตะมุม HDP ${cornersHdp} · O/U ${cornersOu}` : `CK HDP ${cornersHdp} · O/U ${cornersOu}`)}
                                      </span>
                                    </div>

                                    {/* Primary Markets: Clean 2-Column Touch Grid (HDP | O/U) */}
                                    <div className="px-2.5 pt-2 pb-1.5 grid grid-cols-2 gap-1.5">
                                      <div className="space-y-1">
                                        <div className="text-[9px] font-black text-slate-400 uppercase px-0.5 flex items-center justify-between">
                                          <span>{lang === 'th' ? 'แฮนดิแคป' : 'FT. HDP'}</span>
                                          <span className="font-mono text-slate-600 dark:text-slate-300">{match.hdp}</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-1">
                                          <button
                                            type="button"
                                            onClick={() => handleBetClick(match, 'home', match.homeOdds, match.home, `HDP ${match.hdp}`)}
                                            className={`min-h-[40px] px-1.5 py-1 rounded-md border flex flex-col items-center justify-center transition-all active:scale-95 ${
                                              isSelected(match.id, 'home')
                                                ? 'bg-blue-600 border-blue-500 text-white shadow-xs'
                                                : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
                                            }`}
                                          >
                                            <span className={`text-[9px] truncate max-w-full ${!isSelected(match.id, 'home') ? (match.isHomeFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-600 dark:text-sky-300 font-bold') : 'text-white/90 font-bold'}`}>
                                              {match.isHomeFavorite ? `ต่อ ${match.hdp}` : `รอง ${match.hdp}`}
                                            </span>
                                            <span className="font-mono font-black text-[11px] tabular-nums">{match.homeOdds}</span>
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleBetClick(match, 'away', match.awayOdds, match.away, `HDP ${match.hdp}`)}
                                            className={`min-h-[40px] px-1.5 py-1 rounded-md border flex flex-col items-center justify-center transition-all active:scale-95 ${
                                              isSelected(match.id, 'away')
                                                ? 'bg-blue-600 border-blue-500 text-white shadow-xs'
                                                : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
                                            }`}
                                          >
                                            <span className={`text-[9px] truncate max-w-full ${!isSelected(match.id, 'away') ? (match.isAwayFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-600 dark:text-sky-300 font-bold') : 'text-white/90 font-bold'}`}>
                                              {match.isAwayFavorite ? `ต่อ ${match.hdp}` : `รอง ${match.hdp}`}
                                            </span>
                                            <span className="font-mono font-black text-[11px] tabular-nums">{match.awayOdds}</span>
                                          </button>
                                        </div>
                                      </div>

                                      <div className="space-y-1">
                                        <div className="text-[9px] font-black text-slate-400 uppercase px-0.5 flex items-center justify-between">
                                          <span>{lang === 'th' ? 'สูง / ต่ำ' : 'FT. O/U'}</span>
                                          <span className="font-mono text-slate-600 dark:text-slate-300">{match.ou}</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-1">
                                          <button
                                            type="button"
                                            onClick={() => handleBetClick(match, 'over', match.overOdds, lang === 'th' ? `สูง ${match.ou}` : `Over ${match.ou}`, `O/U ${match.ou}`)}
                                            className={`min-h-[40px] px-1.5 py-1 rounded-md border flex flex-col items-center justify-center transition-all active:scale-95 ${
                                              isSelected(match.id, 'over')
                                                ? 'bg-blue-600 border-blue-500 text-white shadow-xs'
                                                : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
                                            }`}
                                          >
                                            <span className="text-[9px] opacity-80 font-bold">สูง {match.ou}</span>
                                            <span className="font-mono font-black text-[11px] tabular-nums">{match.overOdds}</span>
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleBetClick(match, 'under', match.underOdds, lang === 'th' ? `ต่ำ ${match.ou}` : `Under ${match.ou}`, `O/U ${match.ou}`)}
                                            className={`min-h-[40px] px-1.5 py-1 rounded-md border flex flex-col items-center justify-center transition-all active:scale-95 ${
                                              isSelected(match.id, 'under')
                                                ? 'bg-blue-600 border-blue-500 text-white shadow-xs'
                                                : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
                                            }`}
                                          >
                                            <span className="text-[9px] opacity-80 font-bold">ต่ำ {match.ou}</span>
                                            <span className="font-mono font-black text-[11px] tabular-nums">{match.underOdds}</span>
                                          </button>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Quick-Select Corner Handicap & Corner Over/Under + Cards Row (Directly synced with BetSlip) */}
                                    <div className="px-2.5 pb-2.5 grid grid-cols-3 gap-1.5 text-[9px] font-bold">
                                      {/* Corner Handicap Quick Toggles */}
                                      <div className="space-y-1">
                                        <div className="text-[8px] font-black text-emerald-600 dark:text-emerald-400 uppercase px-0.5 truncate">
                                          {lang === 'th' ? `มุม HDP ${cornersHdp}` : `CK HDP ${cornersHdp}`}
                                        </div>
                                        <div className="grid grid-cols-2 gap-1">
                                          <button
                                            type="button"
                                            onClick={() => handleBetClick(match, 'corner_home', cornersHomeOdds, lang === 'th' ? `เตะมุม ${match.home} (-${cornersHdp})` : `Corners ${match.home} (-${cornersHdp})`, `Corners HDP ${cornersHdp}`)}
                                            className={`py-1 px-1 rounded border text-center transition-all active:scale-95 ${
                                              isSelected(match.id, 'corner_home')
                                                ? 'bg-emerald-600 border-emerald-500 text-white shadow-xs'
                                                : 'bg-emerald-500/5 dark:bg-slate-800/60 border-emerald-500/20 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                                            }`}
                                          >
                                            <div className="text-[8px] opacity-80 truncate">เจ้าบ้าน</div>
                                            <div className="font-mono font-black text-[10px]">{cornersHomeOdds.toFixed(2)}</div>
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleBetClick(match, 'corner_away', cornersAwayOdds, lang === 'th' ? `เตะมุม ${match.away} (+${cornersHdp})` : `Corners ${match.away} (+${cornersHdp})`, `Corners HDP ${cornersHdp}`)}
                                            className={`py-1 px-1 rounded border text-center transition-all active:scale-95 ${
                                              isSelected(match.id, 'corner_away')
                                                ? 'bg-emerald-600 border-emerald-500 text-white shadow-xs'
                                                : 'bg-emerald-500/5 dark:bg-slate-800/60 border-emerald-500/20 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                                            }`}
                                          >
                                            <div className="text-[8px] opacity-80 truncate">ทีมเยือน</div>
                                            <div className="font-mono font-black text-[10px]">{cornersAwayOdds.toFixed(2)}</div>
                                          </button>
                                        </div>
                                      </div>

                                      {/* Corner Over/Under Quick Toggles */}
                                      <div className="space-y-1">
                                        <div className="text-[8px] font-black text-blue-600 dark:text-sky-400 uppercase px-0.5 truncate">
                                          {lang === 'th' ? `มุม O/U ${cornersOu}` : `CK O/U ${cornersOu}`}
                                        </div>
                                        <div className="grid grid-cols-2 gap-1">
                                          <button
                                            type="button"
                                            onClick={() => handleBetClick(match, 'corner_over', cornersOverOdds, lang === 'th' ? `เตะมุม สูง ${cornersOu}` : `Corners Over ${cornersOu}`, `Corners O/U ${cornersOu}`)}
                                            className={`py-1 px-1 rounded border text-center transition-all active:scale-95 ${
                                              isSelected(match.id, 'corner_over')
                                                ? 'bg-blue-600 border-blue-500 text-white shadow-xs'
                                                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                                            }`}
                                          >
                                            <div className="text-[8px] opacity-80">มุมสูง</div>
                                            <div className="font-mono font-black text-[10px]">{cornersOverOdds.toFixed(2)}</div>
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleBetClick(match, 'corner_under', cornersUnderOdds, lang === 'th' ? `เตะมุม ต่ำ ${cornersOu}` : `Corners Under ${cornersOu}`, `Corners O/U ${cornersOu}`)}
                                            className={`py-1 px-1 rounded border text-center transition-all active:scale-95 ${
                                              isSelected(match.id, 'corner_under')
                                                ? 'bg-blue-600 border-blue-500 text-white shadow-xs'
                                                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                                            }`}
                                          >
                                            <div className="text-[8px] opacity-80">มุมต่ำ</div>
                                            <div className="font-mono font-black text-[10px]">{cornersUnderOdds.toFixed(2)}</div>
                                          </button>
                                        </div>
                                      </div>

                                      {/* Cards O/U Quick Toggles */}
                                      <div className="space-y-1">
                                        <div className="text-[8px] font-black text-amber-600 dark:text-amber-400 uppercase px-0.5 truncate">
                                          {lang === 'th' ? `ใบเตือน ${cardsOu}` : `Cards ${cardsOu}`}
                                        </div>
                                        <div className="grid grid-cols-2 gap-1">
                                          <button
                                            type="button"
                                            onClick={() => handleBetClick(match, 'card_over', cardsOverOdds, lang === 'th' ? `ใบเตือน สูง ${cardsOu}` : `Cards Over ${cardsOu}`, `Cards O/U ${cardsOu}`)}
                                            className={`py-1 px-1 rounded border text-center transition-all active:scale-95 ${
                                              isSelected(match.id, 'card_over')
                                                ? 'bg-amber-600 border-amber-500 text-white shadow-xs'
                                                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                                            }`}
                                          >
                                            <div className="text-[8px] opacity-80">บ.สูง</div>
                                            <div className="font-mono font-black text-[10px]">{cardsOverOdds.toFixed(2)}</div>
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleBetClick(match, 'card_under', cardsUnderOdds, lang === 'th' ? `ใบเตือน ต่ำ ${cardsOu}` : `Cards Under ${cardsOu}`, `Cards O/U ${cardsOu}`)}
                                            className={`py-1 px-1 rounded border text-center transition-all active:scale-95 ${
                                              isSelected(match.id, 'card_under')
                                                ? 'bg-amber-600 border-amber-500 text-white shadow-xs'
                                                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                                            }`}
                                          >
                                            <div className="text-[8px] opacity-80">บ.ต่ำ</div>
                                            <div className="font-mono font-black text-[10px]">{cardsUnderOdds.toFixed(2)}</div>
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </>
                              );
                            })()}

                        {/* Collapsed Stats View */}
                        <AnimatePresence>
                          {expandedStatsMatchId === match.id && (
                            <MatchPossessionMiniChart
                              match={match}
                              lang={lang}
                              onClose={() => setExpandedStatsMatchId(null)}
                              onOpenH2H={(home, away) => setH2hMatch({ home, away })}
                            />
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </React.Fragment>
          );
        })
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
              <div className="sticky top-24 w-80 max-h-[calc(100vh-120px)] flex flex-col overflow-y-auto scrollbar-hide">
                <CompactStandingsWidget 
                  favoriteLeague={favoriteLeague}
                  setFavoriteLeague={setFavoriteLeague}
                  standings={favoriteStandings}
                  loading={loadingFavoriteStandings}
                  setSearchQuery={setSearchQuery}
                  lang={lang}
                />
                <BetSlip 
                  bets={bets} 
                  removeBet={removeBet} 
                  clearAllBets={clearAllBets}
                  stake={stake} 
                  setStake={setStake}
                  betMode={betMode}
                  setBetMode={setBetMode}
                  singleStakes={singleStakes}
                  setSingleStakes={setSingleStakes}
                  slipGoalAlertsEnabled={slipGoalAlertsEnabled}
                  slipAlertMatchIds={slipAlertMatchIds}
                  onToggleSlipGoalAlerts={handleToggleSlipGoalAlerts}
                  onToggleSlipMatchAlert={handleToggleSlipMatchAlert}
                  betHistory={betHistory}
                  setBetHistory={setBetHistory}
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  hasNewFinishedBets={hasNewFinishedBets}
                  setHasNewFinishedBets={setHasNewFinishedBets}
                  notifiedMatches={notifiedMatches}
                  currentUser={currentUser}
                  setCurrentUser={setCurrentUser}
                  lang={lang}
                  onSendEmail={isWorkspaceInitialized ? sendBetReceiptEmail : undefined}
                  onRebet={handleRebet}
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
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="lg:hidden fixed bottom-0 left-0 right-0 z-[60] flex flex-col justify-end h-[90vh]"
            >
              <div className="flex justify-end p-2 pointer-events-none">
                <button onClick={() => setIsSlipOpen(false)} className="p-2 bg-white/85 backdrop-blur-md rounded-full text-slate-800 pointer-events-auto shadow-lg border border-white/50">
                  <X size={20} />
                </button>
              </div>
              <div className="pointer-events-auto flex-1 overflow-hidden pb-safe">
                <BetSlip 
                  bets={bets} 
                  removeBet={removeBet} 
                  clearAllBets={clearAllBets}
                  stake={stake} 
                  setStake={setStake}
                  betMode={betMode}
                  setBetMode={setBetMode}
                  singleStakes={singleStakes}
                  setSingleStakes={setSingleStakes}
                  slipGoalAlertsEnabled={slipGoalAlertsEnabled}
                  slipAlertMatchIds={slipAlertMatchIds}
                  onToggleSlipGoalAlerts={handleToggleSlipGoalAlerts}
                  onToggleSlipMatchAlert={handleToggleSlipMatchAlert}
                  betHistory={betHistory}
                  setBetHistory={setBetHistory}
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  hasNewFinishedBets={hasNewFinishedBets}
                  setHasNewFinishedBets={setHasNewFinishedBets}
                  notifiedMatches={notifiedMatches}
                  currentUser={currentUser}
                  setCurrentUser={setCurrentUser}
                  lang={lang}
                  onSendEmail={isWorkspaceInitialized ? sendBetReceiptEmail : undefined}
                  onRebet={handleRebet}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Quick Search Palette Modal */}
      <QuickSearchModal 
        isOpen={isQuickSearchOpen}
        onClose={() => setIsQuickSearchOpen(false)}
        leagues={leagues}
        onSelectMatch={(match) => {
          setSelectedMatchDetails(match);
        }}
        onBetClick={(match, type, odds, selection, market) => {
          const newBet: SelectedBet = {
            matchId: match.id,
            match: match,
            type: type,
            odds: odds,
            selection: selection,
            market: market
          };
          setBets(prev => {
            if (betMode === 'parlay') {
              const isHdp = type === 'home' || type === 'away';
              return [...prev.filter(b => b.matchId !== match.id || (b.type === 'home' || b.type === 'away') !== isHdp), newBet];
            }
            return [...prev.filter(b => b.matchId !== match.id), newBet];
          });
          setSingleStakes(prev => ({ ...prev, [`${match.id}__${type}`]: stake }));
          setIsDesktopSlipOpen(true);
          setIsSlipOpen(true);
          toast.success(lang === 'th' ? `เพิ่ม ${selection} เข้าสู่สลิปแล้ว` : `Added ${selection} to slip`);
        }}
        lang={lang}
      />

      {/* Match Granular Subscription Modal */}
      <MatchSubscriptionModal 
        isOpen={!!subscriptionModalMatch}
        onClose={() => setSubscriptionModalMatch(null)}
        match={subscriptionModalMatch}
        isSubscribed={subscriptionModalMatch ? subscribedMatches.has(subscriptionModalMatch.id) : false}
        currentConfig={subscriptionModalMatch ? matchAlertPreferences[subscriptionModalMatch.id] : undefined}
        onSaveConfig={handleSaveSubscriptionConfig}
        lang={lang}
      />

      {/* Match Details Modal */}
      <AnimatePresence>
        {selectedMatchDetails && (
          <MatchDetailsModal 
            match={selectedMatchDetails} 
            onClose={() => setSelectedMatchDetails(null)} 
            favorites={favorites}
            toggleFavorite={toggleFavorite}
          />
        )}
      </AnimatePresence>

        <button onClick={() => setCurrentView('main')} className="hidden" aria-hidden="true" />
      {/* Instant BetSlip flow: clicking odds adds straight to BetSlip without intermediate QuickBetModal */}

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

      {/* Deposit & Transaction History Modal */}
      <AnimatePresence>
        {showDepositHistory && currentUser && (
          <DepositHistoryModal
            isOpen={showDepositHistory}
            onClose={() => setShowDepositHistory(false)}
            userId={currentUser.id}
            lang={lang}
            onOpenDeposit={() => setShowTopUpModal(true)}
          />
        )}
      </AnimatePresence>

      {/* Match Stats & Smart Tip Modal (Popup Mode) */}
      <AnimatePresence>
        {statsModalMatch && (
          <MatchStatsAndTipModal
            isOpen={!!statsModalMatch}
            onClose={() => setStatsModalMatch(null)}
            match={statsModalMatch}
            lang={lang}
            onOpenH2H={(home, away) => setH2hMatch({ home, away })}
          />
        )}
      </AnimatePresence>

      {/* Club Profile, Squad Roster, Transfers & Player Stats Modal (365Scores Integrated) */}
      <TeamSquadModal
        teamName={selectedClubModalTeam}
        onClose={() => setSelectedClubModalTeam(null)}
        onSearchMatches={(teamName) => {
          setSearchQuery(teamName);
          setActiveView('main');
        }}
      />

      {/* Google Forms Survey & Predictions Modal */}
      <GoogleFormsModal
        isOpen={showGoogleFormsModal}
        onClose={() => setShowGoogleFormsModal(false)}
        lang={lang}
      />

      {/* Mobile Member & Secondary Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-[54]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="lg:hidden fixed bottom-16 left-0 right-0 z-[55] bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 rounded-t-2xl shadow-2xl p-4 space-y-3 max-h-[75vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-xs">
                    <User size={18} />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900 dark:text-white">
                      {currentUser ? currentUser.phone : (lang === 'th' ? 'เมนูสมาชิก & บริการเสริม' : 'Member & Services')}
                    </div>
                    <div className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {currentUser ? `${currentUser.credit.toLocaleString()} ฿` : (lang === 'th' ? 'ยังไม่ได้เข้าสู่ระบบ' : 'Guest Mode')}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {currentUser ? (
                  <>
                    <button
                      type="button"
                      onClick={() => { setMobileMenuOpen(false); setShowTopUpModal(true); }}
                      className="h-10 px-3 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center justify-center gap-1.5"
                    >
                      <Plus size={14} />
                      <span>เติมเงิน</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setMobileMenuOpen(false); setShowDepositHistory(true); }}
                      className="h-10 px-3 rounded-xl bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-sky-400 border border-blue-200 dark:border-slate-700 text-xs font-black flex items-center justify-center gap-1.5"
                    >
                      <History size={14} />
                      <span>ประวัติฝาก</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => { setMobileMenuOpen(false); setAuthMode('login'); setShowAuthModal(true); }}
                      className="h-10 px-3 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center justify-center gap-1.5"
                    >
                      <LogIn size={14} />
                      <span>เข้าสู่ระบบ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setMobileMenuOpen(false); setAuthMode('register'); setShowAuthModal(true); }}
                      className="h-10 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 text-xs font-black flex items-center justify-center gap-1.5"
                    >
                      <UserPlus size={14} />
                      <span>สมัครสมาชิก</span>
                    </button>
                  </>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); setCurrentView('main'); setActiveView('community'); }}
                  className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex flex-col items-center gap-1 text-[11px] font-bold text-amber-700 dark:text-amber-300"
                >
                  <MessageSquare size={16} className="text-amber-500" />
                  <span>{lang === 'th' ? 'แชท & เซียน 90s' : '90s Chat'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); setCurrentView('main'); setActiveView('providers'); }}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col items-center gap-1 text-[11px] font-bold text-slate-700 dark:text-slate-200"
                >
                  <Layers size={16} className="text-emerald-500" />
                  <span>รวมค่าย/Odds</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); setCurrentView('main'); setCasinoInitialProvider('all'); setActiveView('casino'); }}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col items-center gap-1 text-[11px] font-bold text-slate-700 dark:text-slate-200"
                >
                  <Sparkles size={16} className="text-amber-500" />
                  <span>คาสิโน & Mini</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); setCurrentView('main'); setActiveView('games'); }}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col items-center gap-1 text-[11px] font-bold text-slate-700 dark:text-slate-200"
                >
                  <Dices size={16} className="text-indigo-500" />
                  <span>เกมพื้นบ้าน</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); handleToggleGlobalGoalAlerts(); }}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 text-[11px] font-bold ${
                    globalGoalAlertsEnabled
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <BellRing size={16} />
                  <span>{globalGoalAlertsEnabled ? 'เตือน: เปิด' : 'เตือนประตู'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); setIsQuickSearchOpen(true); }}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col items-center gap-1 text-[11px] font-bold text-slate-700 dark:text-slate-200"
                >
                  <Search size={16} className="text-blue-500" />
                  <span>ค้นหาทีม</span>
                </button>
                {currentUser && (currentUser.role === 'admin' || currentUser.role === 'super_admin' || currentUser.role === 'manager' || currentUser.role === 'staff') ? (
                  <button
                    type="button"
                    onClick={() => { setMobileMenuOpen(false); setCurrentView('admin'); }}
                    className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 flex flex-col items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-sky-400"
                  >
                    <Activity size={16} />
                    <span>หลังบ้าน</span>
                  </button>
                ) : currentUser ? (
                  <button
                    type="button"
                    onClick={() => { setMobileMenuOpen(false); setCurrentUser(null); }}
                    className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 flex flex-col items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400"
                  >
                    <LogOut size={16} />
                    <span>ออกระบบ</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => { setMobileMenuOpen(false); handleToggleTheme(); }}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex flex-col items-center gap-1 text-[11px] font-bold text-slate-700 dark:text-slate-200"
                  >
                    <Sun size={16} className="text-amber-500" />
                    <span>ธีมสี</span>
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation - Even 5-Slot Fixed Grid */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-lg border-t border-blue-500/20 dark:border-slate-800 grid grid-cols-5 items-center h-16 px-1 pb-safe">
        <button
          type="button"
          onClick={() => { setMobileMenuOpen(false); setCurrentView('main'); setActiveView('main'); }}
          className={`flex flex-col items-center justify-center h-full gap-0.5 transition-colors ${currentView === 'main' && activeView === 'main' ? 'text-blue-600 dark:text-sky-400' : 'text-slate-500 dark:text-slate-400'}`}
        >
          <Home size={18} />
          <span className="text-[10px] font-bold leading-none">{t('home')}</span>
        </button>

        <button
          type="button"
          onClick={() => { setMobileMenuOpen(false); setCurrentView('main'); setActiveView('ufabet'); }}
          className={`flex flex-col items-center justify-center h-full gap-0.5 transition-colors ${currentView === 'main' && activeView === 'ufabet' ? 'text-amber-500' : 'text-slate-500 dark:text-slate-400'}`}
        >
          <Zap size={18} className={currentView === 'main' && activeView === 'ufabet' ? 'fill-amber-400' : ''} />
          <span className="text-[10px] font-bold leading-none">{lang === 'th' ? 'แทงบอล' : 'Betting'}</span>
        </button>

        <button
          type="button"
          onClick={() => { setMobileMenuOpen(false); setCurrentView('main'); setActiveView('analysis'); }}
          className={`flex flex-col items-center justify-center h-full gap-0.5 transition-colors ${currentView === 'main' && activeView === 'analysis' ? 'text-sky-500' : 'text-slate-500 dark:text-slate-400'}`}
        >
          <Newspaper size={18} />
          <span className="text-[10px] font-bold leading-none">{lang === 'th' ? 'วิเคราะห์' : 'Tips'}</span>
        </button>

        <button
          type="button"
          onClick={() => { setMobileMenuOpen(false); setIsSlipOpen(!isSlipOpen); }}
          className={`flex flex-col items-center justify-center h-full gap-0.5 relative transition-colors ${isSlipOpen ? 'text-blue-600 dark:text-sky-400' : 'text-slate-500 dark:text-slate-400'}`}
        >
          <div className="relative">
            <Receipt size={18} />
            {bets.length > 0 && (
              <span className="font-mono absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 bg-blue-600 text-white text-[9px] rounded-full flex items-center justify-center font-black">
                {bets.length}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold leading-none">{t('betslip')}</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className={`flex flex-col items-center justify-center h-full gap-0.5 relative transition-colors ${mobileMenuOpen ? 'text-blue-600 dark:text-sky-400' : 'text-slate-500 dark:text-slate-400'}`}
        >
          <User size={18} />
          <span className="text-[10px] font-bold leading-none truncate max-w-full px-1">
            {currentUser ? `${currentUser.credit.toLocaleString()}฿` : (lang === 'th' ? 'สมาชิก' : 'Menu')}
          </span>
        </button>
      </nav>

      <UFABETAssistant
        lang={lang}
        onOpenCommunityHub={() => {
          setCurrentView('main');
          setActiveView('community');
        }}
      />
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
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/20 rounded-xl shadow-2xl z-50 overflow-hidden"
      >
        <div className="p-4 border-b border-blue-500/10 flex justify-between items-center bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            {mode === 'login' ? <LogIn size={20} className="text-blue-500" /> : <UserPlus size={20} className="text-blue-500" />}
            {mode === 'login' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800 transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-blue-400/10 border border-blue-400/50 rounded text-blue-500 text-sm text-center">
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
              className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded p-3 text-slate-800 focus:outline-none focus:border-blue-400 transition-colors"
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
              className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded p-3 text-slate-800 focus:outline-none focus:border-blue-400 transition-colors"
              placeholder="••••••••"
            />
          </div>
          
          {mode === 'register' && (
            <div>
              <label className="block text-sm font-bold text-slate-400 mb-1">ไอดี Line <span className="text-xs text-slate-400 font-normal">(แนะนำ)</span></label>
              <input 
                type="text" 
                value={lineId}
                onChange={(e) => setLineId(e.target.value)}
                className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded p-3 text-slate-800 focus:outline-none focus:border-blue-400 transition-colors"
                placeholder="Line ID ของคุณ"
              />
            </div>
          )}
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 bg-blue-500 hover:bg-sky-700 text-slate-800 rounded font-bold transition-colors shadow-[0_0_15px_rgba(220,38,38,0.4)] disabled:opacity-50 mt-4"
          >
            {loading ? 'กำลังดำเนินการ...' : (mode === 'login' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก')}
          </button>
          
          <div className="text-center mt-4 text-sm text-slate-400">
            {mode === 'login' ? 'ยังไม่มีบัญชี? ' : 'มีบัญชีอยู่แล้ว? '}
            <button 
              type="button" 
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="text-blue-500 font-bold hover:underline"
            >
              {mode === 'login' ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}
            </button>
          </div>
        </form>
      </motion.div>
    </>
  );
}

function AdminPanel({ onBack, currentUser, leagues, setSelectedTeam, lang = 'th', workspaceToolsNode }: { onBack: () => void, currentUser: User, leagues: League[], setSelectedTeam: (team: string | null) => void, lang?: 'th' | 'en', workspaceToolsNode?: React.ReactNode }) {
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
  const [isOpenClawModalOpen, setIsOpenClawModalOpen] = useState(false);
  const [crashMonitor, setCrashMonitor] = useState<any>(null);
  const [miniMonitor, setMiniMonitor] = useState<any>(null);
  const [aiScoreMonitor, setAiScoreMonitor] = useState<any>(null);
  const [aiScoreCookieInput, setAiScoreCookieInput] = useState('');
  const [aiScoreTopicsInput, setAiScoreTopicsInput] = useState('web/match/live,football/live,match/live');
  const [aiScoreJsonInput, setAiScoreJsonInput] = useState('');
  const [showAiScoreImport, setShowAiScoreImport] = useState(false);
  const [aiScoreBusy, setAiScoreBusy] = useState(false);

  const fetchBackendEngines = async () => {
    try {
      const adminPhoneParam = currentUser?.phone ? `?adminPhone=${encodeURIComponent(currentUser.phone)}` : '';
      const [cr, mn, as] = await Promise.all([
        fetch('/api/crash/state').then((r) => (r.ok ? r.json() : null)),
        fetch('/api/mini-games/status').then((r) => (r.ok ? r.json() : null)),
        adminPhoneParam
          ? fetch(`/api/admin/aiscore/status${adminPhoneParam}`).then((r) => (r.ok ? r.json() : null))
          : Promise.resolve(null),
      ]);
      if (cr) setCrashMonitor(cr);
      if (mn) setMiniMonitor(mn);
      if (as) {
        setAiScoreMonitor(as);
        if (Array.isArray(as.topics) && as.topics.length > 0) {
          setAiScoreTopicsInput(as.topics.join(','));
        }
      }
    } catch {}
  };

  const handleAiScoreSaveConfig = async (enabledVal?: boolean) => {
    if (!currentUser?.phone) return;
    setAiScoreBusy(true);
    try {
      const res = await fetch('/api/admin/aiscore/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminPhone: currentUser.phone,
          enabled: enabledVal !== undefined ? enabledVal : aiScoreMonitor?.enabled ?? true,
          cookie: aiScoreCookieInput.trim() || undefined,
          mqttTopics: aiScoreTopicsInput,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiScoreMonitor(data.state);
        setAiScoreCookieInput('');
        toast.success('บันทึกการตั้งค่า AiScore & เชื่อมต่อ MQTT แล้ว');
      } else {
        toast.error(data.error || 'บันทึกไม่สำเร็จ');
      }
    } catch {
      toast.error('เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ');
    } finally {
      setAiScoreBusy(false);
    }
  };

  const handleAiScoreSyncNow = async () => {
    if (!currentUser?.phone) return;
    setAiScoreBusy(true);
    try {
      const res = await fetch('/api/admin/aiscore/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminPhone: currentUser.phone }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiScoreMonitor(data.state);
        if (data.restResult?.ok) {
          toast.success(`ซิงค์ AiScore สำเร็จ (${data.restResult.count || 0} คู่)`);
        } else if (data.restResult?.reason === 'cloudflare_challenge') {
          toast.info('เชื่อมต่อ MQTT สำเร็จ (ฝั่ง REST API ติด Cloudflare: ใส่ Cookie หรือ Import JSON)');
        } else {
          toast.info('อัปเดตสถานะการเชื่อมต่อ AiScore แล้ว');
        }
      }
    } catch {
      toast.error('ซิงค์ AiScore ไม่สำเร็จ');
    } finally {
      setAiScoreBusy(false);
    }
  };

  const handleAiScoreImportJson = async () => {
    if (!currentUser?.phone || !aiScoreJsonInput.trim()) return;
    setAiScoreBusy(true);
    try {
      const res = await fetch('/api/admin/aiscore/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminPhone: currentUser.phone,
          payload: aiScoreJsonInput,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiScoreMonitor(data.state);
        setAiScoreJsonInput('');
        setShowAiScoreImport(false);
        toast.success(`นำเข้าข้อมูลแมตช์ AiScore สำเร็จ ${data.imported || 0} คู่`);
      } else {
        toast.error(data.error || 'รูปแบบ JSON ไม่ถูกต้อง');
      }
    } catch {
      toast.error('นำเข้าข้อมูลไม่สำเร็จ');
    } finally {
      setAiScoreBusy(false);
    }
  };

  useEffect(() => {
    if (adminAuth && activeTab === 'settings') {
      fetchBackendEngines();
    }
  }, [adminAuth, activeTab]);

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
          <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl p-8 shadow-2xl">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-blue-400/10 rounded-2xl flex items-center justify-center border border-blue-400/20">
                <User size={32} className="text-blue-500" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 text-center mb-2">Admin Authentication</h2>
            <p className="text-slate-400 text-center mb-8 text-sm">กรุณากรอกรหัสผ่านเพื่อเข้าสู่ระบบหลังบ้าน</p>
            
            <div className="space-y-4">
              <div className="relative">
                <LogIn className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="password" 
                  value={adminPass}
                  onChange={(e) => setAdminPass(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && adminPass === 'Bankk2599++') setAdminAuth(true);
                  }}
                  className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl pl-10 pr-4 py-3 text-slate-800 focus:ring-2 focus:ring-red-500 outline-none transition-all"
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
                className="w-full py-3 bg-blue-500 hover:bg-sky-700 text-slate-800 rounded-xl font-bold transition-all shadow-lg shadow-sky-600/20"
              >
                เข้าสู่ระบบ
              </button>
              <button 
                onClick={onBack}
                className="w-full py-3 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md hover:bg-slate-100 text-slate-400 rounded-xl font-bold transition-all"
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
    <div className="min-h-screen bg-slate-950 flex text-slate-400">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border-r border-blue-500/10 transition-all duration-300 flex flex-col z-50`}>
        <div className="p-6 flex items-center gap-3 border-b border-blue-500/10">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center shrink-0">
            <Trophy size={18} className="text-slate-800" />
          </div>
          {sidebarOpen && <span className="font-bold text-slate-800 truncate">ADMIN PANEL</span>}
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {loading ? (
            <div className="flex flex-col gap-4 p-4">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-10 w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              {permissions.length === 0 && (
                <div className="p-4 text-xs text-slate-400 text-center italic bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 rounded-xl mb-4">
                  ไม่พบสิทธิ์การใช้งาน <br/>
                  กรุณาติดต่อ Super Admin
                  <button 
                    onClick={fetchData}
                    className="mt-2 w-full py-2 bg-slate-100 hover:bg-slate-600 text-slate-800 rounded-lg flex items-center justify-center gap-2"
                  >
                    <RefreshCw size={14} /> รีเฟรช
                  </button>
                </div>
              )}
              {hasPermission('dashboard') && (
                <button 
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'dashboard' ? 'bg-blue-500 text-slate-800 shadow-lg shadow-sky-600/20 border-white' : 'hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400 border-transparent'}`}
                >
                  <LayoutDashboard size={20} />
                  {sidebarOpen && <span className="font-medium">แดชบอร์ด</span>}
                </button>
              )}
              {hasPermission('users') && (
                <button 
                  onClick={() => setActiveTab('users')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'users' ? 'bg-blue-500 text-slate-800 shadow-lg shadow-sky-600/20 border-white' : 'hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400 border-transparent'}`}
                >
                  <Users size={20} />
                  {sidebarOpen && <span className="font-medium">สมาชิก</span>}
                </button>
              )}
              {hasPermission('transactions') && (
                <button 
                  onClick={() => setActiveTab('transactions')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'transactions' ? 'bg-blue-500 text-slate-800 shadow-lg shadow-sky-600/20 border-white' : 'hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400 border-transparent'}`}
                >
                  <Landmark size={20} />
                  {sidebarOpen && <span className="font-medium">ฝาก-ถอน</span>}
                  {stats.pendingTransactions > 0 && <span className="ml-auto bg-yellow-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.5 rounded-full">{stats.pendingTransactions}</span>}
                </button>
              )}
              {hasPermission('bets') && (
                <button 
                  onClick={() => setActiveTab('bets')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'bets' ? 'bg-blue-500 text-slate-800 shadow-lg shadow-sky-600/20 border-white' : 'hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400 border-transparent'}`}
                >
                  <Ticket size={20} />
                  {sidebarOpen && <span className="font-medium">บิลเดิมพัน</span>}
                  {stats.pendingBets > 0 && <span className="ml-auto bg-blue-400 text-slate-800 text-[10px] font-bold px-1.5 py-0.5 rounded-full">{stats.pendingBets}</span>}
                </button>
              )}
              {hasPermission('matches') && (
                <button 
                  onClick={() => setActiveTab('matches')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'matches' ? 'bg-blue-500 text-slate-800 shadow-lg shadow-sky-600/20 border-white' : 'hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400 border-transparent'}`}
                >
                  <Activity size={20} />
                  {sidebarOpen && <span className="font-medium">คู่แข่งขัน</span>}
                </button>
              )}
              {hasPermission('promotions') && (
                <button 
                  onClick={() => setActiveTab('promotions')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'promotions' ? 'bg-blue-500 text-slate-800 shadow-lg shadow-sky-600/20 border-white' : 'hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400 border-transparent'}`}
                >
                  <Gift size={20} />
                  {sidebarOpen && <span className="font-medium">โปรโมชั่น</span>}
                </button>
              )}
              {hasPermission('reports') && (
                <button 
                  onClick={() => setActiveTab('reports')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'reports' ? 'bg-blue-500 text-slate-800 shadow-lg shadow-sky-600/20 border-white' : 'hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400 border-transparent'}`}
                >
                  <BarChart3 size={20} />
                  {sidebarOpen && <span className="font-medium">รายงาน</span>}
                </button>
              )}
              {hasPermission('admins') && (
                <button 
                  onClick={() => setActiveTab('admins')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'admins' ? 'bg-blue-500 text-slate-800 shadow-lg shadow-sky-600/20 border-white' : 'hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400 border-transparent'}`}
                >
                  <Shield size={20} />
                  {sidebarOpen && <span className="font-medium">ผู้ดูแลระบบ</span>}
                </button>
              )}
              {hasPermission('audit') && (
                <button 
                  onClick={() => setActiveTab('audit')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'audit' ? 'bg-blue-500 text-slate-800 shadow-lg shadow-sky-600/20 border-white' : 'hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400 border-transparent'}`}
                >
                  <FileText size={20} />
                  {sidebarOpen && <span className="font-medium">Audit Log</span>}
                </button>
              )}
              {hasPermission('settings') && (
                <button 
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'settings' ? 'bg-blue-500 text-slate-800 shadow-lg shadow-sky-600/20 border-white' : 'hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400 border-transparent'}`}
                >
                  <Settings size={20} />
                  {sidebarOpen && <span className="font-medium">ตั้งค่าระบบ</span>}
                </button>
              )}
              <button 
                onClick={() => setActiveTab('marketing')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'marketing' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold shadow-lg border-amber-400' : 'hover:bg-white/60 text-slate-400 border-transparent'}`}
              >
                <Sparkles size={20} className="text-amber-400 animate-pulse" />
                {sidebarOpen && <span className="font-bold text-amber-300">ชุดการตลาด (Marketing)</span>}
              </button>
              <button 
                onClick={() => setActiveTab('google_tools')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all border-l-4 ${activeTab === 'google_tools' ? 'bg-blue-600 text-white font-bold shadow-lg border-sky-300' : 'hover:bg-white/60 text-slate-400 border-transparent'}`}
              >
                <Globe size={20} className="text-sky-400" />
                {sidebarOpen && <span className="font-bold text-slate-200">Google Tools</span>}
              </button>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-blue-500/10">
          <button 
            onClick={onBack}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400 transition-all"
          >
            <LogOut size={20} />
            {sidebarOpen && <span className="font-medium">ออกจากระบบ</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg/50 backdrop-blur-md border-b border-blue-500/10 flex items-center justify-between px-6 shrink-0">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-lg transition-colors"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-bold text-slate-800">{currentUser.phone}</div>
              <div className="text-[10px] text-blue-500 uppercase font-bold tracking-widest">Administrator</div>
            </div>
            <div className="w-10 h-10 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-full border border-blue-500/20 flex items-center justify-center">
              <User size={20} className="text-slate-400" />
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 p-6 rounded-2xl shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-500" />
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center border border-blue-500/20">
                      <Users size={24} className="text-blue-500" />
                    </div>
                  </div>
                  <div className="text-slate-400 text-sm font-medium mb-1 relative z-10">สมาชิกทั้งหมด</div>
                  <div className="text-3xl font-bold text-slate-800 relative z-10">{stats.totalMembers.toLocaleString()}</div>
                </div>

                <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 p-6 rounded-2xl shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-500" />
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center border border-green-500/20">
                      <ArrowUpRight size={24} className="text-green-500" />
                    </div>
                  </div>
                  <div className="text-slate-400 text-sm font-medium mb-1 relative z-10">ฝากวันนี้</div>
                  <div className="text-3xl font-bold text-green-500 relative z-10">+{stats.todayDeposits.toLocaleString()} ฿</div>
                </div>

                <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 p-6 rounded-2xl shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-blue-400/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-500" />
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="w-12 h-12 bg-blue-400/10 rounded-xl flex items-center justify-center border border-blue-400/20">
                      <ArrowDownLeft size={24} className="text-blue-500" />
                    </div>
                  </div>
                  <div className="text-slate-400 text-sm font-medium mb-1 relative z-10">ถอนวันนี้</div>
                  <div className="text-3xl font-bold text-blue-500 relative z-10">-{stats.todayWithdrawals.toLocaleString()} ฿</div>
                </div>

                <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 p-6 rounded-2xl shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-500" />
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="w-12 h-12 bg-yellow-500/10 rounded-xl flex items-center justify-center border border-yellow-500/20">
                      <Wallet size={24} className="text-yellow-500" />
                    </div>
                  </div>
                  <div className="text-slate-400 text-sm font-medium mb-1 relative z-10">กำไรสุทธิ</div>
                  <div className={`text-3xl font-bold relative z-10 ${stats.netProfit >= 0 ? 'text-green-500' : 'text-blue-500'}`}>
                    {stats.netProfit.toLocaleString()} ฿
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <BarChart3 size={18} className="text-blue-500" />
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

                <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-blue-500/10 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/30 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <Star size={18} className="text-yellow-500" />
                      อันดับสมาชิก Top 6
                    </h3>
                  </div>
                  <div className="divide-y divide-slate-800">
                    {stats.topMembers?.map((member: any, idx: number) => (
                      <div key={idx} className="p-4 flex items-center justify-between hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                            idx === 0 ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' :
                            idx === 1 ? 'bg-slate-300/20 text-slate-400 border border-slate-300/30' :
                            idx === 2 ? 'bg-orange-500/20 text-orange-500 border border-orange-500/30' :
                            'bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400'
                          }`}>
                            {idx + 1}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-800">{member.phone}</div>
                            <div className="text-[10px] text-slate-400 uppercase">VIP Member</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-green-500">{member.total_deposit.toLocaleString()} ฿</div>
                          <div className="text-[10px] text-slate-400 uppercase">ยอดฝากรวม</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-blue-500/10 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/30 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">บิลเดิมพัน LIVE</h3>
                    <button onClick={() => setActiveTab('bets')} className="text-xs text-blue-500 font-bold hover:underline">ดูทั้งหมด</button>
                  </div>
                  <div className="divide-y divide-slate-800">
                    {bets.slice(0, 5).map(bet => (
                      <div key={bet.id} className="p-4 flex items-center justify-between hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-full flex items-center justify-center border border-blue-500/20">
                            <Activity size={18} className="text-blue-500 animate-pulse" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-800">{bet.phone}</div>
                            <div className="text-[10px] text-slate-400">{bet.match_data?.home} vs {bet.match_data?.away}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-slate-800">{bet.stake.toLocaleString()} ฿</div>
                          <div className={`text-[10px] uppercase font-bold ${bet.odds < 0 ? 'text-blue-500' : 'text-yellow-500'}`}>@{bet.odds}</div>
                        </div>
                      </div>
                    ))}
                    {bets.length === 0 && <div className="p-8 text-center text-slate-400 text-sm">ไม่มีบิลเดิมพันที่กำลังรอผล</div>}
                  </div>
                </div>

                <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl overflow-hidden">
                  <div className="p-4 border-b border-blue-500/10 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/30 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">ธุรกรรมรอดำเนินการ</h3>
                    <button onClick={() => setActiveTab('transactions')} className="text-xs text-blue-500 font-bold hover:underline">ดูทั้งหมด</button>
                  </div>
                  <div className="divide-y divide-slate-800">
                    {transactions.filter(t => t.status === 'pending').slice(0, 5).map(tx => (
                      <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${tx.type === 'deposit' ? 'bg-green-500/10 border-green-500/20' : 'bg-blue-400/10 border-blue-400/20'}`}>
                            {tx.type === 'deposit' ? <ArrowUpRight size={18} className="text-green-500" /> : <ArrowDownLeft size={18} className="text-blue-500" />}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-800">{tx.phone}</div>
                            <div className="text-[10px] text-slate-400">{new Date(tx.created_at).toLocaleString('th-TH')}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right mr-4">
                            <div className={`text-sm font-bold ${tx.type === 'deposit' ? 'text-green-500' : 'text-blue-500'}`}>
                              {tx.amount.toLocaleString()} ฿
                            </div>
                            <div className="text-[10px] text-slate-400 uppercase">{tx.type}</div>
                          </div>
                          <button onClick={() => handleApproveTrans(tx.id)} className="p-2 bg-green-500/10 text-green-500 hover:bg-green-500 rounded-lg transition-all hover:text-slate-800">
                            <Check size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                    {transactions.filter(t => t.status === 'pending').length === 0 && (
                      <div className="p-8 text-center text-slate-400 text-sm">ไม่มีรายการรอดำเนินการ</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-2 bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg p-1 rounded-xl border border-blue-500/10">
                  {['all', 'active', 'vip', 'banned'].map(f => (
                    <button 
                      key={f}
                      onClick={() => setUserFilter(f)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all ${userFilter === f ? 'bg-blue-500 text-slate-800 shadow-lg shadow-sky-600/20' : 'text-slate-400 hover:text-slate-400'}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input 
                    type="text" 
                    placeholder="ค้นหาเบอร์โทรศัพท์..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-400">
                    <thead className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 text-slate-400 uppercase text-[10px] font-bold tracking-widest">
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
                        <tr key={user.id} className="hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/30 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-full flex items-center justify-center border border-blue-500/20 group-hover:border-blue-400/50 transition-colors">
                                <User size={18} className="text-slate-400 group-hover:text-blue-500" />
                              </div>
                              <div>
                                <div className="font-bold text-slate-800">{user.phone}</div>
                                <div className="text-[10px] text-slate-400">ID: #{user.id}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-bold text-green-500">{user.credit.toLocaleString()} ฿</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              user.status === 'banned' ? 'bg-blue-400 text-slate-800' : 
                              user.role === 'vip' ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' :
                              'bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400 border border-blue-500/20'
                            }`}>
                              {user.status === 'banned' ? 'BANNED' : user.role}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs">
                              <div className="text-green-500">ฝาก: 1,500 ฿</div>
                              <div className="text-blue-500">ถอน: 500 ฿</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-400">
                            {new Date(user.created_at).toLocaleDateString('th-TH')}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button onClick={() => fetchUserDetails(user.id)} className="p-2 hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-lg text-slate-400 hover:text-slate-800 transition-all">
                                <FileText size={16} />
                              </button>
                              {hasPermission('manage_users') && (
                                <div className="flex items-center justify-end gap-2">
                                  <button onClick={() => setAdjustingCredit(user)} className="p-2 hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-lg text-green-500 hover:text-green-400 transition-all" title="ปรับเครดิต">
                                    <CreditCard size={16} />
                                  </button>
                                  <button onClick={() => setResettingUser(user)} className="p-2 hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-lg text-blue-500 hover:text-blue-400 transition-all" title="รีเซ็ทรหัสผ่าน">
                                    <Shield size={16} />
                                  </button>
                                  <button onClick={() => handleToggleBan(user)} className={`p-2 rounded-lg transition-all ${user.status === 'banned' ? 'bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-slate-800' : 'bg-blue-400/10 text-blue-500 hover:bg-blue-400 hover:text-slate-800'}`} title={user.status === 'banned' ? 'ปลดแบน' : 'แบน'}>
                                    {user.status === 'banned' ? <CheckCircle size={16} /> : <Ban size={16} />}
                                  </button>
                                  <button onClick={() => fetchUserDetails(user.id)} className="p-2 hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-lg text-slate-400 hover:text-slate-800 transition-all" title="รายละเอียด">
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
              {/* Deposit Analytics Visualization */}
              <DepositAnalytics transactions={transactions} />

              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-2 bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg p-1 rounded-xl border border-blue-500/10">
                  {['pending', 'completed', 'rejected', 'all'].map(f => (
                    <button 
                      key={f}
                      onClick={() => setTransFilter(f)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all ${transFilter === f ? 'bg-blue-500 text-slate-800 shadow-lg shadow-sky-600/20' : 'text-slate-400 hover:text-slate-400'}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-400">
                    <thead className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 text-slate-400 uppercase text-[10px] font-bold tracking-widest">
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
                        <tr key={tx.id} className="hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/30 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-800">{tx.phone}</div>
                            <div className="text-[10px] text-slate-400">{new Date(tx.created_at).toLocaleString('th-TH')}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${tx.type === 'deposit' ? 'text-green-500 bg-green-500/10' : 'text-blue-500 bg-blue-400/10'}`}>
                              {tx.type === 'deposit' ? 'ฝากเงิน' : 'ถอนเงิน'}
                            </span>
                          </td>
                          <td className={`px-6 py-4 font-bold ${tx.type === 'deposit' ? 'text-green-500' : 'text-blue-500'}`}>
                            {tx.amount.toLocaleString()} ฿
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs">
                              <div className="text-slate-800 font-medium">{tx.method === 'bank_transfer' ? 'โอนผ่านธนาคาร' : 'QR Code'}</div>
                              <div className="text-slate-400 text-[10px]">กสิกรไทย (KBANK)</div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              tx.status === 'completed' ? 'bg-green-500/20 text-green-500' :
                              tx.status === 'rejected' ? 'bg-blue-400/20 text-blue-500' :
                              'bg-yellow-500/20 text-yellow-500'
                            }`}>
                              {tx.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-400">
                            {tx.operator_phone || '-'}
                          </td>
                          <td className="px-6 py-4 text-right">
                            {tx.status === 'pending' && hasPermission('manage_transactions') && (
                              <div className="flex items-center justify-end gap-2">
                                <button onClick={() => handleApproveTrans(tx.id)} className="p-2 bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-slate-800 rounded-lg transition-all">
                                  <Check size={16} />
                                </button>
                                <button className="p-2 bg-blue-400/10 text-blue-500 hover:bg-blue-400 hover:text-slate-800 rounded-lg transition-all">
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
                <div className="flex items-center gap-2 bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg p-1 rounded-xl border border-blue-500/10">
                  {['pending', 'won', 'lost', 'all'].map(f => (
                    <button 
                      key={f}
                      onClick={() => setBetFilter(f)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all ${betFilter === f ? 'bg-blue-500 text-slate-800 shadow-lg shadow-sky-600/20' : 'text-slate-400 hover:text-slate-400'}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-400">
                    <thead className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 text-slate-400 uppercase text-[10px] font-bold tracking-widest">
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
                        <tr key={bet.id} className="hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/30 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-800">{bet.phone}</div>
                            <div className="text-[10px] text-slate-400">{new Date(bet.created_at).toLocaleString('th-TH')}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs">
                              <div className="text-slate-800 font-bold">{bet.match_data?.home} vs {bet.match_data?.away}</div>
                              <div className="text-slate-400">{bet.match_data?.leagueName}</div>
                              <div className="text-blue-500 font-medium mt-1">เลือก: {bet.match_data?.selection} ({bet.match_data?.hdp || bet.match_data?.ou})</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-bold text-slate-800">
                            {bet.stake.toLocaleString()} ฿
                          </td>
                          <td className={`px-6 py-4 font-bold ${bet.odds < 0 ? 'text-blue-500' : 'text-yellow-500'}`}>
                            @{bet.odds}
                          </td>
                          <td className="px-6 py-4 font-bold text-green-500">
                            {bet.potential_win.toLocaleString()} ฿
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              bet.status === 'won' ? 'bg-green-500/20 text-green-500' :
                              bet.status === 'lost' ? 'bg-blue-400/20 text-blue-500' :
                              'bg-yellow-500/20 text-yellow-500'
                            }`}>
                              {bet.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            {bet.status === 'pending' && hasPermission('settle_bets') && (
                              <div className="flex items-center justify-end gap-2">
                                <button onClick={() => handleSettleBet(bet.id, 'won')} className="p-2 bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-slate-800 rounded-lg transition-all" title="ชนะ">
                                  <CheckCircle size={16} />
                                </button>
                                <button onClick={() => handleSettleBet(bet.id, 'lost')} className="p-2 bg-blue-400/10 text-blue-500 hover:bg-blue-400 hover:text-slate-800 rounded-lg transition-all" title="แพ้">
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
                <h3 className="font-bold text-slate-800 text-xl">จัดการโปรโมชั่น</h3>
                <div className="flex gap-4">
                  <select value={promoCategoryFilter} onChange={e => setPromoCategoryFilter(e.target.value)} className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-800 p-2 rounded-lg text-sm">
                    <option value="all">ทั้งหมด</option>
                    <option value="New User Bonus">New User Bonus</option>
                    <option value="Deposit Bonus">Deposit Bonus</option>
                    <option value="Turnover Bonus">Turnover Bonus</option>
                  </select>
                  <button 
                    onClick={() => { setNewPromo({ title: '', description: '', bonus_percent: 0, max_bonus: 0, turnover_req: 0 }); setShowPromoModal(true); }}
                    className="px-4 py-2 bg-blue-500 hover:bg-sky-700 text-slate-800 rounded-xl font-bold text-sm transition-all flex items-center gap-2 shadow-lg shadow-sky-600/20"
                  >
                    <Plus size={18} />
                    เพิ่มโปรโมชั่น
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {promotions.filter(p => promoCategoryFilter === 'all' || p.category === promoCategoryFilter).map(promo => (
                  <div key={promo.id} className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl overflow-hidden group hover:border-blue-400/50 transition-all">
                    <div className="h-32 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-sky-600/20 to-transparent" />
                      <div className="absolute bottom-4 left-4">
                        <h4 className="font-bold text-slate-800 text-lg">{promo.title}</h4>
                        <div className="text-xs text-blue-500 font-bold uppercase tracking-widest">Bonus {promo.bonus_percent}%</div>
                      </div>
                      <div className="absolute top-4 right-4">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${promo.status === 'active' ? 'bg-green-500 text-slate-800' : 'bg-slate-100 text-slate-400'}`}>
                          {promo.status}
                        </span>
                      </div>
                    </div>
                    <div className="p-6 space-y-4">
                      <p className="text-sm text-slate-400 line-clamp-2">{promo.description}</p>
                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 p-2 rounded-lg border border-blue-500/10">
                          <div className="text-slate-400 mb-1">โบนัสสูงสุด</div>
                          <div className="text-slate-800 font-bold">{promo.max_bonus.toLocaleString()} ฿</div>
                        </div>
                        <div className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 p-2 rounded-lg border border-blue-500/10">
                          <div className="text-slate-400 mb-1">เทิร์นโอเวอร์</div>
                          <div className="text-slate-800 font-bold">{promo.turnover_req} เท่า</div>
                        </div>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <button 
                          onClick={() => {
                            setNewPromo(promo);
                            setShowPromoModal(true);
                          }}
                          className="flex-1 py-2 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md hover:bg-slate-100 text-slate-800 rounded-lg text-xs font-bold transition-all"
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
                          className="py-2 px-3 bg-blue-400/10 text-blue-500 hover:bg-blue-400 hover:text-slate-800 rounded-lg transition-all"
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
              <form onSubmit={handleSaveSettings} className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl overflow-hidden shadow-sm">
                <div className="p-6 border-b border-blue-500/10 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/30">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Settings size={18} className="text-blue-500" />
                    ตั้งค่าระบบทั่วไป
                  </h3>
                </div>
                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">ชื่อเว็บไซต์</label>
                      <input 
                        type="text" 
                        value={settingsForm.site_name || ''}
                        onChange={(e) => setSettingsForm({...settingsForm, site_name: e.target.value})}
                        className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-red-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">ฝากขั้นต่ำ (฿)</label>
                      <input 
                        type="number" 
                        value={settingsForm.min_deposit || ''}
                        onChange={(e) => setSettingsForm({...settingsForm, min_deposit: e.target.value})}
                        className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-red-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">ถอนสูงสุดต่อครั้ง (฿)</label>
                      <input 
                        type="number" 
                        value={settingsForm.max_withdrawal || ''}
                        onChange={(e) => setSettingsForm({...settingsForm, max_withdrawal: e.target.value})}
                        className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-red-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">เครดิตเริ่มต้นสมาชิกใหม่ (฿)</label>
                      <input 
                        type="number" 
                        value={settingsForm.default_credit || ''}
                        onChange={(e) => setSettingsForm({...settingsForm, default_credit: e.target.value})}
                        className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-red-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">โหมดปิดปรับปรุง</label>
                      <div className="flex items-center gap-4 h-[50px]">
                        <button 
                          type="button"
                          onClick={() => setSettingsForm({...settingsForm, maintenance_mode: 'true'})}
                          className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${settingsForm.maintenance_mode === 'true' ? 'bg-blue-500 text-slate-800' : 'bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400'}`}
                        >
                          เปิดใช้งาน
                        </button>
                        <button 
                          type="button"
                          onClick={() => setSettingsForm({...settingsForm, maintenance_mode: 'false'})}
                          className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${settingsForm.maintenance_mode === 'false' ? 'bg-green-600 text-slate-800' : 'bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400'}`}
                        >
                          ปิดใช้งาน
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-blue-500/10 flex justify-end">
                    <button type="submit" className="px-8 py-3 bg-blue-500 hover:bg-sky-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-sky-600/20">
                      บันทึกการตั้งค่า
                    </button>
                  </div>
                </div>
              </form>

              {/* Backend Engine & API Config Cards (Strictly in Admin Dashboard) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Plane size={18} className="text-rose-400" />
                      <h4 className="font-black text-sm">Crash Background Engine (Aviator / JetX)</h4>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                      {crashMonitor?.phase?.toUpperCase() || 'RUNNING'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-300 space-y-1 font-mono">
                    <div>Round ID: #{crashMonitor?.roundId || '-'} · Multiplier: {crashMonitor?.multiplier?.toFixed?.(2) || '1.00'}x</div>
                    <div>Active Players: {crashMonitor?.activePlayers || 0} · Auto-Cashout Background Settlement: ON</div>
                  </div>
                  <button
                    type="button"
                    onClick={fetchBackendEngines}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5"
                  >
                    <RefreshCw size={12} />
                    <span>อัปเดตสถานะ Engine</span>
                  </button>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Gamepad2 size={18} className="text-amber-400" />
                      <h4 className="font-black text-sm">Mini Casino CDN &amp; Gateway Config</h4>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                      {miniMonitor?.source === 'kingmidas_live' ? 'API LIVE' : 'CONFIG VERIFIED'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-300 space-y-1 font-mono">
                    <div className="truncate">Status URI: https://gs3.ig7.kingmidasgames.net/mini-games-status</div>
                    <div>UI Settings: Mini (432×380px) / Micro (368×112px) · Lang: EN/TH/VN</div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setIsOpenClawModalOpen(true)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <Terminal size={12} />
                      <span>OpenClaw API Hub</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('google_tools')}
                      className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <ClipboardList size={12} />
                      <span>Google Forms &amp; Tools</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* AiScore Real-Time MQTT & REST Feed Bridge (Strictly in Admin Dashboard) */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Activity size={18} className="text-sky-400" />
                    <h4 className="font-black text-sm">AiScore Live Feed &amp; MQTT WebSocket Bridge</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      aiScoreMonitor?.mqttStatus === 'connected'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : aiScoreMonitor?.mqttStatus === 'connecting'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-rose-500/20 text-rose-300'
                    }`}>
                      MQTT: {(aiScoreMonitor?.mqttStatus || 'disconnected').toUpperCase()}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      aiScoreMonitor?.restStatus === 'live'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : aiScoreMonitor?.restStatus === 'cloudflare_challenge'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-slate-700 text-slate-300'
                    }`}>
                      REST: {(aiScoreMonitor?.restStatus || 'idle').toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-slate-300 space-y-1 font-mono bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                  <div className="truncate">MQTT Broker: wss://mq.aiscore.com/mqtt · RX Messages: {aiScoreMonitor?.mqttMessagesReceived || 0}</div>
                  <div className="truncate">REST API: https://api.aiscore.com/v1/web/api/matches · Synced: {aiScoreMonitor?.restMatchCount || 0} คู่</div>
                  {aiScoreMonitor?.lastError && (
                    <div className="text-amber-300 text-[11px]">Note: {aiScoreMonitor.lastError}</div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400">
                      Cloudflare Cookie (cf_clearance) {aiScoreMonitor?.hasCookie ? '· บันทึกไว้แล้ว' : ''}
                    </label>
                    <input
                      type="password"
                      value={aiScoreCookieInput}
                      onChange={(e) => setAiScoreCookieInput(e.target.value)}
                      placeholder="cf_clearance=... (ไม่บังคับ)"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400">MQTT Topics (คั่นด้วยจุลภาค)</label>
                    <input
                      type="text"
                      value={aiScoreTopicsInput}
                      onChange={(e) => setAiScoreTopicsInput(e.target.value)}
                      placeholder="web/match/live,football/live,match/live"
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 font-mono"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={aiScoreBusy}
                    onClick={() => handleAiScoreSaveConfig(true)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold"
                  >
                    บันทึก &amp; เชื่อมต่อ MQTT
                  </button>
                  <button
                    type="button"
                    disabled={aiScoreBusy}
                    onClick={handleAiScoreSyncNow}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <RefreshCw size={12} className={aiScoreBusy ? 'animate-spin' : ''} />
                    <span>ซิงค์ REST + MQTT ทันที</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAiScoreImport((v) => !v)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                  >
                    {showAiScoreImport ? 'ซ่อนช่องนำเข้า JSON' : 'นำเข้า JSON จาก DevTools'}
                  </button>
                </div>

                {showAiScoreImport && (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <label className="text-[11px] font-bold text-slate-400 block">
                      วางผลลัพธ์ JSON จาก DevTools (api.aiscore.com/v1/web/api/matches)
                    </label>
                    <textarea
                      rows={4}
                      value={aiScoreJsonInput}
                      onChange={(e) => setAiScoreJsonInput(e.target.value)}
                      placeholder='{"code":0,"data":{"matches":[...]}}'
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs font-mono text-white"
                    />
                    <button
                      type="button"
                      disabled={aiScoreBusy || !aiScoreJsonInput.trim()}
                      onClick={handleAiScoreImportJson}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-black"
                    >
                      นำเข้าแมตช์ขึ้นกระดานทันที
                    </button>
                  </div>
                )}
              </div>

              <OpenClawApiModal
                isOpen={isOpenClawModalOpen}
                onClose={() => setIsOpenClawModalOpen(false)}
                lang={lang}
              />
            </div>
          )}

          {activeTab === 'marketing' && (
            <MarketingSuite currentUser={currentUser} lang={lang} />
          )}

          {activeTab === 'google_tools' && workspaceToolsNode}

          {activeTab === 'matches' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-800 text-xl">คู่แข่งขันที่กำลังเปิดรับเดิมพัน</h3>
                <div className="flex gap-2">
                  <button className="px-4 py-2 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md hover:bg-slate-100 text-slate-800 rounded-xl font-bold text-sm transition-all flex items-center gap-2">
                    <Filter size={18} /> กรองข้อมูล
                  </button>
                  <button onClick={fetchData} className="px-4 py-2 bg-blue-500 hover:bg-sky-700 text-slate-800 rounded-xl font-bold text-sm transition-all flex items-center gap-2 shadow-lg shadow-sky-600/20">
                    <RefreshCw size={18} /> รีเฟรช
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                {leagues.map(league => (
                  <div key={league.id} className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl overflow-hidden">
                    <div className="p-4 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 border-b border-blue-500/10 flex items-center gap-3">
                      <LeagueLogo src={league.logo} name={league.name} className="w-6 h-6 shrink-0" />
                      <span className="font-bold text-slate-800">{league.name}</span>
                      <span className="ml-auto text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-400 uppercase font-bold">{league.matches.length} คู่</span>
                    </div>
                    <div className="divide-y divide-slate-800">
                      {league.matches.map(match => (
                        <div key={match.id} className="p-4 flex items-center justify-between hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/20 transition-colors">
                          <div className="flex items-center gap-6 flex-1">
                            <div className="text-xs text-slate-400 w-12">{match.time}</div>
                            <div className="flex items-center gap-4 flex-1">
                              <div className="flex items-center gap-2 flex-1 justify-end cursor-pointer hover:text-blue-500" onClick={() => setSelectedTeam(match.home)}>
                                <span className={`text-sm font-bold ${match.isHomeFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300'}`}>{match.home}</span>
                                <TeamLogo name={match.home} fallbackUrl={match.homeLogo} className="w-6 h-6" />
                              </div>
                              <div className="px-3 py-1 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded  font-bold text-yellow-500">
                                {match.isLive ? (match.score || '0-0') : 'VS'}
                              </div>
                              <div className="flex items-center gap-2 flex-1 cursor-pointer hover:text-blue-500" onClick={() => setSelectedTeam(match.away)}>
                                <TeamLogo name={match.away} fallbackUrl={match.awayLogo} className="w-6 h-6" />
                                <span className={`text-sm font-bold ${match.isAwayFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300'}`}>{match.away}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 ml-8">
                            <div className="text-right">
                              <div className="text-[10px] text-slate-400 uppercase font-bold">HDP / OU</div>
                              <div className="text-xs font-bold text-slate-800">{match.hdp} / {match.ou}</div>
                            </div>
                            <button className="p-2 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md hover:bg-slate-100 rounded-lg text-slate-400 transition-all">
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
              <h3 className="font-bold text-slate-800 text-xl">รายงานสรุปผลการดำเนินงาน</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 p-6 rounded-2xl">
                  <div className="text-slate-400 text-xs font-bold uppercase mb-4">สัดส่วนการเดิมพัน</div>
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
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-400" /> แพ้</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-yellow-500" /> รอผล</div>
                  </div>
                </div>

                <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 p-6 rounded-2xl md:col-span-2">
                  <div className="text-slate-400 text-xs font-bold uppercase mb-4">แนวโน้มกำไรรายเดือน</div>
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
                  { title: 'รายงานการเดิมพันแยกตามลีก', icon: Ticket, color: 'text-blue-500' },
                ].map((report, idx) => (
                  <button key={idx} className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 p-6 rounded-2xl hover:border-blue-400/50 transition-all text-left group flex items-center gap-6">
                    <div className={`w-14 h-14 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-xl flex items-center justify-center border border-blue-500/20 group-hover:border-blue-400/30 shrink-0`}>
                      <report.icon size={28} className={report.color} />
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 mb-1 text-lg">{report.title}</div>
                      <div className="text-sm text-slate-400">เรียกดูข้อมูลสรุปและส่งออกไฟล์ Excel/PDF สำหรับการตรวจสอบบัญชี</div>
                    </div>
                    <ChevronRight className="ml-auto text-slate-600 group-hover:text-blue-500 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'admins' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-800 text-xl">จัดการผู้ดูแลระบบและสิทธิ์การใช้งาน</h3>
                <button onClick={() => setIsAddingAdmin(true)} className="px-4 py-2 bg-blue-500 hover:bg-sky-700 text-slate-800 rounded-xl font-bold text-sm transition-all flex items-center gap-2 shadow-lg shadow-sky-600/20">
                  <Plus size={18} />
                  เพิ่ม Admin ใหม่
                </button>
              </div>
              <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-sm text-slate-400">
                  <thead className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 text-slate-400 uppercase text-[10px] font-bold tracking-widest">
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
                      <tr key={admin.id} className="hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/30 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-800">{admin.phone}</div>
                          <div className="text-[10px] text-slate-400">ID: #{admin.id}</div>
                        </td>
                        <td className="px-6 py-4">
                          <select 
                            value={admin.role}
                            onChange={(e) => handleUpdateRole(admin.id, e.target.value)}
                            disabled={admin.role === 'super_admin' && currentUser.phone !== admin.phone}
                            className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded px-2 py-1 text-xs font-bold text-slate-800 outline-none focus:ring-1 focus:ring-red-500"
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
                        <td className="px-6 py-4 text-xs text-slate-400">
                          {new Date().toLocaleDateString('th-TH')}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button className="p-2 hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-lg text-slate-400 hover:text-slate-800 transition-all">
                              <Settings size={16} />
                            </button>
                            {currentUser.role === 'super_admin' && admin.phone !== currentUser.phone && (
                              <button className="p-2 hover:bg-blue-400/10 rounded-lg text-blue-500 hover:bg-blue-400 hover:text-slate-800 transition-all">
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
            <div className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl overflow-hidden shadow-sm">
              <div className="p-4 border-b border-blue-500/10 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/30">
                <h3 className="font-bold text-slate-800">Audit Log (ประวัติการทำงานของ Admin)</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-400">
                  <thead className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 text-slate-400 uppercase text-[10px] font-bold tracking-widest">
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
                      <tr key={log.id} className="hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/30 transition-colors">
                        <td className="px-6 py-4 text-xs text-slate-400">
                          {new Date(log.created_at).toLocaleString('th-TH')}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-800">{log.admin_phone}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            log.action.includes('BAN') ? 'bg-blue-400/20 text-blue-500' : 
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
                        <td colSpan={5} className="px-6 py-12 text-center text-slate-400">ไม่พบประวัติการทำงาน</td>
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
              className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-blue-500/10 flex items-center justify-between">
                <h3 className="font-bold text-slate-800">เพิ่มผู้ดูแลระบบใหม่</h3>
                <button onClick={() => setIsAddingAdmin(false)} className="p-2 hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleAddAdmin} className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">เบอร์โทรศัพท์ (Username)</label>
                  <input 
                    type="text" 
                    value={newAdminPhone}
                    onChange={(e) => setNewAdminPhone(e.target.value)}
                    className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-red-500 transition-all"
                    placeholder="09XXXXXXXX"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">รหัสผ่าน</label>
                  <input 
                    type="password" 
                    value={newAdminPass}
                    onChange={(e) => setNewAdminPass(e.target.value)}
                    className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-red-500 transition-all"
                    placeholder="••••••••"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">บทบาท</label>
                  <select 
                    value={newAdminRole}
                    onChange={(e) => setNewAdminRole(e.target.value)}
                    className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-red-500 transition-all"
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
                    className="flex-1 py-3 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md hover:bg-slate-100 text-slate-400 rounded-xl font-bold transition-all"
                  >
                    ยกเลิก
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-blue-500 hover:bg-sky-700 text-slate-800 rounded-xl font-bold transition-all shadow-lg shadow-sky-600/20"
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
              className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-blue-500/10 flex items-center justify-between">
                <h3 className="font-bold text-slate-800">ปรับเครดิตสมาชิก</h3>
                <button onClick={() => setAdjustingCredit(null)} className="p-2 hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleUpdateCredit} className="p-6 space-y-4">
                <div className="flex items-center gap-4 p-4 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 rounded-xl border border-blue-500/20">
                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center">
                    <User size={20} className="text-slate-400" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">{adjustingCredit.phone}</div>
                    <div className="text-xs text-green-500">เครดิตปัจจุบัน: {adjustingCredit.credit.toLocaleString()} ฿</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    type="button"
                    onClick={() => setCreditType('add')}
                    className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${creditType === 'add' ? 'bg-green-600 text-slate-800 shadow-lg shadow-green-600/20' : 'bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400'}`}
                  >
                    <Plus size={18} /> เพิ่มเครดิต
                  </button>
                  <button 
                    type="button"
                    onClick={() => setCreditType('remove')}
                    className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${creditType === 'remove' ? 'bg-blue-500 text-slate-800 shadow-lg shadow-sky-600/20' : 'bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-400'}`}
                  >
                    <Minus size={18} /> ลดเครดิต
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">จำนวนเงิน (฿)</label>
                  <input 
                    type="number" 
                    value={creditAmount || ''}
                    onChange={(e) => setCreditAmount(Number(e.target.value))}
                    className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-red-500 transition-all"
                    placeholder="0.00"
                    required
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => setAdjustingCredit(null)}
                    className="flex-1 py-3 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md hover:bg-slate-100 text-slate-400 rounded-xl font-bold transition-all"
                  >
                    ยกเลิก
                  </button>
                  <button 
                    type="submit"
                    className={`flex-1 py-3 rounded-xl font-bold transition-all text-slate-800 shadow-lg ${creditType === 'add' ? 'bg-green-600 hover:bg-green-700 shadow-green-600/20' : 'bg-blue-500 hover:bg-sky-700 shadow-sky-600/20'}`}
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
              className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-blue-500/10 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-full flex items-center justify-center border border-blue-500/20">
                    <User size={24} className="text-slate-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-xl">{selectedUserDetails.user.phone}</h3>
                    <div className="text-xs text-slate-400">ID: #{selectedUserDetails.user.id} | สมัครเมื่อ: {new Date(selectedUserDetails.user.created_at).toLocaleDateString('th-TH')}</div>
                  </div>
                </div>
                <button onClick={() => setSelectedUserDetails(null)} className="p-2 hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 p-4 rounded-xl border border-blue-500/20">
                    <div className="text-slate-400 text-xs font-bold uppercase mb-1">เครดิตคงเหลือ</div>
                    <div className="text-2xl font-bold text-green-500">{selectedUserDetails.user.credit.toLocaleString()} ฿</div>
                  </div>
                  <div className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 p-4 rounded-xl border border-blue-500/20">
                    <div className="text-slate-400 text-xs font-bold uppercase mb-1">ยอดเดิมพันทั้งหมด</div>
                    <div className="text-2xl font-bold text-slate-800">{selectedUserDetails.bets.length} บิล</div>
                  </div>
                  <div className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 p-4 rounded-xl border border-blue-500/20">
                    <div className="text-slate-400 text-xs font-bold uppercase mb-1">สถานะบัญชี</div>
                    <div className={`text-2xl font-bold ${selectedUserDetails.user.status === 'banned' ? 'text-blue-500' : 'text-blue-500'}`}>
                      {selectedUserDetails.user.status.toUpperCase()}
                    </div>
                  </div>
                </div>

                {/* Tabs for Details */}
                <div className="space-y-6">
                  <div className="border-b border-blue-500/10 flex gap-8">
                    <button className="pb-4 border-b-2 border-blue-400 text-blue-500 font-bold text-sm">ประวัติการเดิมพัน</button>
                    <button className="pb-4 text-slate-400 font-bold text-sm hover:text-slate-800 transition-colors">ประวัติธุรกรรม</button>
                    <button className="pb-4 text-slate-400 font-bold text-sm hover:text-slate-800 transition-colors">โปรโมชั่น</button>
                  </div>

                  <div className="space-y-4">
                    {selectedUserDetails.bets.map((bet: any) => (
                      <div key={bet.id} className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/30 border border-blue-500/10 rounded-xl p-4 flex items-center justify-between">
                        <div>
                          <div className="text-xs text-slate-400 mb-1">{new Date(bet.created_at).toLocaleString('th-TH')}</div>
                          <div className="font-bold text-slate-800">เดิมพัน: {bet.stake.toLocaleString()} ฿ | อัตราจ่าย: <span className={bet.odds < 0 ? 'text-blue-500' : ''}>@{bet.odds}</span></div>
                        </div>
                        <div className="text-right">
                          <div className={`font-bold ${bet.status === 'win' ? 'text-green-500' : bet.status === 'loss' ? 'text-blue-500' : 'text-blue-500'}`}>
                            {bet.status === 'win' ? `ชนะ: +${bet.potential_win.toLocaleString()} ฿` : bet.status === 'loss' ? 'แพ้' : 'รอผล'}
                          </div>
                        </div>
                      </div>
                    ))}
                    {selectedUserDetails.bets.length === 0 && (
                      <div className="text-center py-8 text-slate-400">ไม่พบประวัติการเดิมพัน</div>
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
              className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-blue-500/10 flex items-center justify-between">
                <h3 className="font-bold text-slate-800">รีเซ็ทรหัสผ่าน</h3>
                <button onClick={() => setResettingUser(null)} className="p-2 hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleResetPassword} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">เบอร์โทรศัพท์</label>
                  <div className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-3 text-slate-400 font-bold">
                    {resettingUser.phone}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">รหัสผ่านใหม่</label>
                  <input 
                    type="text" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-red-500 transition-all"
                    placeholder="กรอกรหัสผ่านใหม่"
                    required
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => setResettingUser(null)}
                    className="flex-1 py-3 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md hover:bg-slate-100 text-slate-400 rounded-xl font-bold transition-all"
                  >
                    ยกเลิก
                  </button>
                  <button 
                    type="submit"
                    disabled={resetLoading}
                    className="flex-1 py-3 bg-blue-500 hover:bg-sky-700 text-slate-800 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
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
              className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-blue-500/10 flex items-center justify-between">
                <h3 className="font-bold text-slate-800">เพิ่มโปรโมชั่นใหม่</h3>
                <button onClick={() => setShowPromoModal(false)} className="p-2 hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">ชื่อโปรโมชั่น</label>
                  <input type="text" className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-2 text-slate-800 outline-none focus:ring-2 focus:ring-red-500" placeholder="เช่น โปรสมาชิกใหม่ 100%" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">รายละเอียด</label>
                  <textarea className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-2 text-slate-800 outline-none focus:ring-2 focus:ring-red-500 h-24" placeholder="รายละเอียดโปรโมชั่น..." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">โบนัส (%)</label>
                    <input type="number" className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-2 text-slate-800 outline-none focus:ring-2 focus:ring-red-500" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">เทิร์นโอเวอร์ (เท่า)</label>
                    <input type="number" className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-2 text-slate-800 outline-none focus:ring-2 focus:ring-red-500" />
                  </div>
                </div>
                <button className="w-full py-3 bg-blue-500 hover:bg-sky-700 text-slate-800 rounded-xl font-bold transition-all shadow-lg shadow-sky-600/20 mt-4">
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

// --- Compact Standings Sidebar Widget ---
function CompactStandingsWidget({ 
  favoriteLeague, 
  setFavoriteLeague, 
  standings, 
  loading,
  setSearchQuery,
  lang
}: { 
  favoriteLeague: { id: string, name: string }, 
  setFavoriteLeague: (league: { id: string, name: string }) => void, 
  standings: any[], 
  loading: boolean,
  setSearchQuery: (q: string) => void,
  lang: 'th' | 'en'
}) {
  const [showSelector, setShowSelector] = useState(false);
  const t = (key: keyof typeof TRANSLATIONS['th']) => (TRANSLATIONS[lang] as any)[key] || key;
  const popularLeagues = [
    { id: 'eng.1', name: 'English Premier League' },
    { id: 'esp.1', name: 'La Liga' },
    { id: 'ita.1', name: 'Serie A' },
    { id: 'ger.1', name: 'Bundesliga' },
    { id: 'fra.1', name: 'Ligue 1' },
    { id: 'tha.1', name: 'Thai League 1' },
  ];

  return (
    <div className="bg-white/80 dark:bg-slate-900 backdrop-blur-xl shadow-lg shadow-blue-500/5 border border-blue-500/20 dark:border-slate-800 rounded-xl p-4 text-slate-800 dark:text-slate-100 mb-4">
      <div className="flex justify-between items-center mb-3 gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Trophy size={15} className="text-yellow-500 shrink-0" />
          <span className="font-black text-xs uppercase tracking-wider text-slate-700 dark:text-slate-200 truncate">{t('top5')}</span>
          <span className="font-mono text-[9px] font-black px-1.5 py-0.5 rounded bg-blue-600/15 text-blue-600 dark:text-sky-400 shrink-0">2026/27</span>
        </div>
        <button 
          onClick={() => setShowSelector(!showSelector)}
          className="text-[11px] px-2 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-blue-600 dark:text-amber-400 rounded flex items-center gap-1 font-bold transition-colors shrink-0"
        >
          {favoriteLeague.name.replace('English ', '')} <ChevronDown size={12} />
        </button>
      </div>

      {showSelector && (
        <div className="mb-3 p-2 bg-slate-50 dark:bg-slate-800/80 rounded-lg border border-blue-500/20 space-y-1">
          <div className="text-[10px] font-bold text-slate-400 uppercase px-1">{t('selectFavLeague')}:</div>
          {popularLeagues.map(l => (
            <button
              key={l.id}
              onClick={() => {
                setFavoriteLeague(l);
                setShowSelector(false);
              }}
              className={`w-full text-left text-xs px-2 py-1 rounded transition-colors ${favoriteLeague.id === l.id ? 'bg-blue-600 text-white font-bold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'}`}
            >
              {l.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="py-6 flex justify-center">
          <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : standings.length === 0 ? (
        <div className="text-xs text-slate-400 text-center py-4">{t('noStandings')}</div>
      ) : (
        <div className="space-y-1.5">
          <div className="grid grid-cols-12 text-[10px] font-bold text-slate-400 uppercase px-2 pb-1 border-b border-blue-500/10">
            <span className="col-span-2 text-center">{t('rank')}</span>
            <span className="col-span-7">{t('team')}</span>
            <span className="col-span-3 text-right">{t('points')}</span>
          </div>
          {standings.slice(0, 5).map((team: any, idx: number) => {
            const rank = team.rank || team.position || (idx + 1);
            const teamName = team.team || team.team_name || team.name;
            const points = team.points ?? team.pts ?? 0;
            return (
              <div 
                key={idx} 
                onClick={() => setSearchQuery(teamName)}
                className="grid grid-cols-12 items-center text-xs px-2 py-1.5 rounded hover:bg-blue-50/70 dark:hover:bg-slate-800 transition-colors cursor-pointer group"
                title={`คลิกเพื่อค้นหาทีม ${teamName}`}
              >
                <span className={`font-mono tabular-nums col-span-2 text-center font-black ${rank === 1 ? 'text-amber-500' : rank <= 4 ? 'text-blue-500 dark:text-sky-400' : 'text-slate-400'}`}>
                  {rank}
                </span>
                <div className="col-span-7 flex items-center gap-2 truncate">
                  <TeamLogo name={teamName} fallbackUrl={team.logo} className="w-4 h-4 shrink-0" />
                  <span className="truncate text-slate-700 dark:text-slate-200 font-semibold group-hover:text-blue-500 transition-colors">{teamName}</span>
                </div>
                <span className="font-mono tabular-nums col-span-3 text-right font-black text-emerald-600 dark:text-emerald-400">{points}</span>
              </div>
            );
          })}
        </div>
      )}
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
  betMode,
  setBetMode,
  singleStakes,
  setSingleStakes,
  slipGoalAlertsEnabled,
  slipAlertMatchIds,
  onToggleSlipGoalAlerts,
  onToggleSlipMatchAlert,
  betHistory, 
  setBetHistory,
  activeTab,
  setActiveTab,
  hasNewFinishedBets,
  setHasNewFinishedBets,
  notifiedMatches,
  currentUser,
  setCurrentUser,
  lang,
  onSendEmail,
  onRebet
}: {
  bets: SelectedBet[],
  removeBet: (id: string, betType?: BetType) => void,
  clearAllBets: () => void,
  stake: string,
  setStake: (val: string) => void,
  betMode: BetMode,
  setBetMode: React.Dispatch<React.SetStateAction<BetMode>>,
  singleStakes: Record<string, string>,
  setSingleStakes: React.Dispatch<React.SetStateAction<Record<string, string>>>,
  slipGoalAlertsEnabled: boolean,
  slipAlertMatchIds: Set<string>,
  onToggleSlipGoalAlerts: () => void,
  onToggleSlipMatchAlert: (matchId: string) => void,
  betHistory: any[],
  setBetHistory: React.Dispatch<React.SetStateAction<any[]>>,
  activeTab: 'current' | 'history',
  setActiveTab: (tab: 'current' | 'history') => void,
  hasNewFinishedBets: boolean,
  setHasNewFinishedBets: (val: boolean) => void,
  notifiedMatches: Set<string>,
  currentUser: User | null,
  setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>,
  lang: 'th' | 'en',
  onSendEmail?: (bet: any) => void,
  onRebet?: (bets: SelectedBet[], stake?: string | number) => void
}) {
  const [showSuccess, setShowSuccess] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState<BetHistoryItem | null>(null);
  const [quickViewItem, setQuickViewItem] = useState<BetHistoryItem | null>(null);
  const [isBetsCollapsed, setIsBetsCollapsed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [retroSlipToast, setRetroSlipToast] = useState<string | null>(null);
  const retroToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [historyFilter, setHistoryFilter] = useState<'all' | 'win' | 'loss' | 'pending'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [historySearch, setHistorySearch] = useState("");
  const t = (key: keyof typeof TRANSLATIONS['th']) => (TRANSLATIONS[lang] as any)[key] || key;

  // Unified Single / Step / Mix Parlay engine: instant validation + odds recalculation when toggling modes
  const summary = useMemo(
    () => computeBetSlipSummary({ bets, betMode, stake, singleStakes }),
    [bets, betMode, stake, singleStakes]
  );

  const {
    minPicks,
    hasEnoughPicks,
    parlayBonusPct,
    totalOdds,
    totalStakeAmount,
    potentialWin,
    canPlaceBet,
    validationMessageTh,
    validationMessageEn,
  } = summary;

  const isMultiRequiredInvalid = bets.length > 0 && !hasEnoughPicks;
  const effectiveStake = totalStakeAmount;

  const triggerRetroSlipToast = (msg: string) => {
    if (retroToastTimerRef.current) clearTimeout(retroToastTimerRef.current);
    setRetroSlipToast(msg);
    retroToastTimerRef.current = setTimeout(() => {
      setRetroSlipToast(null);
    }, 3200);
  };

  useEffect(() => {
    if (!isMultiRequiredInvalid && retroSlipToast) {
      setRetroSlipToast(null);
    }
  }, [isMultiRequiredInvalid]);

  useEffect(() => {
    return () => {
      if (retroToastTimerRef.current) clearTimeout(retroToastTimerRef.current);
    };
  }, []);

  const handleModeToggle = (targetMode: BetMode) => {
    const nextMode: BetMode = targetMode === 'single' ? 'single' : betMode === targetMode ? 'single' : targetMode;
    setBetMode(nextMode);
    if (nextMode !== 'single' && bets.length > 0 && bets.length < BET_MODE_RULES[nextMode].minPicks) {
      const needed = BET_MODE_RULES[nextMode].minPicks - bets.length;
      const modeName = lang === 'th' ? BET_MODE_RULES[nextMode].labelTh : BET_MODE_RULES[nextMode].labelEn;
      triggerRetroSlipToast(
        lang === 'th'
          ? `${modeName}: เพิ่มอีก ${needed} คู่ (ขั้นต่ำ ${BET_MODE_RULES[nextMode].minPicks} คู่)`
          : `${modeName}: Add ${needed} more pick${needed > 1 ? 's' : ''} (min ${BET_MODE_RULES[nextMode].minPicks})`
      );
    } else {
      setRetroSlipToast(null);
    }
    if (nextMode === 'single' && bets.length > 0) {
      setSingleStakes((prev) => {
        const updated = { ...prev };
        bets.forEach((b) => {
          const k = `${b.matchId}__${b.type}`;
          if (!updated[k]) updated[k] = stake || '100';
        });
        return updated;
      });
    }
  };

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
    
    // Search Filter
    const q = historySearch.toLowerCase();
    const matchesSearch = !historySearch || (
      item.id.toLowerCase().includes(q) ||
      (item.bets && item.bets.some((b: any) => 
        b.match.home.toLowerCase().includes(q) || 
        b.match.away.toLowerCase().includes(q) ||
        b.selection.toLowerCase().includes(q)
      )) ||
      (item.date && item.date.toLowerCase().includes(q))
    );

    // Parse date from "DD/MM/YYYY HH:mm:ss" or ISO string
    const dateStr = item.date || item.created_at;
    if (!dateStr) return matchesStatus && matchesSearch;

    let itemDate: Date;
    if (dateStr.includes('/')) {
      const dateParts = dateStr.split(' ')[0].split('/');
      itemDate = new Date(`${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`);
    } else {
      itemDate = new Date(dateStr);
    }
    
    const matchesStartDate = !startDate || itemDate >= new Date(startDate);
    const matchesEndDate = !endDate || itemDate <= new Date(endDate);
    
    return matchesStatus && matchesSearch && matchesStartDate && matchesEndDate;
  });

  const handleSubmit = async () => {
    if (!currentUser) {
      toast.error(t('loginRequired'));
      return;
    }

    if (isMultiRequiredInvalid) {
      const msg = lang === 'th'
        ? (validationMessageTh || `กรุณาเลือกอย่างน้อย ${minPicks} คู่`)
        : (validationMessageEn || `Select at least ${minPicks} picks`);
      triggerRetroSlipToast(msg);
      toast.error(msg, { id: 'betslip-multi-req' });
      return;
    }

    setLoading(true);
    try {
      const serializedBets = bets.map(b => ({
        matchId: b.matchId,
        type: b.type,
        odds: b.odds,
        selection: b.selection,
        market: b.market,
        betMode,
        match: {
          home: b.match.home,
          away: b.match.away
        }
      }));

      const singleBetsPayload = betMode === 'single'
        ? bets.map((b, idx) => {
            const key = `${b.matchId}__${b.type}`;
            const s = Math.max(0, parseFloat(singleStakes[key] ?? stake ?? "0") || 0);
            const win = b.odds > 0 ? s * (1 + b.odds) : s + (s * Math.abs(b.odds));
            return {
              bet: serializedBets[idx],
              stake: s,
              odds: b.odds,
              potentialWin: Number(win.toFixed(2))
            };
          }).filter(sb => sb.stake > 0)
        : undefined;

      const res = await fetch('/api/bets/place', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          betMode,
          bets: serializedBets,
          singleBets: singleBetsPayload,
          stake: effectiveStake,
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
        toast.error(data.error || t('errorOccurred'));
      }
    } catch (err) {
      toast.error("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="bg-white/80 backdrop-blur-2xl text-slate-900 rounded-t-3xl md:rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/60 relative pt-6 pb-6 px-5 flex flex-col h-full overflow-hidden"
    >
      {/* Decorative Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
      
      {/* Success Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="absolute inset-0 z-50 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center"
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
                {betMode === 'single' ? 'ยืนยันบิลบอลเต็ง' : betMode === 'parlay' ? 'ยืนยันมิกพาร์เลย์' : 'ยืนยันบิลบอลสเต็ป'}
              </h3>
              <div className="space-y-3 mb-6 text-sm text-slate-600">
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span>ประเภทบิล:</span>
                  <span className="font-bold text-blue-700">
                    {betMode === 'single' ? `บอลเต็ง (${bets.length} บิล)` : betMode === 'parlay' ? `มิกพาร์เลย์ ${bets.length} คู่` : `บอลสเต็ป ${bets.length} คู่`}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span>Total Odds:</span>
                  <span className="font-mono font-bold text-slate-800">@{totalOdds}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span>Stake:</span>
                  <span className="font-mono font-bold text-slate-800">{effectiveStake.toLocaleString()} ฿</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="font-bold text-slate-800">Potential Win:</span>
                  <span className="font-mono font-bold text-green-600 text-lg">{potentialWin} ฿</span>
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
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded transition-colors"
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
            className={`flex-1 py-1 text-xs font-bold rounded border border-slate-400 transition-colors ${activeTab === 'current' ? 'bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-800' : 'bg-transparent text-slate-700 hover:bg-slate-200'}`}
          >
            บิลปัจจุบัน
          </button>
          <button 
            onClick={() => { setActiveTab('history'); setSelectedHistory(null); setHasNewFinishedBets(false); }} 
            className={`flex-1 py-1 text-xs font-bold rounded border transition-colors relative ${activeTab === 'history' ? 'bg-white shadow-sm border-blue-500/30 text-blue-500' : 'bg-transparent text-slate-500 border-transparent hover:bg-white/50'}`}
          >
            My Betslip ({betHistory?.length || 0})
            {hasNewFinishedBets && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white animate-pulse shadow-sm"></span>
            )}
          </button>
        </div>

        <div className="flex-1 pr-1 overflow-y-auto scrollbar-hide">
          {activeTab === 'history' && !selectedHistory && (
            <div className="mb-4 px-1 space-y-4">
              {/* Win/Loss Summary Chart */}
              <div className="bg-white/60 rounded-xl border border-blue-500/10 p-4 shadow-sm">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">สรุปผลการเดิมพัน</h4>
                <div className="h-40 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'ชนะ (Won)', value: betHistory?.filter((h: any) => h.status === 'won').length || 0 },
                          { name: 'แพ้ (Lost)', value: betHistory?.filter((h: any) => h.status === 'lost').length || 0 },
                          { name: 'รอผล (Pending)', value: betHistory?.filter((h: any) => h.status === 'pending').length || 0 }
                        ].map(d => ({ ...d, value: d.value || 0.1 }))} // Small value for visibility if 0
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={60}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        <Cell key="win" fill="#10b981" />
                        <Cell key="loss" fill="#ef4444" />
                        <Cell key="pending" fill="#3b82f6" />
                      </Pie>
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-col gap-1 ml-4 shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                      <span className="text-[10px] font-bold text-slate-600">ชนะ: {betHistory?.filter((h: any) => h.status === 'won').length || 0}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500"></div>
                      <span className="text-[10px] font-bold text-slate-600">แพ้: {betHistory?.filter((h: any) => h.status === 'lost').length || 0}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      <span className="text-[10px] font-bold text-slate-600">รอผล: {betHistory?.filter((h: any) => h.status === 'pending').length || 0}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input 
                  type="text" 
                  placeholder={lang === 'th' ? "ค้นหาประวัติ..." : "Search history..."}
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 pl-8 pr-4 text-[10px] focus:outline-none focus:border-blue-400 transition-all"
                />
              </div>
            </div>
          )}
          {activeTab === 'current' ? (
            <>
              {/* Unified Mode Selector (Single min 1 / Step min 2 / Mix Parlay min 3) + Real-Time Web Notification Goal Alert Toggle */}
              <div className="mb-3 space-y-2">
                <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  {([
                    { id: 'single' as const, icon: <Ticket size={12} /> },
                    { id: 'step' as const, icon: <Layers size={12} /> },
                    { id: 'parlay' as const, icon: <Sparkles size={12} /> },
                  ]).map(m => {
                    const rule = BET_MODE_RULES[m.id];
                    const isActive = betMode === m.id;
                    const label = lang === 'th' ? rule.labelTh : rule.labelEn;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleModeToggle(m.id)}
                        title={
                          m.id !== 'single' && isActive
                            ? (lang === 'th' ? 'คลิกอีกครั้งเพื่อกลับไปแทงบอลเต็ง' : 'Click again to switch back to Single')
                            : (lang === 'th' ? rule.descriptionTh : rule.descriptionEn)
                        }
                        className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-lg text-[10px] font-black transition-all whitespace-nowrap ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'text-slate-600 hover:bg-white'
                        }`}
                      >
                        {m.icon}
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Real-Time Goal Alerts Toggle via Web Notifications API + WebSocket */}
                <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Bell size={13} className={slipGoalAlertsEnabled ? 'text-amber-500 fill-amber-400 shrink-0' : 'text-slate-400 shrink-0'} />
                    <span className="text-[10px] font-bold text-slate-700 truncate">
                      {lang === 'th' ? 'แจ้งเตือนประตูสดในบิล (Web Alert)' : 'Live Goal Web Alerts'}
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={slipGoalAlertsEnabled}
                    onClick={onToggleSlipGoalAlerts}
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors ${
                      slipGoalAlertsEnabled ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                    title={lang === 'th' ? 'เปิด/ปิด แจ้งเตือนประตูสดสำหรับคู่ในบิลผ่านเบราว์เซอร์' : 'Toggle live Web Notifications for matches in betslip'}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                        slipGoalAlertsEnabled ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Fixed-height 90s retro thermal receipt status strip (zero vertical layout shift) */}
                <div
                  className={`h-7 px-2 border border-dashed flex items-center justify-between gap-2 font-mono text-[10px] tracking-tight transition-colors ${
                    isMultiRequiredInvalid
                      ? 'bg-[#FFF8DC] border-amber-700/80 text-amber-950'
                      : betMode !== 'single' && hasEnoughPicks
                      ? 'bg-[#ECFDF5] border-emerald-700/60 text-emerald-950'
                      : 'bg-slate-100/90 border-slate-400/70 text-slate-700'
                  }`}
                >
                  <span className="truncate font-bold">
                    {isMultiRequiredInvalid
                      ? `[!] ${lang === 'th' ? validationMessageTh : validationMessageEn}`
                      : betMode !== 'single'
                      ? `[OK] ${lang === 'th' ? `${BET_MODE_RULES[betMode].labelTh} พร้อมวางบิล` : `${BET_MODE_RULES[betMode].labelEn} READY`}`
                      : `[•] ${lang === 'th' ? 'บอลเต็ง: ใส่ยอดรายคู่ได้ทันที' : 'SINGLE: STAKE PER PICK'}`}
                  </span>
                  <span className="font-mono tabular-nums font-black shrink-0">
                    {betMode === 'single'
                      ? `[${bets.length}]`
                      : `[${bets.length}/${minPicks}+]`}
                  </span>
                </div>
              </div>

              {bets.length === 0 ? (
                <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center h-full">
                  <div className="relative mb-4">
                    <div className="absolute inset-0 bg-slate-400 rounded-full animate-ping opacity-20"></div>
                    <div className="bg-slate-200 p-4 rounded-full relative z-10 border-2 border-slate-300">
                      <Ticket size={48} className="text-slate-400 -rotate-12" />
                    </div>
                    <div className="absolute -top-2 -right-2 bg-white rounded-full p-1.5 shadow-sm border border-slate-300 z-20">
                      <Plus size={16} className="text-slate-400" />
                    </div>
                  </div>
                  <h4 className="font-bold text-slate-700 text-lg mb-1">ยังไม่มีรายการกาบอล</h4>
                  <p className="text-xs text-slate-400 max-w-[200px] leading-relaxed">
                    {lang === 'th' ? BET_MODE_RULES[betMode].descriptionTh : BET_MODE_RULES[betMode].descriptionEn}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div 
                    className="flex justify-between items-center text-sm font-bold border-b border-slate-400 pb-2 cursor-pointer hover:bg-black/5 p-1 rounded transition-colors"
                    onClick={() => setIsBetsCollapsed(!isBetsCollapsed)}
                  >
                    <div className="flex items-center gap-2">
                      <span>
                        {betMode === 'parlay'
                          ? `มิกพาร์เลย์ ${bets.length}/${minPicks}+`
                          : betMode === 'step'
                          ? `บอลสเต็ป ${bets.length}/${minPicks}+`
                          : `บอลเต็ง (${bets.length})`}
                      </span>
                      {parlayBonusPct > 0 && (
                        <span className="font-mono text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-400 text-slate-950">
                          +{parlayBonusPct}% BONUS
                        </span>
                      )}
                      {isBetsCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={(e) => { e.stopPropagation(); clearAllBets(); }}
                        className="text-xs text-sky-600 hover:text-red-800 flex items-center gap-1 transition-colors bg-white/50 px-2 py-1 rounded"
                      >
                        <Trash2 size={12} /> ล้างทั้งหมด
                      </button>
                      <span>ราคา</span>
                    </div>
                  </div>
                  
                  <AnimatePresence initial={false}>
                    <motion.div
                      variants={{
                        hidden: { opacity: 0 },
                        show: {
                          opacity: 1,
                          transition: {
                            staggerChildren: 0.05
                          }
                        }
                      }}
                      initial="hidden"
                      animate="show"
                      className="divide-y divide-blue-500/5 space-y-1"
                    >
                      {bets.map((bet: SelectedBet) => {
                        const betKey = `${bet.matchId}__${bet.type}`;
                        const itemStake = singleStakes[betKey] ?? stake ?? "100";
                        const isMatchAlertOn = slipGoalAlertsEnabled && slipAlertMatchIds.has(bet.matchId);
                        const displayOdd = betMode !== 'single' ? toDecimalOdds(bet.odds).toFixed(2) : bet.odds.toFixed(2);
                        return (
                          <motion.div 
                            key={betKey}
                            variants={{
                              hidden: { opacity: 0, y: 10 },
                              show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 25 } }
                            }}
                            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
                            layout
                            className="relative border-b border-dashed border-slate-300 pb-3 pt-2"
                          >
                            <button 
                              onClick={() => removeBet(bet.matchId, bet.type)}
                              className="absolute -left-2 top-1 text-blue-500 hover:text-sky-700 bg-white p-1 z-20 rounded-full shadow-sm"
                            >
                              <X size={16} />
                            </button>
                            
                            {isBetsCollapsed ? (
                              <div className="pl-5 flex justify-between items-center text-xs">
                                <span className="truncate">
                                  <span className={bet.match.isHomeFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'}>{bet.match.home}</span>
                                  <span className="mx-1 text-slate-400">vs</span>
                                  <span className={bet.match.isAwayFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'}>{bet.match.away}</span>
                                </span>
                                <span className={`font-mono tabular-nums font-bold ${betMode === 'single' && bet.odds < 0 ? 'text-sky-600' : 'text-green-600'}`}>
                                  {displayOdd}
                                </span>
                              </div>
                            ) : (
                              <div className="pl-5">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="text-xs font-medium truncate">
                                    <span className={bet.match.isHomeFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'}>{bet.match.home}</span>
                                    <span className="mx-1 text-slate-400">vs</span>
                                    <span className={bet.match.isAwayFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'}>{bet.match.away}</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => onToggleSlipMatchAlert(bet.matchId)}
                                    title={isMatchAlertOn ? 'ปิดแจ้งเตือนประตูคู่นี้' : 'เปิดแจ้งเตือนประตูคู่นี้'}
                                    className={`p-1 rounded-md transition-colors shrink-0 ${
                                      isMatchAlertOn
                                        ? 'text-amber-500 bg-amber-50'
                                        : 'text-slate-300 hover:text-slate-500'
                                    }`}
                                  >
                                    <Bell size={12} fill={isMatchAlertOn ? 'currentColor' : 'none'} />
                                  </button>
                                </div>
                                <div className="flex justify-between items-end mt-1">
                                  <div>
                                    <div className={`font-bold text-sm flex items-center gap-1 ${
                                      (bet.type === 'home' && !bet.match.isHomeFavorite) || (bet.type === 'away' && !bet.match.isAwayFavorite) 
                                        ? 'text-blue-700' 
                                        : 'text-sky-700'
                                    }`}>
                                      <CheckCircle2 size={14} /> {bet.market.includes('HDP') ? `${bet.market}: ${bet.selection} (${bet.odds.toFixed(2)})` : bet.selection}
                                    </div>
                                    <div className="text-xs text-slate-400 font-mono">{bet.market}</div>
                                  </div>
                                  <div className={`font-mono tabular-nums font-bold text-lg ${betMode === 'single' && bet.odds < 0 ? 'text-sky-600' : 'text-green-600'}`}>
                                    {displayOdd}
                                  </div>
                                </div>
                                {betMode === 'single' && (
                                  <div className="mt-2 flex items-center justify-between gap-2 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-200">
                                    <span className="text-[10px] font-bold text-slate-500">ยอดแทงคู่นี้:</span>
                                    <input
                                      type="number"
                                      value={itemStake}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        if (val === '' || parseFloat(val) >= 0) {
                                          setSingleStakes(prev => ({ ...prev, [betKey]: val }));
                                        }
                                      }}
                                      className="w-24 bg-white border border-slate-300 rounded px-2 py-1 text-right font-mono text-xs font-black text-slate-800 focus:outline-none focus:border-blue-500"
                                    />
                                  </div>
                                )}
                              </div>
                            )}
                          </motion.div>
                        );
                      })}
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
                <div className="flex justify-between text-xs text-slate-400">
                  <span>รหัสบิล: #{selectedHistory.id}</span>
                  <span>{selectedHistory.date}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-300 pb-2">
                  <span className="font-bold">
                    {selectedHistory.bets?.[0]?.betMode === 'parlay'
                      ? `มิกพาร์เลย์ ${selectedHistory.bets.length}`
                      : selectedHistory.bets.length > 1
                      ? `สเต็ป ${selectedHistory.bets.length}`
                      : 'บอลเต็ง'}
                  </span>
                  <span className="font-mono font-bold text-green-700">@{selectedHistory.totalOdds}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>เงินเดิมพัน:</span>
                  <span className="font-bold">{selectedHistory.stake} ฿</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>จ่ายสูงสุด:</span>
                  <span className="font-bold text-sky-600">{selectedHistory.potentialWin} ฿</span>
                </div>
              </div>

              {onSendEmail && (
                <button 
                  onClick={() => onSendEmail(selectedHistory)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-50 text-red-600 rounded-xl border border-red-200 hover:bg-red-500 hover:text-white transition-all font-bold text-xs shadow-sm shadow-red-100"
                >
                  <Mail size={16} />
                  ส่งใบเสร็จไปที่ Gmail
                </button>
              )}

              {/* Quick Re-bet Button */}
              {onRebet && selectedHistory.bets && selectedHistory.bets.length > 0 && (
                <button
                  onClick={() => onRebet(selectedHistory.bets, selectedHistory.stake)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-md shadow-blue-500/20 transition-all active:scale-98"
                >
                  <RefreshCw size={14} />
                  {lang === 'th' ? 'แทงซ้ำบิลนี้ (Quick Re-bet)' : 'Re-bet This Slip'}
                </button>
              )}

              <div className="space-y-3 mt-4">
                {selectedHistory.bets.map((bet: SelectedBet, idx: number) => (
                  <div key={idx} className="border-b border-dashed border-slate-300 pb-3">
                    <div className="text-xs font-medium truncate">
                      <span className={bet.match.isHomeFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'}>{bet.match.home}</span>
                      <span className="mx-1 text-slate-400">vs</span>
                      <span className={bet.match.isAwayFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'}>{bet.match.away}</span>
                    </div>
                    <div className="flex justify-between items-end mt-1">
                      <div>
                        <div className={`font-bold text-sm flex items-center gap-1 ${
                          (bet.type === 'home' && !bet.match.isHomeFavorite) || (bet.type === 'away' && !bet.match.isAwayFavorite) 
                            ? 'text-blue-700' 
                            : 'text-sky-700'
                        }`}>
                          <CheckCircle2 size={14} /> {bet.market.includes('HDP') ? `${bet.market}: ${bet.selection} (${bet.odds.toFixed(2)})` : bet.selection}
                        </div>
                        <div className="text-xs text-slate-400">{bet.market}</div>
                      </div>
                      <div className={`font-bold text-lg ${!(selectedHistory ? selectedHistory.bets.length > 1 : bets.length > 1) && bet.odds < 0 ? 'text-sky-600' : 'text-green-600'}`}>
    {(selectedHistory ? selectedHistory.bets.length > 1 : bets.length > 1) ? calculateEuroOdds(bet.odds).toFixed(2) : bet.odds.toFixed(2)}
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
                            ? 'bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md text-slate-800 border-blue-500/10' 
                            : 'bg-white/50 text-slate-600 border-slate-300 hover:bg-white'
                        }`}
                      >
                        {f === 'all' ? 'ทั้งหมด' : f === 'pending' ? 'รอผล' : f === 'win' ? 'ชนะ' : 'แพ้'}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">เริ่ม</label>
                      <input 
                        type="date" 
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full text-[10px] bg-white/80 border border-slate-300 rounded px-1 py-0.5 focus:outline-none focus:border-slate-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-slate-400 uppercase">สิ้นสุด</label>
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

              {filteredHistory && filteredHistory.length > 0 && activeTab === 'history' && !selectedHistory && (
                <div className="mb-4 bg-white/60 p-3 rounded-xl border border-blue-200 shadow-sm">
                  <h4 className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1">
                    <BarChart3 size={14} className="text-blue-500" />
                    สรุปผลการเดิมพัน (Win/Loss Ratio)
                  </h4>
                  <div className="h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'ชนะ', value: filteredHistory.filter(h => h.status === 'win').length },
                            { name: 'แพ้', value: filteredHistory.filter(h => h.status === 'loss').length },
                            { name: 'รอผล', value: filteredHistory.filter(h => h.status === 'pending' || !h.status).length }
                          ].filter(d => d.value > 0)}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={60}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          <Cell fill="#60A5FA" /> {/* Blue for Win */}
                          <Cell fill="#F87171" /> {/* Red for Loss */}
                          <Cell fill="#94A3B8" /> {/* Gray for Pending */}
                        </Pie>
                        <RechartsTooltip 
                          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-around text-[10px] font-bold mt-1">
                    <div className="flex items-center gap-1"><div className="w-2 h-2 bg-blue-400 rounded-full"></div> ชนะ: {filteredHistory.filter(h => h.status === 'win').length}</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 bg-red-400 rounded-full"></div> แพ้: {filteredHistory.filter(h => h.status === 'loss').length}</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 bg-slate-400 rounded-full"></div> อื่นๆ: {filteredHistory.filter(h => !['win', 'loss'].includes(h.status || '')).length}</div>
                  </div>
                </div>
              )}

              {(!filteredHistory || filteredHistory.length === 0) ? (
                <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center h-full">
                  <div className="relative mb-4">
                    <div className="bg-slate-200 p-4 rounded-full relative z-10 border-2 border-slate-300">
                      <History size={48} className="text-slate-400" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1.5 shadow-sm border border-slate-300 z-20">
                      <Search size={16} className="text-slate-400" />
                    </div>
                  </div>
                  <h4 className="font-bold text-slate-700 text-lg mb-1">ไม่พบประวัติการเดิมพัน</h4>
                  <p className="text-xs text-slate-400 max-w-[200px] leading-relaxed">
                    ลองปรับเปลี่ยนตัวกรองเพื่อค้นหาบิลของคุณ
                  </p>
                </div>
              ) : (
                filteredHistory.map((item: BetHistoryItem) => (
                  <div 
                    key={item.id} 
                    onClick={() => setSelectedHistory(item)}
                    className="bg-white/60 p-3 rounded border border-slate-400 cursor-pointer hover:bg-white transition-colors relative overflow-hidden group"
                  >
                    {/* Status Ribbon */}
                    <div className={`absolute top-0 right-0 px-2 py-0.5 text-[8px] font-bold uppercase text-slate-800 ${
                      item.status === 'win' ? 'bg-green-600' : item.status === 'loss' ? 'bg-blue-500' : 'bg-blue-600'
                    }`}>
                      {item.status === 'win' ? 'ชนะ' : item.status === 'loss' ? 'แพ้' : 'รอผล'}
                    </div>

                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span>{item.date}</span>
                      <span className="mr-12">#{item.id}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">
                          {item.bets?.[0]?.betMode === 'parlay'
                            ? `มิกพาร์เลย์ ${item.bets.length}`
                            : item.bets.length > 1
                            ? `สเต็ป ${item.bets.length}`
                            : 'บอลเต็ง'}
                        </span>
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
                      <div className="flex items-center gap-2">
                        <span className={`${item.status === 'win' ? 'text-green-600' : 'text-sky-600'} font-bold`}>
                          {item.status === 'win' ? `ได้: ${item.potentialWin}` : `ชนะ: ${item.potentialWin}`}
                        </span>
                        {onRebet && item.bets && item.bets.length > 0 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onRebet(item.bets, item.stake);
                            }}
                            className="p-1 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded transition-colors"
                            title={lang === 'th' ? "แทงซ้ำด่วน (Quick Re-bet)" : "Quick Re-bet"}
                          >
                            <RefreshCw size={14} />
                          </button>
                        )}
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setQuickViewItem(item);
                          }}
                          className="p-1 bg-blue-100 text-blue-600 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-blue-200"
                          title="Quick View"
                        >
                          <Eye size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Summary (Locked at Bottom) */}
        {activeTab === 'current' && bets.length > 0 && (
          <div className="mt-4 pt-4 border-t-2 border-dashed border-slate-400 shrink-0 relative z-20">
            <div className="bg-sky-50 p-4 rounded-xl border border-blue-100 shadow-inner space-y-3 mb-4">
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-slate-500 uppercase tracking-wider">
                  {betMode === 'single' ? 'ราคาเฉลี่ย/บิล' : parlayBonusPct > 0 ? `อัตราจ่ายรวม (+${parlayBonusPct}%)` : 'อัตราจ่ายรวม'}
                </span>
                <span className="font-mono tabular-nums font-black text-blue-600 text-2xl">@{totalOdds}</span>
              </div>

              {/* Bonus Summary Section (Active only when Mix Parlay mode is active) */}
              {betMode === 'parlay' && bets.length > 0 && (
                <div className="bg-gradient-to-r from-amber-500/10 via-amber-400/10 to-yellow-500/10 border border-amber-400/50 rounded-xl p-3 space-y-2 font-mono text-xs shadow-xs">
                  <div className="flex items-center justify-between font-black text-amber-900 dark:text-amber-200">
                    <span className="flex items-center gap-1.5">
                      <Sparkles size={14} className="text-amber-500 animate-pulse" />
                      Mix Parlay Bonus Summary
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[11px]">
                      {parlayBonusPct > 0 ? `+${parlayBonusPct}% BONUS` : lang === 'th' ? 'ยังไม่ถึงเกณฑ์ (ขั้นต่ำ 3 คู่)' : 'Min 3 picks for bonus'}
                    </span>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-600 dark:text-slate-400">
                    <span>Selected Picks: {bets.length} matches</span>
                    <span>Bonus Tier: {bets.length >= 7 ? '+8% (7+ Picks)' : bets.length >= 5 ? '+5% (5-6 Picks)' : bets.length >= 3 ? '+3% (3-4 Picks)' : '0% (Need 3+)'}</span>
                  </div>
                  {parlayBonusPct > 0 && (
                    <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                      ✓ Parlay bonus successfully applied to cumulative odds product!
                    </div>
                  )}
                </div>
              )}
              
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    {betMode === 'single' ? 'ยอดเดิมพัน / คู่ (฿)' : 'จำนวนเงินเดิมพัน (฿)'}
                  </label>
                  {betMode === 'single' && (
                    <span className="font-mono text-[10px] font-black text-blue-600 dark:text-sky-400">
                      รวม {totalStakeAmount.toLocaleString()} ฿
                    </span>
                  )}
                </div>

                {/* Compact Currency Input + Inline Clear/All-in Controls */}
                <div className="relative flex items-center">
                  <input 
                    id="betslip-stake-input"
                    type="number" 
                    value={stake}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '' || parseFloat(val) >= 0) {
                        setStake(val);
                        if (betMode === 'single') {
                          const updated: Record<string, string> = {};
                          bets.forEach(b => { updated[`${b.matchId}__${b.type}`] = val; });
                          setSingleStakes(updated);
                        }
                      }
                    }}
                    className="w-full h-10 bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 rounded-lg pl-3 pr-9 text-right font-mono tabular-nums font-black text-base text-slate-900 dark:text-white focus:outline-none focus:border-blue-600 transition-all shadow-xs"
                    placeholder="0"
                  />
                  <span className="absolute right-3 font-mono text-xs font-black text-slate-400 pointer-events-none">฿</span>
                </div>

                {/* Compact Uniform Preset Chips */}
                <div className="grid grid-cols-4 gap-1">
                  {["100", "500", "1000", "2000"].map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setStake(preset);
                        if (betMode === 'single') {
                          const updated: Record<string, string> = {};
                          bets.forEach(b => { updated[`${b.matchId}__${b.type}`] = preset; });
                          setSingleStakes(updated);
                        }
                      }}
                      className={`h-7 rounded-md border text-[11px] font-mono font-bold transition-all ${
                        stake === preset
                          ? 'bg-blue-600 border-blue-500 text-white shadow-xs'
                          : 'bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 text-blue-600 dark:text-sky-400 border-blue-100 dark:border-slate-700'
                      }`}
                    >
                      {Number(preset).toLocaleString()}
                    </button>
                  ))}
                </div>

                {/* Compact Fast-stake Add Chips */}
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { label: '+50', val: 50 },
                    { label: '+100', val: 100 },
                    { label: '+500', val: 500 },
                    { label: '+1,000', val: 1000 }
                  ].map(chip => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => {
                        const curr = parseFloat(stake || "0");
                        const nextVal = String(isNaN(curr) ? chip.val : Math.max(0, curr + chip.val));
                        setStake(nextVal);
                        if (betMode === 'single') {
                          const updated: Record<string, string> = {};
                          bets.forEach(b => { updated[`${b.matchId}__${b.type}`] = nextVal; });
                          setSingleStakes(updated);
                        }
                      }}
                      className="h-7 bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md font-mono text-[10px] font-bold transition-all active:scale-95 text-center"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-blue-100">
                <span className="font-bold text-slate-500 uppercase tracking-wider">ยอดที่คาดว่าจะได้รับ</span>
                <span className="font-mono tabular-nums font-black text-green-600 text-2xl">{potentialWin} ฿</span>
              </div>
            </div>
            
            {/* Non-intrusive 90s retro floating receipt toast (absolute overlay, never pushes slip height) */}
            <AnimatePresence>
              {retroSlipToast && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="pointer-events-auto absolute -top-9 left-0 right-0 z-30 bg-[#FFFBE6] border-2 border-slate-900 text-slate-900 px-2.5 py-1.5 shadow-[3px_3px_0px_#0f172a] font-mono text-[10px] font-bold flex items-center justify-between gap-2"
                >
                  <span className="truncate">[!] {retroSlipToast}</span>
                  <button
                    type="button"
                    onClick={() => setRetroSlipToast(null)}
                    className="shrink-0 px-1 border border-slate-900 bg-white hover:bg-slate-200 leading-tight"
                    aria-label="Close"
                  >
                    ×
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              onClick={handleSubmit}
              disabled={loading || !canPlaceBet}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white disabled:text-slate-600 font-sans font-black text-base py-3.5 rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2.5 active:scale-95 group"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : isMultiRequiredInvalid ? (
                <span className="font-mono text-xs tracking-tight">
                  {lang === 'th'
                    ? `[!] เลือกอีก ${Math.max(1, minPicks - bets.length)} คู่ (${BET_MODE_RULES[betMode].labelTh})`
                    : `[!] Add ${Math.max(1, minPicks - bets.length)} more (${BET_MODE_RULES[betMode].labelEn})`}
                </span>
              ) : (
                <>
                  <CheckCircle2 size={20} className="group-hover:scale-110 transition-transform" />
                  <span>{lang === 'th' ? 'ยืนยันวางเดิมพันทันที' : 'CONFIRM & PLACE BET'}</span>
                </>
              )}
            </button>
          </div>
        )}

      </div>

      <AnimatePresence>
        {quickViewItem && (
          <QuickViewModal 
            item={quickViewItem} 
            onClose={() => setQuickViewItem(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function QuickBetModal({ bet, onConfirm, onCancel, lang }: { bet: SelectedBet, onConfirm: (stake: string) => void, onCancel: () => void, lang: 'th' | 'en' }) {
  const [stake, setStake] = useState("100");
  const t = (key: keyof typeof TRANSLATIONS['th']) => (TRANSLATIONS[lang] as any)[key] || key;

  const handleAddStake = (amount: number) => {
    const current = parseFloat(stake || "0");
    const updated = isNaN(current) ? amount : Math.max(0, current + amount);
    setStake(String(updated));
  };

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[110]" />
      <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-sm bg-white rounded-2xl shadow-2xl z-[111] overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center bg-blue-600 text-white">
          <h3 className="font-bold">{t('quickBet')}</h3>
          <button onClick={onCancel} className="p-1 hover:bg-blue-500 rounded-full transition-colors"><X size={20} /></button>
        </div>
        <div className="p-6 space-y-4">
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
            <div className="text-[10px] font-bold text-blue-500 uppercase mb-1">{bet.market}</div>
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-800">{bet.selection}</span>
              <span className="font-black text-blue-600 text-lg">@{bet.odds.toFixed(2)}</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">{bet.match.home} vs {bet.match.away}</div>
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase block">{t('stake')}</label>
            <input 
              type="number" 
              value={stake} 
              onChange={(e) => setStake(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-lg font-bold text-right focus:outline-none focus:border-blue-500"
            />
            
            {/* Fast Stake Adjustment Chips */}
            <div>
              <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                {lang === 'th' ? 'เพิ่มเงินด่วน (Fast Stake)' : 'Fast Stake Adjustment'}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: '+50', val: 50 },
                  { label: '+100', val: 100 },
                  { label: '+500', val: 500 },
                  { label: '+1,000', val: 1000 },
                ].map(chip => (
                  <button 
                    key={chip.label} 
                    type="button"
                    onClick={() => handleAddStake(chip.val)} 
                    className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 py-1.5 rounded-lg text-xs font-black transition-all active:scale-95 shadow-sm"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Direct Preset Amount Chips */}
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {[
                { label: '100', val: '100' },
                { label: '300', val: '300' },
                { label: '500', val: '500' },
                { label: 'Max (2k)', val: '2000' }
              ].map(amt => (
                <button 
                  key={amt.label} 
                  type="button"
                  onClick={() => setStake(amt.val)} 
                  className={`border py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    stake === amt.val 
                      ? 'bg-blue-600 text-white border-blue-600 font-black' 
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {amt.label}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex justify-between items-center py-2 border-t border-slate-100">
            <span className="text-xs text-slate-400">{lang === 'th' ? 'ผลตอบแทนที่คาดหวัง:' : 'Potential Return:'}</span>
            <span className="text-xl font-black text-green-600">฿{(parseFloat(stake || "0") * calculateEuroOdds(bet.odds)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          
          <div className="flex gap-3">
            <button onClick={onCancel} className="flex-1 py-3 border border-slate-200 rounded-xl font-bold text-slate-500 hover:bg-slate-50 transition-colors">
              {t('cancel')}
            </button>
            <button onClick={() => onConfirm(stake)} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-colors">
              {t('confirm')}
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
}

function MatchDetailsModal({ 
  match, 
  onClose,
  favorites,
  toggleFavorite
}: { 
  match: Match, 
  onClose: () => void,
  favorites: string[],
  toggleFavorite: (team: string) => void
}) {
  const [newsData, setNewsData] = useState<any>(null);
  const [loadingNews, setLoadingNews] = useState(true);
  const [ratings, setRatings] = useState<any>(null);
  const [loadingRatings, setLoadingRatings] = useState(true);
  const [liveStats, setLiveStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(false);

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

    // Fetch real statistics from SportAPI7 if live
    const fetchStats = async () => {
      if (!match.liveId) return;
      setLoadingStats(true);
      try {
        const res = await fetch(`/api/match-statistics?eventId=${match.liveId}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.statistics) {
            // Process statistics into our format
            const statObj: any = {
              possession: [50, 50],
              shots: [0, 0],
              shotsOnTarget: [0, 0],
              corners: [0, 0],
              yellowCards: [0, 0],
              redCards: [0, 0]
            };
            
            data.statistics.forEach((group: any) => {
              group.groups.forEach((g: any) => {
                g.statisticsItems.forEach((item: any) => {
                  if (item.name === 'Ball possession') statObj.possession = [parseInt(item.home), parseInt(item.away)];
                  if (item.name === 'Total shots') statObj.shots = [parseInt(item.home), parseInt(item.away)];
                  if (item.name === 'Shots on target') statObj.shotsOnTarget = [parseInt(item.home), parseInt(item.away)];
                  if (item.name === 'Corner kicks') statObj.corners = [parseInt(item.home), parseInt(item.away)];
                  if (item.name === 'Yellow cards') statObj.yellowCards = [parseInt(item.home), parseInt(item.away)];
                  if (item.name === 'Red cards') statObj.redCards = [parseInt(item.home), parseInt(item.away)];
                });
              });
            });
            setLiveStats(statObj);
          }
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      } finally {
        setLoadingStats(false);
      }
    };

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
    fetchStats();

    return () => clearTimeout(timer);
  }, [match.home, match.away, match.id, match.liveId]);

  // Mock data fallback if not present
  const stats = liveStats || {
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
    const baseClasses = "w-7 h-7 flex items-center justify-center text-slate-800 rounded shadow-lg border-b-2 transition-all duration-200 hover:-translate-y-0.5 relative z-10 font-black text-[10px]";
    let icon, colorClasses, title, label;
    
    switch(result) {
      case 'W':
        icon = <Check size={12} strokeWidth={4} />;
        colorClasses = "bg-blue-400 border-blue-700 shadow-blue-900/20";
        title = "ชนะ (Win)";
        label = "W";
        break;
      case 'D':
        icon = <Minus size={12} strokeWidth={4} />;
        colorClasses = "bg-sky-400 border-sky-600 shadow-sky-800/20";
        title = "เสมอ (Draw)";
        label = "D";
        break;
      case 'L':
        icon = <X size={12} strokeWidth={4} />;
        colorClasses = "bg-blue-500 border-rose-700 shadow-rose-900/20";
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
        {!isLast && <div className="w-1 h-0.5 bg-slate-100 mx-0.5 opacity-20"></div>}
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
        className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/20 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md p-4 flex justify-between items-center border-b border-blue-500/20">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <TrendingUp className="text-blue-500" size={20} />
            สถิติการแข่งขัน
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800 transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {/* Score/Teams */}
          <div className="flex justify-between items-center mb-8">
            <div className="text-center flex-1 flex flex-col items-center">
              <TeamLogo name={match.home} fallbackUrl={match.homeLogo} className="w-16 h-16" />
              <div className="flex items-center gap-2 mb-2">
                <div className={`text-2xl font-bold ${match.isHomeFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300'}`}>{match.home}</div>
                <button 
                  onClick={() => toggleFavorite(match.home)}
                  className={`p-1.5 rounded-full transition-colors ${favorites.includes(match.home) ? 'text-yellow-400 bg-yellow-50' : 'text-slate-300 hover:text-yellow-400'}`}
                >
                  <Star size={20} fill={favorites.includes(match.home) ? "currentColor" : "none"} />
                </button>
              </div>
              <div className="flex justify-center items-center">
                {form.home.map((f, i) => <React.Fragment key={i}>{renderFormIcon(f, i === form.home.length - 1)}</React.Fragment>)}
              </div>
            </div>
            
            <div className="px-6 text-center shrink-0">
              <div className="text-3xl  font-bold text-yellow-400 mb-1">
                <LiveScoreDisplay score={match.score || 'VS'} />
              </div>
              <div className="text-xs text-slate-400 ">
                {match.isFinished ? 'FT' : match.isLive ? (
                  <div className="flex flex-col items-center gap-1">
                    <div className="flex flex-col items-center mb-0.5">
                      <span className="text-[10px] font-bold text-slate-400 leading-none">{match.time}</span>
                      {match.date && (
                        <span className="text-[8px] text-slate-600 leading-none">
                          {match.date.slice(6, 8)}/{match.date.slice(4, 6)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse shadow-[0_0_5px_rgba(239,68,68,0.8)]"></div>
                      <span className="text-blue-500 font-bold text-[10px] tracking-wider uppercase animate-pulse">LIVE</span>
                      <TickingMatchMinute minute={match.minute} time={match.time} isLive={match.isLive} />
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-bold text-slate-400">{match.time}</span>
                    {match.date && (
                      <span className="text-[10px] text-slate-400">
                        {match.date.slice(6, 8)}/{match.date.slice(4, 6)}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="text-center flex-1 flex flex-col items-center">
              <TeamLogo name={match.away} fallbackUrl={match.awayLogo} className="w-16 h-16" />
              <div className="flex items-center gap-2 mb-2">
                <div className={`text-2xl font-bold ${match.isAwayFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300'}`}>{match.away}</div>
                <button 
                  onClick={() => toggleFavorite(match.away)}
                  className={`p-1.5 rounded-full transition-colors ${favorites.includes(match.away) ? 'text-yellow-400 bg-yellow-50' : 'text-slate-300 hover:text-yellow-400'}`}
                >
                  <Star size={20} fill={favorites.includes(match.away) ? "currentColor" : "none"} />
                </button>
              </div>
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
              <p className="text-slate-600 text-lg font-medium leading-relaxed">
                {match.prediction}
              </p>
            </div>
          )}

          {/* Stats */}
          <div className="space-y-6 mb-8">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-blue-500/10 pb-2">สถิติการแข่งขันแบบละเอียด (Direct Comparison)</h4>
            
            <H2HComparisonChart stats={stats} homeTeam={match.home} awayTeam={match.away} />

            <div className="grid grid-cols-1 gap-4 mt-6">
              <StatBar label="การครองบอล %" home={stats.possession[0]} away={stats.possession[1]} />
              <StatBar label="โอกาสยิง" home={stats.shots[0]} away={stats.shots[1]} />
              <StatBar label="ยิงเข้ากรอบ" home={stats.shotsOnTarget[0]} away={stats.shotsOnTarget[1]} />
              <StatBar label="เตะมุม" home={stats.corners[0]} away={stats.corners[1]} />
            </div>
          </div>

          {/* League Standings */}
          <div className="space-y-4 mb-8">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b border-blue-500/10 pb-2 mb-3">
              <ClipboardList size={16} className="text-blue-500" />
              อันดับตารางคะแนน (League Standings)
            </h4>
            <div className="bg-white/60 backdrop-blur-sm border border-slate-200/50 rounded-xl overflow-hidden shadow-sm">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">ทีม (Team)</th>
                    <th className="px-3 py-3 text-center">P</th>
                    <th className="px-3 py-3 text-center">W</th>
                    <th className="px-3 py-3 text-center">D</th>
                    <th className="px-3 py-3 text-center">L</th>
                    <th className="px-3 py-3 text-center">GD</th>
                    <th className="px-4 py-3 text-center text-blue-600">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/50">
                  <tr className="hover:bg-slate-50/50 bg-blue-50/20">
                    <td className="px-4 py-2.5 font-bold text-slate-400">1</td>
                    <td className="px-4 py-2.5 font-bold text-slate-700 flex items-center gap-2">
                      <TeamLogo name={match.home} fallbackUrl={match.homeLogo} className="w-5 h-5" />
                      {match.home}
                    </td>
                    <td className="px-3 py-2.5 text-center text-slate-500">12</td>
                    <td className="px-3 py-2.5 text-center text-green-500">8</td>
                    <td className="px-3 py-2.5 text-center text-slate-400">3</td>
                    <td className="px-3 py-2.5 text-center text-red-400">1</td>
                    <td className="px-3 py-2.5 text-center text-slate-500">+14</td>
                    <td className="px-4 py-2.5 text-center font-black text-blue-600">27</td>
                  </tr>
                  <tr className="hover:bg-slate-50/50 bg-blue-50/20">
                    <td className="px-4 py-2.5 font-bold text-slate-400">4</td>
                    <td className="px-4 py-2.5 font-bold text-slate-700 flex items-center gap-2">
                      <TeamLogo name={match.away} fallbackUrl={match.awayLogo} className="w-5 h-5" />
                      {match.away}
                    </td>
                    <td className="px-3 py-2.5 text-center text-slate-500">12</td>
                    <td className="px-3 py-2.5 text-center text-green-500">6</td>
                    <td className="px-3 py-2.5 text-center text-slate-400">4</td>
                    <td className="px-3 py-2.5 text-center text-red-400">2</td>
                    <td className="px-3 py-2.5 text-center text-slate-500">+8</td>
                    <td className="px-4 py-2.5 text-center font-black text-blue-600">22</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Highlights */}
          <div className="space-y-4 mb-8">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b border-blue-500/10 pb-2 mb-3">
              <Video size={16} className="text-blue-500" />
              วิดีโอไฮไลท์ & คลิปเหตุการณ์สำคัญ
            </h4>
            <HighlightsList match={match} />
          </div>

          {/* Real-time Chat Overlay */}
          <div className="mb-8">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b border-blue-500/10 pb-2 mb-3">
              <Users size={16} className="text-blue-500" />
              ห้องแชทเชียร์บอล (Real-time Discussion)
            </h4>
            <div className="bg-blue-50/50 rounded-xl border border-blue-100 p-3 h-64 flex flex-col shadow-inner">
              <div className="flex-1 overflow-y-auto space-y-3 mb-3 pr-1 scrollbar-hide">
                {[
                  { user: "Admin", text: "ยินดีต้อนรับสู่ห้องแชทเชียร์สด! ขอให้สนุกกับการชมบอลนะครับ", time: "07:30", isAdmin: true },
                  { user: "Bankk", text: `คู่นี้ ${match.home} มาแน่ ผมใส่ไปเต็มข้อ!`, time: "07:32" },
                  { user: "User123", text: "ราคาน่าลุ้นมากครับ สถิติเจอกัน 5 นัดหลังสุดสูสีมาก", time: "07:35" },
                  { user: "GoalMaster", text: "ระวังโดนสวนนะครับ ทีมเยือนฟอร์มกำลังมา", time: "07:40" },
                ].map((msg, i) => (
                  <div key={i} className={`flex flex-col ${msg.user === 'You' ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-center gap-2 mb-1 px-1">
                      <span className={`text-[9px] font-bold ${msg.isAdmin ? 'text-blue-600' : 'text-slate-500'}`}>{msg.user}</span>
                      <span className="text-[8px] text-slate-300">{msg.time}</span>
                    </div>
                    <div className={`px-3 py-2 rounded-2xl text-[11px] max-w-[85%] shadow-sm ${
                      msg.isAdmin ? 'bg-blue-600 text-white' : 
                      msg.user === 'You' ? 'bg-sky-500 text-white rounded-tr-none' : 
                      'bg-white border border-blue-100 text-slate-700 rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="พิมพ์ข้อความพูดคุย..."
                  className="flex-1 bg-white border border-blue-200 rounded-lg px-4 py-2 text-xs focus:outline-none focus:border-blue-500 transition-all shadow-sm"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      toast.success("ส่งข้อความสำเร็จ (Demo Mode)");
                      (e.target as HTMLInputElement).value = "";
                    }
                  }}
                />
                <button 
                  onClick={() => toast.success("ส่งข้อความสำเร็จ (Demo Mode)")}
                  className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition-all shadow-md active:scale-95"
                >
                  <Send size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Head-to-Head Section */}
          <div className="space-y-4 mb-8">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b border-blue-500/10 pb-2">
              <History size={16} className="text-purple-500" />
              สถิติการพบกัน (H2H)
            </h4>
            <div className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 rounded-xl border border-blue-500/20/50 overflow-hidden">
              {[
                { date: '10/03/2026', home: match.home, away: match.away, score: '2-2', winner: 'D' },
                { date: '15/11/2025', home: match.away, away: match.home, score: '1-0', winner: 'A' },
                { date: '20/08/2025', home: match.home, away: match.away, score: '3-1', winner: 'H' },
                { date: '12/04/2025', home: match.away, away: match.home, score: '0-2', winner: 'H' },
                { date: '05/01/2025', home: match.home, away: match.away, score: '1-2', winner: 'A' },
              ].map((h2h, idx) => (
                <div key={idx} className="grid grid-cols-4 gap-2 p-3 text-xs border-b border-blue-500/20/50 last:border-0 hover:bg-slate-100/30 transition-colors">
                  <div className="text-slate-400">{h2h.date}</div>
                  <div className="col-span-2 text-slate-600 truncate">{h2h.home} vs {h2h.away}</div>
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
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 border-b border-blue-500/10 pb-2">
              <TrendingUp size={16} className="text-green-500" />
              เรตติ้งผู้เล่นล่าสุด (SportAPI7)
            </h4>
            
            {loadingRatings ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : ratings && ratings.seasonRatings ? (
              <div className="grid grid-cols-1 gap-3">
                {ratings.seasonRatings.slice(0, 5).map((rating: any, idx: number) => (
                  <div key={idx} className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 p-4 rounded-xl border border-blue-500/20/50 flex items-center justify-between hover:bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-800">
                        {idx + 1}
                      </div>
                      <div>
                        <div className="font-bold text-slate-800">Match {idx + 1}</div>
                        <div className="text-xs text-slate-400">
                          {rating.event.homeTeam.name} vs {rating.event.awayTeam.name}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-xl font-black text-green-400">{rating.rating.toFixed(1)}</div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Rating</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/20 rounded-xl border border-dashed border-blue-500/20">
                ไม่พบข้อมูลเรตติ้งสำหรับแมตช์นี้
              </div>
            )}
          </div>

          {/* Team News & Form Analysis */}
          <div className="space-y-6">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-blue-500/10 pb-2 flex items-center gap-2">
              <Newspaper size={16} />
              ข่าวทีมและวิเคราะห์ฟอร์ม
            </h4>

            {loadingNews ? (
              <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                <div className="w-8 h-8 border-4 border-slate-600 border-t-red-500 rounded-full animate-spin mb-4"></div>
                <p className="text-sm">กำลังดึงข้อมูลข่าวสารและบทวิเคราะห์ล่าสุด...</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 p-4 rounded-lg border border-blue-500/20">
                    <h5 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      ข่าวสาร {match.home}
                    </h5>
                    <p className="text-sm text-slate-400 leading-relaxed">{newsData.homeNews}</p>
                    
                    <div className="mt-4 pt-4 border-t border-blue-500/20/50">
                      <h6 className="text-xs font-bold text-slate-400 uppercase mb-1">ฟอร์มล่าสุด</h6>
                      <p className="text-sm text-slate-400">{newsData.homeFormAnalysis}</p>
                    </div>
                  </div>

                  <div className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 p-4 rounded-lg border border-blue-500/20">
                    <h5 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      ข่าวสาร {match.away}
                    </h5>
                    <p className="text-sm text-slate-400 leading-relaxed">{newsData.awayNews}</p>
                    
                    <div className="mt-4 pt-4 border-t border-blue-500/20/50">
                      <h6 className="text-xs font-bold text-slate-400 uppercase mb-1">ฟอร์มล่าสุด</h6>
                      <p className="text-sm text-slate-400">{newsData.awayFormAnalysis}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md/50 p-4 rounded-lg border border-blue-500/20">
                  <h5 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                    <Activity size={16} className="text-yellow-500" />
                    วิเคราะห์สถิติการพบกัน (H2H)
                  </h5>
                  <p className="text-sm text-slate-400 leading-relaxed">{newsData.headToHead}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function LiveScorePulse({ score }: { score: string }) {
  const prevScore = useRef(score);
  const [isPulsing, setIsPulsing] = useState(false);

  useEffect(() => {
    if (prevScore.current !== score && prevScore.current !== undefined) {
      setIsPulsing(true);
      const timer = setTimeout(() => setIsPulsing(false), 2500);
      prevScore.current = score;
      return () => clearTimeout(timer);
    }
    prevScore.current = score;
  }, [score]);

  return (
    <AnimatePresence mode="wait">
      <motion.span 
        key={score}
        initial={isPulsing ? { scale: 1.35, backgroundColor: 'rgba(251, 191, 36, 0.3)', color: '#fbbf24' } : { scale: 1 }}
        animate={isPulsing ? { 
          scale: [1, 1.4, 1],
          color: ['#fbbf24', '#f59e0b', '#fbbf24'],
          backgroundColor: ['rgba(251, 191, 36, 0.4)', 'rgba(245, 158, 11, 0.2)', 'transparent'],
          textShadow: ['0 0 16px rgba(251, 191, 36, 0.9)', '0 0 8px rgba(245, 158, 11, 0.6)', 'none']
        } : { scale: 1, color: undefined, backgroundColor: 'transparent' }}
        transition={{ duration: 1.2, repeat: isPulsing ? 1 : 0 }}
        className={`inline-block px-1.5 py-0.5 rounded font-black tabular-nums transition-colors ${
          isPulsing 
            ? 'text-amber-400 dark:text-amber-300 font-extrabold bg-amber-400/20 border border-amber-400/50 shadow-[0_0_12px_rgba(251,191,36,0.6)]' 
            : 'text-blue-700 dark:text-sky-300'
        }`}
      >
        {score || '0'}
      </motion.span>
    </AnimatePresence>
  );
}

function LiveMatchScoreboard({
  matches,
  onSelect,
  lang,
  onTeamClick,
  isLiveFilterActive = false,
  onToggleLiveFilter,
}: {
  matches: Match[];
  onSelect: (match: Match) => void;
  lang: 'th' | 'en';
  onTeamClick?: (home: string, away: string) => void;
  isLiveFilterActive?: boolean;
  onToggleLiveFilter?: () => void;
}) {
  const t = (key: keyof typeof TRANSLATIONS['th']) => (TRANSLATIONS[lang] as any)[key] || key;
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ isDown: boolean; startX: number; scrollLeft: number; moved: number }>({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    moved: 0,
  });

  if (matches.length === 0) return null;

  // Deduplicate matches by ID or Team Names
  const uniqueMatches = matches.reduce((acc, current) => {
    const isDuplicate = acc.some(item => 
      (item.id === current.id) || 
      (item.home === current.home && item.away === current.away)
    );
    if (!isDuplicate) {
      acc.push(current);
    }
    return acc;
  }, [] as Match[]);

  const scrollByDirection = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction === 'left' ? -300 : 300, behavior: 'smooth' });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    dragState.current = {
      isDown: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: 0,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el || !dragState.current.isDown) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = x - dragState.current.startX;
    dragState.current.moved = Math.abs(walk);
    el.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const handleMouseUpOrLeave = () => {
    dragState.current.isDown = false;
  };

  return (
    <div className="space-y-3 mb-6">
      <div className="flex items-center justify-between gap-2 px-2 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div>
          <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">{t('liveScore')}</h2>
          {onToggleLiveFilter && (
            <button
              type="button"
              aria-pressed={isLiveFilterActive}
              onClick={onToggleLiveFilter}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-black transition-all border whitespace-nowrap ${
                isLiveFilterActive
                  ? 'bg-red-600 text-white border-red-500 shadow-sm'
                  : 'bg-white/80 dark:bg-slate-800 text-red-600 dark:text-red-400 border-red-500/30 hover:bg-red-600 hover:text-white'
              }`}
              title={lang === 'th' ? 'กรองตารางด้านล่างให้แสดงเฉพาะคู่ที่กำลังแข่งสด' : 'Filter scoreboard for ongoing live matches'}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isLiveFilterActive ? 'bg-white animate-ping' : 'bg-red-500'}`}></span>
              <span>Live</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono tabular-nums text-[10px] font-bold text-blue-600 dark:text-sky-400 bg-blue-50 dark:bg-slate-800 px-2 py-0.5 rounded-full border border-blue-200 dark:border-slate-700">
            {uniqueMatches.length} {t('matchesRunning')}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollByDirection('left')}
              className="p-1.5 rounded-lg bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white transition-colors shadow-xs"
              aria-label="Scroll left"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() => scrollByDirection('right')}
              className="p-1.5 rounded-lg bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white transition-colors shadow-xs"
              aria-label="Scroll right"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
      
      <div
        ref={scrollRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-1 px-1 snap-x snap-mandatory touch-pan-x scroll-smooth cursor-grab active:cursor-grabbing select-none"
      >
        {uniqueMatches.map((match, idx) => {
          const liveStats = getMatchPossessionStats(match);
          const cornersOu = match.cornersOu || '9.5';
          const favText = match.isHomeFavorite
            ? (lang === 'th' ? `เจ้าบ้านต่อ ${match.hdp}` : `Home -${match.hdp}`)
            : match.isAwayFavorite
              ? (lang === 'th' ? `ทีมเยือนต่อ ${match.hdp}` : `Away -${match.hdp}`)
              : (lang === 'th' ? `เสมอ ${match.hdp}` : `Draw ${match.hdp}`);

          return (
          <div
            key={match.id}
            style={{ animationDelay: `${Math.min(idx * 30, 240)}ms` }}
            onClick={() => {
              if (dragState.current.moved > 6) return;
              onSelect(match);
            }}
            className="match-item snap-start flex-shrink-0 w-[300px] bg-white/80 dark:bg-slate-900 backdrop-blur-md border border-blue-500/20 dark:border-slate-800 rounded-xl p-3.5 shadow-sm hover:-translate-y-1 hover:shadow-md hover:border-blue-400 transition-all cursor-pointer relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/5 rounded-bl-full -mr-4 -mt-4"></div>
            
            <div className="flex justify-between items-center gap-2 mb-2.5 relative">
              <div className="flex items-center gap-1.5 min-w-0">
                <LeagueLogo src={match.leagueLogo} name={match.leagueName || ''} className="w-4 h-4 shrink-0" />
                <span className="text-[10px] font-black text-slate-800 dark:text-slate-200 truncate max-w-[165px]">{match.leagueName}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="font-mono text-[10px] font-black text-red-600 animate-pulse">LIVE</span>
                <span className="font-mono tabular-nums text-[10px] font-black text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">{match.minute}'</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <TeamLogo name={match.home} fallbackUrl={match.homeLogo} className="w-5 h-5 shrink-0" />
                  {onTeamClick ? (
                    <button 
                      onClick={(e) => { e.stopPropagation(); onTeamClick(match.home, match.away); }} 
                      className={`text-xs truncate hover:underline transition-colors ${
                        match.isHomeFavorite 
                          ? 'text-red-600 dark:text-red-400 font-black' 
                          : 'text-sky-500 dark:text-sky-300 font-bold'
                      }`}
                    >
                      {match.home}
                    </button>
                  ) : (
                    <span 
                      className={`text-xs truncate ${
                        match.isHomeFavorite 
                          ? 'text-red-600 dark:text-red-400 font-black' 
                          : 'text-sky-500 dark:text-sky-300 font-bold'
                      }`}
                    >
                      {match.home}
                    </span>
                  )}
                  <span className={`text-[9px] font-black px-1 py-0.2 rounded shrink-0 ${
                    match.isHomeFavorite
                      ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                      : 'bg-sky-500/10 text-sky-500 dark:text-sky-300'
                  }`}>
                    {match.isHomeFavorite ? 'ต่อ' : 'รอง'}
                  </span>
                </div>
                <LiveScorePulse score={match.score?.split('-')[0] || '0'} />
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <TeamLogo name={match.away} fallbackUrl={match.awayLogo} className="w-5 h-5 shrink-0" />
                  {onTeamClick ? (
                    <button 
                      onClick={(e) => { e.stopPropagation(); onTeamClick(match.home, match.away); }} 
                      className={`text-xs truncate hover:underline transition-colors ${
                        match.isAwayFavorite 
                          ? 'text-red-600 dark:text-red-400 font-black' 
                          : 'text-sky-500 dark:text-sky-300 font-bold'
                      }`}
                    >
                      {match.away}
                    </button>
                  ) : (
                    <span 
                      className={`text-xs truncate ${
                        match.isAwayFavorite 
                          ? 'text-red-600 dark:text-red-400 font-black' 
                          : 'text-sky-500 dark:text-sky-300 font-bold'
                      }`}
                    >
                      {match.away}
                    </span>
                  )}
                  <span className={`text-[9px] font-black px-1 py-0.2 rounded shrink-0 ${
                    match.isAwayFavorite
                      ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                      : 'bg-sky-500/10 text-sky-500 dark:text-sky-300'
                  }`}>
                    {match.isAwayFavorite ? 'ต่อ' : 'รอง'}
                  </span>
                </div>
                <LiveScorePulse score={match.score?.split('-')[1] || '0'} />
              </div>
            </div>
            
            <div className="mt-3 pt-2.5 border-t border-blue-500/10 dark:border-slate-800 space-y-1.5 text-[10px]">
              <div className="flex items-center justify-between gap-2">
                <span className={`font-black truncate ${
                  (match.isHomeFavorite || match.isAwayFavorite)
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-sky-500 dark:text-sky-300'
                }`}>
                  {favText}
                </span>
                <div className="flex items-center gap-2 font-mono tabular-nums shrink-0">
                  <span className="text-slate-600 dark:text-slate-300 font-bold">
                    H <strong className="text-slate-950 dark:text-white">{match.homeOdds}</strong>
                  </span>
                  <span className="text-slate-600 dark:text-slate-300 font-bold">
                    A <strong className="text-slate-950 dark:text-white">{match.awayOdds}</strong>
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/50 dark:border-slate-800/70">
                <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                  <Flag size={10} />
                  <span>{lang === 'th' ? `เตะมุม: ${liveStats.homeCorners} - ${liveStats.awayCorners}` : `Corners: ${liveStats.homeCorners} - ${liveStats.awayCorners}`}</span>
                </span>
                <span className="font-mono tabular-nums font-bold text-slate-600 dark:text-slate-300">
                  {lang === 'th' ? `มุมสูง/ต่ำ ${cornersOu}` : `CK O/U ${cornersOu}`}
                </span>
              </div>
            </div>
          </div>
          );
        })}
      </div>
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
        className="bg-white/70 backdrop-blur-xl shadow-lg shadow-blue-500/5 border-blue-500/30 backdrop-blur-lg border border-blue-500/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
      >
        <div className="p-6 border-b border-blue-500/10 flex justify-between items-center bg-gradient-to-r from-green-900/20 to-slate-900">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Plus className="text-green-500" /> เติมเงินเข้าระบบ
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800 transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleTopUp} className="p-6 space-y-6">
          {error && (
            <div className="p-3 bg-blue-400/10 border border-blue-400/20 rounded-lg text-blue-500 text-sm flex items-center gap-2">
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
                className="w-full bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md border border-blue-500/20 rounded-xl px-4 py-4 text-slate-800 text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-green-500 transition-all placeholder:text-slate-600"
                autoFocus
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">THB</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[100, 300, 500, 1000, 3000, 5000].map(val => (
              <button 
                key={val}
                type="button"
                onClick={() => setAmount(val.toString())}
                className="py-2 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md hover:bg-slate-100 border border-blue-500/20 rounded-lg text-slate-400 font-bold transition-colors text-sm"
              >
                +{val.toLocaleString()}
              </button>
            ))}
          </div>

          <div className="pt-4">
            <button 
              type="submit" 
              disabled={loading || !amount}
              className="w-full py-4 bg-green-600 hover:bg-green-700 disabled:bg-slate-100 text-slate-800 font-bold rounded-xl shadow-lg shadow-green-900/20 transition-all flex items-center justify-center gap-2 text-lg"
            >
              {loading ? "กำลังดำเนินการ..." : "ยืนยันการเติมเงิน"}
            </button>
            <p className="text-center text-xs text-slate-400 mt-4">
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

  const homeColor = reverseColors ? (home > away ? 'bg-blue-400' : 'bg-slate-500') : (home > away ? 'bg-green-500' : 'bg-slate-500');
  const awayColor = reverseColors ? (away > home ? 'bg-blue-400' : 'bg-slate-500') : (away > home ? 'bg-green-500' : 'bg-slate-500');

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="font-bold text-slate-800">{home}</span>
        <span className="text-slate-400">{label}</span>
        <span className="font-bold text-slate-800">{away}</span>
      </div>
      <div className="flex h-2 bg-white/60 backdrop-blur-lg shadow-sm border-white/40 backdrop-blur-md rounded-full overflow-hidden gap-1">
        <div className={`h-full ${homeColor} rounded-l-full`} style={{ width: `${homePercent}%` }} />
        <div className={`h-full ${awayColor} rounded-r-full`} style={{ width: `${awayPercent}%` }} />
      </div>
    </div>
  );
}


