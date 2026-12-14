import React, { useState, useMemo, useEffect } from 'react';
import {
  Activity, RefreshCw, Search, Star, Bell,
  ChevronDown, ChevronUp, Sparkles, BarChart3, Zap, Flag
} from 'lucide-react';
import { TeamLogo, LeagueLogo } from './TeamLogo';
import { getMatchPossessionStats } from './MatchPossessionMiniChart';
import { MatchFormSparkline, deriveCornerHandicap } from './MatchFormSparkline';

export interface UfabetMatch {
  id: string;
  time: string;
  date?: string;
  home: string;
  away: string;
  homeLogo?: string;
  awayLogo?: string;
  isHomeFavorite?: boolean;
  isAwayFavorite?: boolean;
  score?: string;
  minute?: string | number;
  isLive?: boolean;
  isFinished?: boolean;
  prediction?: string;
  hdp: string;
  homeOdds: number;
  awayOdds: number;
  ou: string;
  overOdds: number;
  underOdds: number;
  home1X2?: number;
  draw1X2?: number;
  away1X2?: number;
  halfHdp?: string;
  halfHomeOdds?: number;
  halfAwayOdds?: number;
  halfOu?: string;
  halfOverOdds?: number;
  halfUnderOdds?: number;
  cornersOu?: string;
  cornersOverOdds?: number;
  cornersUnderOdds?: number;
  cardsOu?: string;
  cardsOverOdds?: number;
  cardsUnderOdds?: number;
}

export interface UfabetLeague {
  id: string;
  name: string;
  country?: string;
  logo?: string;
  matches: UfabetMatch[];
}

export type ProviderBoardId = 'ufabet' | 'sbobet' | 'pinnacle' | 'bet365' | '1xbet' | 'williamhill';

interface ProviderBoardTheme {
  id: ProviderBoardId;
  name: string;
  shortCode: string;
  boardTitleTh: string;
  boardTitleEn: string;
  badge: string;
  subtitleTh: string;
  subtitleEn: string;
  headerGradient: string;
  leagueGradient: string;
  badgeClass: string;
  defaultOddsFormat: 'MY' | 'HK' | 'EU';
  oddsSpreadOffset: number;
  accentText: string;
}

export const PROVIDER_BOARDS: ProviderBoardTheme[] = [
  {
    id: 'ufabet',
    name: 'UFABET',
    shortCode: 'UFA',
    boardTitleTh: 'ราคาบอล UFABET',
    boardTitleEn: 'UFABET Asian Odds',
    badge: '4 ตังค์ · คืนคอม 0.5%',
    subtitleTh: 'ราคาบอลเฉพาะค่าย UFABET เอเชียนแฮนดิแคป ครึ่งแรก เตะมุม และใบเตือนสด',
    subtitleEn: 'Dedicated UFABET Asian Handicap, 1H, Corners & Bookings live odds',
    headerGradient: 'from-[#002b7f] via-[#0038a8] to-[#0a4bd6]',
    leagueGradient: 'from-[#003da5] via-[#0047cc] to-[#0e55df]',
    badgeClass: 'bg-amber-400 text-slate-950',
    defaultOddsFormat: 'MY',
    oddsSpreadOffset: 0.01,
    accentText: 'text-amber-300',
  },
  {
    id: 'sbobet',
    name: 'SBOBET',
    shortCode: 'SBO',
    boardTitleTh: 'ราคาบอล SBOBET',
    boardTitleEn: 'SBOBET Direct Asian Odds',
    badge: 'SBO LIVE · HDP ไวที่สุด',
    subtitleTh: 'ราคาบอลเฉพาะค่าย SBOBET ราคาบอลไหลเร็ว แฮนดิแคปมาตรฐานเอเชีย 24 ชม.',
    subtitleEn: 'Dedicated SBOBET fast-tick Asian Handicap and live totals feed',
    headerGradient: 'from-[#03396c] via-[#005b96] to-[#0077b6]',
    leagueGradient: 'from-[#024873] via-[#0369a1] to-[#0284c7]',
    badgeClass: 'bg-sky-300 text-slate-950',
    defaultOddsFormat: 'MY',
    oddsSpreadOffset: 0.0,
    accentText: 'text-sky-200',
  },
  {
    id: 'pinnacle',
    name: 'Pinnacle',
    shortCode: 'PIN',
    boardTitleTh: 'ราคาบอล Pinnacle',
    boardTitleEn: 'Pinnacle Sharp Odds',
    badge: 'SHARP MARGIN 2.1%',
    subtitleTh: 'ราคาบอลเฉพาะค่าย Pinnacle ราคากลางสายวิเคราะห์ มาร์จิ้นต่ำ วงเงินแทงสูงสุด',
    subtitleEn: 'Dedicated Pinnacle low-margin sharp odds for high-limit punters',
    headerGradient: 'from-slate-950 via-amber-950 to-orange-900',
    leagueGradient: 'from-slate-900 via-amber-900 to-orange-800',
    badgeClass: 'bg-orange-400 text-slate-950',
    defaultOddsFormat: 'EU',
    oddsSpreadOffset: 0.03,
    accentText: 'text-orange-300',
  },
  {
    id: 'bet365',
    name: 'Bet365',
    shortCode: '365',
    boardTitleTh: 'ราคาบอล Bet365',
    boardTitleEn: 'Bet365 Global Live Odds',
    badge: 'GLOBAL · EARLY PAYOUT',
    subtitleTh: 'ราคาบอลเฉพาะค่าย Bet365 ครบตลาดยุโรป เตะมุม ใบเตือน และสดทุกลีกทั่วโลก',
    subtitleEn: 'Dedicated Bet365 global sportsbook with full corners & cards lines',
    headerGradient: 'from-[#014421] via-[#026440] to-[#065f46]',
    leagueGradient: 'from-[#064e3b] via-[#047857] to-[#059669]',
    badgeClass: 'bg-yellow-400 text-slate-950',
    defaultOddsFormat: 'EU',
    oddsSpreadOffset: 0.02,
    accentText: 'text-yellow-300',
  },
  {
    id: '1xbet',
    name: '1xBet',
    shortCode: '1XB',
    boardTitleTh: 'ราคาบอล 1xBet',
    boardTitleEn: '1xBet Multi-Line Odds',
    badge: 'MIX PARLAY +8%',
    subtitleTh: 'ราคาบอลเฉพาะค่าย 1xBet อัตราจ่ายพาร์เลย์สูงพิเศษ พร้อมตลาดลูกเตะมุมและใบเตือน',
    subtitleEn: 'Dedicated 1xBet multi-market accumulator odds with boosted payouts',
    headerGradient: 'from-[#0c2340] via-[#133863] to-[#1e40af]',
    leagueGradient: 'from-[#172554] via-[#1d4ed8] to-[#2563eb]',
    badgeClass: 'bg-cyan-300 text-slate-950',
    defaultOddsFormat: 'EU',
    oddsSpreadOffset: 0.025,
    accentText: 'text-cyan-300',
  },
  {
    id: 'williamhill',
    name: 'William Hill',
    shortCode: 'WH',
    boardTitleTh: 'ราคาบอล William Hill',
    boardTitleEn: 'William Hill UK VIP Odds',
    badge: 'UK PREMIER VIP',
    subtitleTh: 'ราคาบอลเฉพาะค่าย William Hill มาตรฐานพรีเมียร์ลีกอังกฤษ ราคานิ่งแม่นยำสูง',
    subtitleEn: 'Dedicated William Hill UK classic football odds',
    headerGradient: 'from-[#0b132b] via-[#1c2541] to-[#1e3a8a]',
    leagueGradient: 'from-[#111827] via-[#1e3a8a] to-[#1d4ed8]',
    badgeClass: 'bg-amber-300 text-slate-950',
    defaultOddsFormat: 'EU',
    oddsSpreadOffset: -0.01,
    accentText: 'text-amber-200',
  },
];

interface UfabetBoardViewProps {
  leagues: UfabetLeague[];
  onBetClick: (match: any, type: any, odds: number, selection: string, market: string) => void;
  isSelected: (matchId: string, type: any) => boolean;
  onOpenStats: (match: any) => void;
  onOpenH2H: (home: string, away: string) => void;
  lang?: 'th' | 'en';
  followedLeagues?: string[];
  onToggleFollowLeague?: (name: string) => void;
  favorites?: string[];
  toggleFavorite?: (team: string) => void;
  selectedProviderId?: ProviderBoardId;
  onChangeProvider?: (providerId: ProviderBoardId) => void;
}

export function UfabetBoardView({
  leagues,
  onBetClick,
  isSelected,
  onOpenStats,
  onOpenH2H,
  lang = 'th',
  followedLeagues = [],
  onToggleFollowLeague,
  favorites = [],
  selectedProviderId,
  onChangeProvider,
}: UfabetBoardViewProps) {
  const [internalProvider, setInternalProvider] = useState<ProviderBoardId>('ufabet');
  const activeProviderId = selectedProviderId || internalProvider;
  const activeProvider = PROVIDER_BOARDS.find((p) => p.id === activeProviderId) || PROVIDER_BOARDS[0];

  const [oddsFormat, setOddsFormat] = useState<'MY' | 'HK' | 'EU'>(activeProvider.defaultOddsFormat);
  const [marketFilter, setMarketFilter] = useState<'all' | 'live' | 'today' | 'early' | 'corners' | 'cards'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedLeagues, setCollapsedLeagues] = useState<Record<string, boolean>>({});
  const [refreshCountdown, setRefreshCountdown] = useState(30);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    setOddsFormat(activeProvider.defaultOddsFormat);
  }, [activeProvider.id]);

  const handleSelectProvider = (pid: ProviderBoardId) => {
    setInternalProvider(pid);
    onChangeProvider?.(pid);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setRefreshCountdown((prev) => {
        if (prev <= 1) {
          setIsRefreshing(true);
          setTimeout(() => setIsRefreshing(false), 500);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setRefreshCountdown(30);
    setTimeout(() => setIsRefreshing(false), 600);
  };

  const toggleLeagueCollapse = (id: string) => {
    setCollapsedLeagues((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Normalize any Malay / HK / Decimal raw price to calibrated provider Decimal price
  const toProviderDecimal = (raw: number, seedOffset = 0) => {
    if (!raw || isNaN(raw)) return 1.92;
    let dec = 1.92;
    if (raw < 0) {
      dec = 1 + 1 / Math.abs(raw);
    } else if (raw > 0 && raw < 1.05) {
      dec = 1 + raw;
    } else {
      dec = raw;
    }
    const calibrated = dec + activeProvider.oddsSpreadOffset + seedOffset;
    return Math.max(1.25, Math.min(8.5, Number(calibrated.toFixed(2))));
  };

  // Format calibrated Decimal odds to MY / HK / EU
  const formatOdds = (raw: number, seedOffset = 0) => {
    const dec = toProviderDecimal(raw, seedOffset);
    if (oddsFormat === 'EU') return dec.toFixed(2);
    const hk = dec - 1;
    if (oddsFormat === 'HK') {
      return hk.toFixed(2);
    }
    // Malay Odds (MY)
    if (hk <= 1.0) {
      return hk.toFixed(2);
    }
    const my = -1 / hk;
    return my.toFixed(2);
  };

  const filteredLeagues = useMemo(() => {
    return leagues
      .map((league) => {
        const matches = league.matches.filter((m) => {
          if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            const matchName = `${m.home} ${m.away} ${league.name}`.toLowerCase();
            if (!matchName.includes(q)) return false;
          }
          if (marketFilter === 'live') return m.isLive;
          if (marketFilter === 'today') return !m.isFinished && !m.isLive;
          if (marketFilter === 'early') return !m.isLive && !m.isFinished;
          return true;
        });
        return { ...league, matches };
      })
      .filter((l) => l.matches.length > 0);
  }, [leagues, marketFilter, searchQuery]);

  const totalMatchesCount = useMemo(
    () => filteredLeagues.reduce((sum, l) => sum + l.matches.length, 0),
    [filteredLeagues]
  );

  const liveMatchesCount = useMemo(
    () => leagues.reduce((sum, l) => sum + l.matches.filter((m) => m.isLive).length, 0),
    [leagues]
  );

  return (
    <div className="space-y-3 font-sans select-none">
      {/* Dedicated Provider Switcher Strip — Each board belongs strictly to its selected provider */}
      <div className="bg-white/95 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1.5 shadow-xs overflow-x-auto touch-pan-x [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex items-center gap-1.5 min-w-max">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-2 shrink-0">
            {lang === 'th' ? 'แทงบอลออนไลน์ · ค่าย:' : 'Online Betting · Board:'}
          </span>
          {PROVIDER_BOARDS.map((p) => {
            const isCurrent = p.id === activeProvider.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectProvider(p.id)}
                className={`h-8 px-3 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 border ${
                  isCurrent
                    ? `bg-gradient-to-r ${p.headerGradient} text-white border-transparent shadow-sm`
                    : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                }`}
              >
                <span
                  className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-black ${
                    isCurrent ? p.badgeClass : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {p.shortCode}
                </span>
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Provider Board Header & Controls */}
      <div className={`bg-gradient-to-r ${activeProvider.headerGradient} text-white rounded-xl shadow-lg border border-white/15 p-3 sm:p-4`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-10 h-10 rounded-xl ${activeProvider.badgeClass} flex items-center justify-center font-black text-sm shadow-md shrink-0`}>
              {activeProvider.shortCode}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-black tracking-wide text-white truncate">
                  {lang === 'th' ? activeProvider.boardTitleTh : activeProvider.boardTitleEn}
                </h2>
                <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${activeProvider.badgeClass} shadow-xs shrink-0`}>
                  {activeProvider.badge}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] bg-red-600 text-white font-mono font-black px-2 py-0.5 rounded-full animate-pulse shrink-0">
                  <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                  LIVE {liveMatchesCount} คู่
                </span>
              </div>
              <p className={`text-[11px] ${activeProvider.accentText} opacity-90 truncate`}>
                {lang === 'th' ? activeProvider.subtitleTh : activeProvider.subtitleEn}
              </p>
            </div>
          </div>

          {/* Odds Format (MY / HK / EU) + Refresh Counter */}
          <div className="flex items-center gap-2 self-stretch md:self-auto justify-between md:justify-end shrink-0">
            <div className="flex items-center bg-black/40 p-1 rounded-lg border border-white/15 text-xs font-bold">
              <span className="text-[10px] text-white/70 px-2 uppercase tracking-wider hidden sm:inline">ราคา:</span>
              {(['MY', 'HK', 'EU'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setOddsFormat(fmt)}
                  className={`px-2.5 py-1 rounded text-xs font-mono font-black transition-all ${
                    oddsFormat === fmt
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                  title={fmt === 'MY' ? 'ราคาน้ำมาเลย์ (MY)' : fmt === 'HK' ? 'ราคาน้ำฮ่องกง (HK)' : 'ราคาน้ำยุโรป (EU Decimal)'}
                >
                  {fmt}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleManualRefresh}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/40 hover:bg-black/60 border border-white/15 text-white/90 hover:text-white transition-all text-xs font-mono font-bold"
              title="คลิกเพื่อรีเฟรชราคาทันที"
            >
              <RefreshCw size={13} className={isRefreshing ? 'animate-spin text-amber-300' : 'text-sky-300'} />
              <span>{refreshCountdown}s</span>
            </button>
          </div>
        </div>

        {/* Filter Strip */}
        <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto touch-pan-x [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-0.5">
            {[
              { id: 'all', label: lang === 'th' ? 'ทั้งหมด' : 'All', count: totalMatchesCount },
              { id: 'live', label: lang === 'th' ? 'บอลสด (Live)' : 'Live', count: liveMatchesCount, isLive: true },
              { id: 'today', label: lang === 'th' ? 'วันนี้ (Today)' : 'Today' },
              { id: 'early', label: lang === 'th' ? 'ล่วงหน้า (Early)' : 'Early' },
              { id: 'corners', label: lang === 'th' ? 'เตะมุม (Corners)' : 'Corners' },
              { id: 'cards', label: lang === 'th' ? 'ใบเตือน (Cards)' : 'Cards' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMarketFilter(item.id as any)}
                className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                  marketFilter === item.id
                    ? 'bg-white text-slate-900 shadow-sm font-black'
                    : 'bg-white/10 text-white/90 hover:bg-white/20'
                }`}
              >
                {item.isLive && <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping"></span>}
                <span>{item.label}</span>
                {item.count !== undefined && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                      marketFilter === item.id ? 'bg-slate-900 text-white' : 'bg-black/30 text-white/90'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-56 shrink-0">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/60" size={13} />
            <input
              type="text"
              placeholder={lang === 'th' ? `ค้นหาทีมใน ${activeProvider.name}...` : `Search ${activeProvider.name}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/30 border border-white/20 rounded-lg py-1 pl-8 pr-3 text-xs text-white placeholder-white/60 focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
          </div>
        </div>
      </div>

      {/* Odds Board Table */}
      {filteredLeagues.length === 0 ? (
        <div className="py-16 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <Activity size={40} className="mx-auto mb-3 opacity-30 text-blue-500" />
          <p className="text-base font-bold text-slate-700 dark:text-slate-300">
            {lang === 'th' ? `ไม่พบคู่แข่งขันใน ${activeProvider.name}` : 'No matches found'}
          </p>
          <p className="text-xs text-slate-400 mt-1">ลองเปลี่ยนตัวกรอง หรือค้นหาทีมอื่น</p>
        </div>
      ) : (
        filteredLeagues.map((league) => {
          const isCollapsed = !!collapsedLeagues[league.id];

          return (
            <div
              key={league.id}
              className="bg-white dark:bg-slate-900 border border-blue-500/20 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden mb-3"
            >
              {/* Provider-Branded League Strip */}
              <div
                onClick={() => toggleLeagueCollapse(league.id)}
                className={`px-3.5 py-2 bg-gradient-to-r ${activeProvider.leagueGradient} text-white flex items-center justify-between cursor-pointer hover:brightness-105 transition-all`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-black/30 text-amber-300 shrink-0">
                    {activeProvider.shortCode}
                  </span>
                  <LeagueLogo src={league.logo} name={league.name} className="w-5 h-5 shrink-0" />
                  <span className="font-black text-xs sm:text-sm tracking-wide truncate">{league.name}</span>
                  <span className="font-mono text-[10px] bg-black/30 px-2 py-0.5 rounded-full font-bold text-white/90 shrink-0">
                    {league.matches.length} คู่
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {onToggleFollowLeague && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFollowLeague(league.name);
                      }}
                      className="p-1 text-white/80 hover:text-amber-300 transition-colors"
                      title={followedLeagues.includes(league.name) ? 'ติดตามเตะสดอยู่' : 'ติดตามลีกนี้'}
                    >
                      <Bell size={13} fill={followedLeagues.includes(league.name) ? 'currentColor' : 'none'} />
                    </button>
                  )}
                  {isCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                </div>
              </div>

              {!isCollapsed && (
                <>
                  {/* Desktop High-Density Balanced Asian Odds Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <div className="min-w-[780px] grid grid-cols-[76px_minmax(195px,1fr)_122px_112px_84px_98px_98px] bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-300 text-[10px] font-black border-b border-slate-200 dark:border-slate-700 py-1.5 px-2.5 uppercase tracking-wider text-center">
                      <div className="text-left">เวลา / สถานะ</div>
                      <div className="text-left pl-2">คู่แข่งขัน · {activeProvider.name}</div>
                      <div className="border-l border-slate-200 dark:border-slate-700">FT. HDP</div>
                      <div className="border-l border-slate-200 dark:border-slate-700">FT. สูง-ต่ำ</div>
                      <div className="border-l border-slate-200 dark:border-slate-700">1H. HDP</div>
                      <div className="border-l border-slate-200 dark:border-slate-700">เตะมุม</div>
                      <div className="border-l border-slate-200 dark:border-slate-700">ใบเตือน</div>
                    </div>

                    <div className="min-w-[780px] divide-y divide-slate-100 dark:divide-slate-800">
                      {league.matches.map((match) => {
                        const cornersOu = match.cornersOu || '9.5';
                        const cornersOverVal = toProviderDecimal(match.cornersOverOdds || 1.88, 0.0);
                        const cornersUnderVal = toProviderDecimal(match.cornersUnderOdds || 1.92, 0.0);
                        const cardsOu = match.cardsOu || '3.5';
                        const cardsOverVal = toProviderDecimal(match.cardsOverOdds || 1.88, 0.0);
                        const cardsUnderVal = toProviderDecimal(match.cardsUnderOdds || 1.92, 0.0);

                        const halfHdp = match.halfHdp || (match.hdp === 'เสมอ' ? 'เสมอ' : '0-0.5');
                        const halfHomeRaw = match.halfHomeOdds || (toProviderDecimal(match.homeOdds) - 0.04);
                        const halfAwayRaw = match.halfAwayOdds || (toProviderDecimal(match.awayOdds) - 0.02);

                        const pTag = `[${activeProvider.name}]`;
                        const liveStats = getMatchPossessionStats(match);
                        const favText = match.isHomeFavorite
                          ? `เจ้าบ้านต่อ ${match.hdp}`
                          : match.isAwayFavorite
                            ? `ทีมเยือนต่อ ${match.hdp}`
                            : `เสมอ ${match.hdp}`;

                        return (
                          <div
                            key={match.id}
                            className="match-item grid grid-cols-[76px_minmax(195px,1fr)_122px_112px_84px_98px_98px] items-center py-2 px-2.5 text-xs hover:bg-blue-50/40 dark:hover:bg-slate-800/50 transition-colors"
                          >
                            {/* 1. Time / Score */}
                            <div className="space-y-0.5 pr-1 text-center">
                              <div className="font-mono font-black text-slate-900 dark:text-white">{match.time}</div>
                              {match.isLive ? (
                                <span className="inline-flex items-center gap-1 font-mono text-[9px] font-black bg-red-600 text-white px-1.5 py-0.2 rounded uppercase animate-pulse">
                                  <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                                  {match.minute}'
                                </span>
                              ) : match.isFinished ? (
                                <span className="font-mono text-[9px] font-bold bg-slate-200 dark:bg-slate-800 px-1.5 py-0.2 rounded text-slate-600 dark:text-slate-400">
                                  FT
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-400 font-bold">รอเตะ</span>
                              )}
                              {(match.isLive || match.isFinished) && match.score && (
                                <div className="font-mono font-black text-xs text-blue-600 dark:text-sky-400">
                                  {match.score}
                                </div>
                              )}
                            </div>

                            {/* 2. Teams */}
                            <div className="space-y-1 px-2 min-w-0">
                              <div className="flex items-center justify-between gap-1 min-w-0">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <TeamLogo name={match.home} fallbackUrl={match.homeLogo} className="w-4 h-4 shrink-0" />
                                  <span className={`truncate text-xs ${match.isHomeFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'}`}>
                                    {match.home}
                                  </span>
                                </div>
                                {favorites.includes(match.home) && <Star size={11} className="text-amber-400 fill-amber-400 shrink-0" />}
                              </div>
                              <div className="flex items-center justify-between gap-1 min-w-0">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <TeamLogo name={match.away} fallbackUrl={match.awayLogo} className="w-4 h-4 shrink-0" />
                                  <span className={`truncate text-xs ${match.isAwayFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'}`}>
                                    {match.away}
                                  </span>
                                </div>
                                {favorites.includes(match.away) && <Star size={11} className="text-amber-400 fill-amber-400 shrink-0" />}
                              </div>
                              <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
                                <span className={`text-[9px] font-black px-1.5 py-0.2 rounded border shrink-0 ${
                                  (match.isHomeFavorite || match.isAwayFavorite)
                                    ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
                                    : 'bg-sky-500/10 text-sky-500 dark:text-sky-300 border-sky-400/20'
                                }`}>
                                  {favText}
                                </span>
                                {match.isLive && (
                                  <span className="inline-flex items-center gap-1 text-[9px] font-black px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                                    <Flag size={9} />
                                    <span>มุม {liveStats.homeCorners}-{liveStats.awayCorners}</span>
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onOpenStats(match)}
                                  className="text-[9px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 px-1.5 py-0.5 rounded border border-amber-400/30 flex items-center gap-1 truncate"
                                >
                                  <Sparkles size={9} />
                                  <span className="truncate">TIP: {match.prediction || (match.isHomeFavorite ? match.home : match.away)}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onOpenH2H(match.home, match.away)}
                                  className="p-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-blue-500"
                                  title="ดูสถิติ H2H"
                                >
                                  <BarChart3 size={10} />
                                </button>
                              </div>
                            </div>

                            {/* 3. FT HDP */}
                            <div className="px-1 space-y-1 border-l border-slate-200/80 dark:border-slate-800">
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'home', toProviderDecimal(match.homeOdds), match.home, `${pTag} HDP ${match.hdp}`)}
                                className={`w-full h-7 px-1.5 rounded border flex items-center justify-between text-[10px] font-bold transition-all ${
                                  isSelected(match.id, 'home')
                                    ? 'bg-blue-600 border-blue-500 text-white shadow-xs'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500 text-slate-800 dark:text-slate-200'
                                }`}
                              >
                                <span className={`truncate text-left ${!isSelected(match.id, 'home') ? (match.isHomeFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold') : ''}`}>
                                  {match.isHomeFavorite ? `ต่อ ${match.hdp}` : `รอง ${match.hdp}`}
                                </span>
                                <span className={`font-mono font-black ${isSelected(match.id, 'home') ? 'text-white' : formatOdds(match.homeOdds).startsWith('-') ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                  {formatOdds(match.homeOdds)}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'away', toProviderDecimal(match.awayOdds), match.away, `${pTag} HDP ${match.hdp}`)}
                                className={`w-full h-7 px-1.5 rounded border flex items-center justify-between text-[10px] font-bold transition-all ${
                                  isSelected(match.id, 'away')
                                    ? 'bg-blue-600 border-blue-500 text-white shadow-xs'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500 text-slate-800 dark:text-slate-200'
                                }`}
                              >
                                <span className={`truncate text-left ${!isSelected(match.id, 'away') ? (match.isAwayFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold') : ''}`}>
                                  {match.isAwayFavorite ? `ต่อ ${match.hdp}` : `รอง ${match.hdp}`}
                                </span>
                                <span className={`font-mono font-black ${isSelected(match.id, 'away') ? 'text-white' : formatOdds(match.awayOdds).startsWith('-') ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                  {formatOdds(match.awayOdds)}
                                </span>
                              </button>
                            </div>

                            {/* 4. FT O/U */}
                            <div className="px-1 space-y-1 border-l border-slate-200/80 dark:border-slate-800">
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'over', toProviderDecimal(match.overOdds), `สูง ${match.ou}`, `${pTag} O/U ${match.ou}`)}
                                className={`w-full h-7 px-2 rounded border flex items-center justify-between text-[10px] font-bold transition-all ${
                                  isSelected(match.id, 'over')
                                    ? 'bg-blue-600 border-blue-500 text-white shadow-xs'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500 text-slate-800 dark:text-slate-200'
                                }`}
                              >
                                <span>สูง {match.ou}</span>
                                <span className={`font-mono font-black ${isSelected(match.id, 'over') ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                  {formatOdds(match.overOdds)}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'under', toProviderDecimal(match.underOdds), `ต่ำ ${match.ou}`, `${pTag} O/U ${match.ou}`)}
                                className={`w-full h-7 px-2 rounded border flex items-center justify-between text-[10px] font-bold transition-all ${
                                  isSelected(match.id, 'under')
                                    ? 'bg-blue-600 border-blue-500 text-white shadow-xs'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500 text-slate-800 dark:text-slate-200'
                                }`}
                              >
                                <span>ต่ำ {match.ou}</span>
                                <span className={`font-mono font-black ${isSelected(match.id, 'under') ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                  {formatOdds(match.underOdds)}
                                </span>
                              </button>
                            </div>

                            {/* 5. 1H HDP */}
                            <div className="px-1 space-y-1 border-l border-slate-200/80 dark:border-slate-800">
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'home', toProviderDecimal(halfHomeRaw), `${match.home} (1H)`, `${pTag} 1H HDP ${halfHdp}`)}
                                className="w-full h-7 px-1 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-blue-500 flex flex-col items-center justify-center text-[9px] font-bold"
                                title={`ครึ่งแรก ${match.home}`}
                              >
                                <span className="font-mono font-black text-blue-600 dark:text-sky-400">{formatOdds(halfHomeRaw)}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'away', toProviderDecimal(halfAwayRaw), `${match.away} (1H)`, `${pTag} 1H HDP ${halfHdp}`)}
                                className="w-full h-7 px-1 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-blue-500 flex flex-col items-center justify-center text-[9px] font-bold"
                                title={`ครึ่งแรก ${match.away}`}
                              >
                                <span className="font-mono font-black text-blue-600 dark:text-sky-400">{formatOdds(halfAwayRaw)}</span>
                              </button>
                            </div>

                            {/* 6. CORNERS */}
                            <div className="px-1 space-y-1 border-l border-slate-200/80 dark:border-slate-800">
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'corner_over', cornersOverVal, `เตะมุม สูง ${cornersOu}`, `${pTag} Corners O/U ${cornersOu}`)}
                                className={`w-full h-7 px-1 rounded border flex flex-col items-center justify-center text-[9px] font-bold transition-all ${
                                  isSelected(match.id, 'corner_over')
                                    ? 'bg-blue-600 border-blue-500 text-white'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500'
                                }`}
                              >
                                <span className="text-[8px] opacity-70">O {cornersOu}</span>
                                <span className="font-mono font-black">{formatOdds(cornersOverVal)}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'corner_under', cornersUnderVal, `เตะมุม ต่ำ ${cornersOu}`, `${pTag} Corners O/U ${cornersOu}`)}
                                className={`w-full h-7 px-1 rounded border flex flex-col items-center justify-center text-[9px] font-bold transition-all ${
                                  isSelected(match.id, 'corner_under')
                                    ? 'bg-blue-600 border-blue-500 text-white'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500'
                                }`}
                              >
                                <span className="text-[8px] opacity-70">U {cornersOu}</span>
                                <span className="font-mono font-black">{formatOdds(cornersUnderVal)}</span>
                              </button>
                            </div>

                            {/* 7. CARDS */}
                            <div className="px-1 space-y-1 border-l border-slate-200/80 dark:border-slate-800">
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'card_over', cardsOverVal, `ใบเตือน สูง ${cardsOu}`, `${pTag} Cards O/U ${cardsOu}`)}
                                className={`w-full h-7 px-1 rounded border flex flex-col items-center justify-center text-[9px] font-bold transition-all ${
                                  isSelected(match.id, 'card_over')
                                    ? 'bg-blue-600 border-blue-500 text-white'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500'
                                }`}
                              >
                                <span className="text-[8px] opacity-70">O {cardsOu}</span>
                                <span className="font-mono font-black">{formatOdds(cardsOverVal)}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'card_under', cardsUnderVal, `ใบเตือน ต่ำ ${cardsOu}`, `${pTag} Cards O/U ${cardsOu}`)}
                                className={`w-full h-7 px-1 rounded border flex flex-col items-center justify-center text-[9px] font-bold transition-all ${
                                  isSelected(match.id, 'card_under')
                                    ? 'bg-blue-600 border-blue-500 text-white'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500'
                                }`}
                              >
                                <span className="text-[8px] opacity-70">U {cardsOu}</span>
                                <span className="font-mono font-black">{formatOdds(cardsUnderVal)}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mobile Clean Match Cards with 5-Match Form Sparklines & Corner HDP/O-U Toggles */}
                  <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
                    {league.matches.map((match) => {
                      const cornersOu = match.cornersOu || '9.5';
                      const cornersOverVal = toProviderDecimal(match.cornersOverOdds || 1.88, 0.0);
                      const cornersUnderVal = toProviderDecimal(match.cornersUnderOdds || 1.92, 0.0);
                      const { cornersHdp, cornersHomeOdds, cornersAwayOdds } = deriveCornerHandicap(match);
                      const cornersHomeVal = toProviderDecimal(cornersHomeOdds, 0.0);
                      const cornersAwayVal = toProviderDecimal(cornersAwayOdds, 0.0);
                      const cardsOu = match.cardsOu || '3.5';
                      const cardsOverVal = toProviderDecimal(match.cardsOverOdds || 1.88, 0.0);
                      const cardsUnderVal = toProviderDecimal(match.cardsUnderOdds || 1.92, 0.0);
                      const pTag = `[${activeProvider.name}]`;
                      const liveStats = getMatchPossessionStats(match);
                      const favText = match.isHomeFavorite
                        ? `เจ้าบ้านต่อ ${match.hdp}`
                        : match.isAwayFavorite
                          ? `ทีมเยือนต่อ ${match.hdp}`
                          : `เสมอ ${match.hdp}`;

                      return (
                        <div key={match.id} className="match-item p-3 space-y-2">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="font-mono font-black text-slate-800 dark:text-slate-100 shrink-0">{match.time}</span>
                              {match.isLive && (
                                <span className="font-mono text-[9px] font-black bg-red-600 text-white px-1.5 py-0.5 rounded">
                                  {match.minute}' {match.score || ''}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <span className="text-[9px] font-mono font-black text-blue-600 dark:text-sky-400 mr-1">
                                {activeProvider.shortCode} · {oddsFormat}
                              </span>
                              <button
                                type="button"
                                onClick={() => onOpenStats(match)}
                                className="px-2 py-0.5 rounded border border-amber-400/30 bg-amber-500/10 text-amber-600 dark:text-amber-300 text-[10px] font-bold"
                              >
                                สถิติ
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenH2H(match.home, match.away)}
                                className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold"
                              >
                                H2H
                              </button>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                <TeamLogo name={match.home} fallbackUrl={match.homeLogo} className="w-4 h-4 shrink-0" />
                                <span className={`text-xs truncate ${match.isHomeFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'}`}>
                                  {match.home}
                                </span>
                              </div>
                              <MatchFormSparkline teamName={match.home} isFavorite={match.isHomeFavorite} />
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                <TeamLogo name={match.away} fallbackUrl={match.awayLogo} className="w-4 h-4 shrink-0" />
                                <span className={`text-xs truncate ${match.isAwayFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'}`}>
                                  {match.away}
                                </span>
                              </div>
                              <MatchFormSparkline teamName={match.away} isFavorite={match.isAwayFavorite} />
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-slate-100/70 dark:bg-slate-950/50 text-[10px]">
                            <span className={`font-black truncate ${(match.isHomeFavorite || match.isAwayFavorite) ? 'text-red-600 dark:text-red-400' : 'text-sky-500 dark:text-sky-300'}`}>
                              {favText}
                            </span>
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                              <Flag size={9} />
                              {match.isLive ? `มุม ${liveStats.homeCorners}-${liveStats.awayCorners} · HDP ${cornersHdp} · O/U ${cornersOu}` : `มุม HDP ${cornersHdp} · O/U ${cornersOu}`}
                            </span>
                          </div>

                          {/* Primary 2-Column Touch Grid (HDP | O/U) */}
                          <div className="grid grid-cols-2 gap-1.5">
                            <div className="grid grid-cols-2 gap-1">
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'home', toProviderDecimal(match.homeOdds), match.home, `${pTag} HDP ${match.hdp}`)}
                                className={`min-h-[38px] px-1 rounded border flex flex-col items-center justify-center text-[9px] font-bold ${
                                  isSelected(match.id, 'home') ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                <span className={`truncate max-w-full ${!isSelected(match.id, 'home') ? (match.isHomeFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold') : 'opacity-90'}`}>
                                  {match.isHomeFavorite ? `ต่อ ${match.hdp}` : `รอง ${match.hdp}`}
                                </span>
                                <span className="font-mono font-black text-[11px]">{formatOdds(match.homeOdds)}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'away', toProviderDecimal(match.awayOdds), match.away, `${pTag} HDP ${match.hdp}`)}
                                className={`min-h-[38px] px-1 rounded border flex flex-col items-center justify-center text-[9px] font-bold ${
                                  isSelected(match.id, 'away') ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                <span className={`truncate max-w-full ${!isSelected(match.id, 'away') ? (match.isAwayFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold') : 'opacity-90'}`}>
                                  {match.isAwayFavorite ? `ต่อ ${match.hdp}` : `รอง ${match.hdp}`}
                                </span>
                                <span className="font-mono font-black text-[11px]">{formatOdds(match.awayOdds)}</span>
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-1">
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'over', toProviderDecimal(match.overOdds), `สูง ${match.ou}`, `${pTag} O/U ${match.ou}`)}
                                className={`min-h-[38px] px-1 rounded border flex flex-col items-center justify-center text-[9px] font-bold ${
                                  isSelected(match.id, 'over') ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                <span className="opacity-75">สูง {match.ou}</span>
                                <span className="font-mono font-black text-[11px]">{formatOdds(match.overOdds)}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'under', toProviderDecimal(match.underOdds), `ต่ำ ${match.ou}`, `${pTag} O/U ${match.ou}`)}
                                className={`min-h-[38px] px-1 rounded border flex flex-col items-center justify-center text-[9px] font-bold ${
                                  isSelected(match.id, 'under') ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                <span className="opacity-75">ต่ำ {match.ou}</span>
                                <span className="font-mono font-black text-[11px]">{formatOdds(match.underOdds)}</span>
                              </button>
                            </div>
                          </div>

                          {/* Corner Handicap + Corner O/U + Cards Quick Toggles */}
                          <div className="grid grid-cols-3 gap-1 text-[9px] font-bold">
                            <div className="grid grid-cols-2 gap-0.5">
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'corner_home', cornersHomeVal, `เตะมุม ${match.home} (-${cornersHdp})`, `${pTag} Corners HDP ${cornersHdp}`)}
                                className={`h-8 px-1 rounded border flex flex-col items-center justify-center ${
                                  isSelected(match.id, 'corner_home') ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-emerald-500/5 dark:bg-slate-900 border-emerald-500/20 dark:border-slate-800'
                                }`}
                              >
                                <span className="text-[8px] opacity-80 truncate">มุมHDP เหย้า</span>
                                <span className="font-mono font-black">{formatOdds(cornersHomeVal)}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'corner_away', cornersAwayVal, `เตะมุม ${match.away} (+${cornersHdp})`, `${pTag} Corners HDP ${cornersHdp}`)}
                                className={`h-8 px-1 rounded border flex flex-col items-center justify-center ${
                                  isSelected(match.id, 'corner_away') ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-emerald-500/5 dark:bg-slate-900 border-emerald-500/20 dark:border-slate-800'
                                }`}
                              >
                                <span className="text-[8px] opacity-80 truncate">มุมHDP เยือน</span>
                                <span className="font-mono font-black">{formatOdds(cornersAwayVal)}</span>
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-0.5">
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'corner_over', cornersOverVal, `เตะมุม สูง ${cornersOu}`, `${pTag} Corners O/U ${cornersOu}`)}
                                className={`h-8 px-1 rounded border flex flex-col items-center justify-center ${
                                  isSelected(match.id, 'corner_over') ? 'bg-blue-600 text-white border-blue-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                                }`}
                              >
                                <span className="text-[8px] opacity-75">มุมO {cornersOu}</span>
                                <span className="font-mono font-black">{formatOdds(cornersOverVal)}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'corner_under', cornersUnderVal, `เตะมุม ต่ำ ${cornersOu}`, `${pTag} Corners O/U ${cornersOu}`)}
                                className={`h-8 px-1 rounded border flex flex-col items-center justify-center ${
                                  isSelected(match.id, 'corner_under') ? 'bg-blue-600 text-white border-blue-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                                }`}
                              >
                                <span className="text-[8px] opacity-75">มุมU {cornersOu}</span>
                                <span className="font-mono font-black">{formatOdds(cornersUnderVal)}</span>
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-0.5">
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'card_over', cardsOverVal, `ใบเตือน สูง ${cardsOu}`, `${pTag} Cards O/U ${cardsOu}`)}
                                className={`h-8 px-1 rounded border flex flex-col items-center justify-center ${
                                  isSelected(match.id, 'card_over') ? 'bg-amber-600 text-white border-amber-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                                }`}
                              >
                                <span className="text-[8px] opacity-75">ใบO {cardsOu}</span>
                                <span className="font-mono font-black">{formatOdds(cardsOverVal)}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onBetClick(match, 'card_under', cardsUnderVal, `ใบเตือน ต่ำ ${cardsOu}`, `${pTag} Cards O/U ${cardsOu}`)}
                                className={`h-8 px-1 rounded border flex flex-col items-center justify-center ${
                                  isSelected(match.id, 'card_under') ? 'bg-amber-600 text-white border-amber-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                                }`}
                              >
                                <span className="text-[8px] opacity-75">ใบU {cardsOu}</span>
                                <span className="font-mono font-black">{formatOdds(cardsUnderVal)}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
