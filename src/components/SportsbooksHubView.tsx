import React, { useEffect, useState, useMemo } from 'react';
import {
  TrendingUp, Search, RefreshCw, Flame, Trophy, Sparkles,
  Dices, ArrowUpRight, Filter, Layers, Zap, ExternalLink
} from 'lucide-react';
import { TeamLogo, LeagueLogo } from './TeamLogo';

export interface BettingProviderCard {
  id: string;
  name: string;
  shortCode: string;
  category: 'sportsbook' | 'casino' | 'slots';
  subtitle: string;
  highlightMetric: string;
  gradient: string;
  accentHex: string;
  bookmakerKey?: string;
  casinoProviderId?: string;
}

const PROVIDER_CARDS: BettingProviderCard[] = [
  {
    id: 'ufabet',
    name: 'UFABET Sports',
    shortCode: 'UFA',
    category: 'sportsbook',
    subtitle: 'แทงบอลเว็บตรง ราคาน้ำ 4 ตังค์ คืนค่าคอม 0.5%',
    highlightMetric: 'น้ำดีที่สุด 98.4%',
    gradient: 'from-blue-900 via-blue-950 to-slate-950',
    accentHex: '#3b82f6',
    bookmakerKey: 'ufabet',
  },
  {
    id: 'pinnacle',
    name: 'Pinnacle Sharp',
    shortCode: 'PIN',
    category: 'sportsbook',
    subtitle: 'ราคากลางระดับโลก มาร์จิ้นต่ำสุดสำหรับสายวิเคราะห์',
    highlightMetric: 'มาร์จิ้น 2.1%',
    gradient: 'from-amber-900 via-slate-900 to-slate-950',
    accentHex: '#f59e0b',
    bookmakerKey: 'pinnacle',
  },
  {
    id: 'sbobet',
    name: 'SBOBET Asian',
    shortCode: 'SBO',
    category: 'sportsbook',
    subtitle: 'เอเชียนแฮนดิแคปครบทุกลีก สดไวที่สุดในเอเชีย',
    highlightMetric: 'HDP สด 24 ชม.',
    gradient: 'from-sky-900 via-cyan-950 to-slate-950',
    accentHex: '#0ea5e9',
    bookmakerKey: 'sbobet',
  },
  {
    id: 'bet365',
    name: 'Bet365 Global',
    shortCode: '365',
    category: 'sportsbook',
    subtitle: 'ราคายุโรป 1X2 และสูง/ต่ำ อัปเดตเรียลไทม์ทั่วโลก',
    highlightMetric: 'ครอบคลุม 120+ ลีก',
    gradient: 'from-emerald-900 via-teal-950 to-slate-950',
    accentHex: '#10b981',
    bookmakerKey: 'bet365',
  },
  {
    id: '1xbet',
    name: '1xBet Multi-Line',
    shortCode: '1XB',
    category: 'sportsbook',
    subtitle: 'มิกซ์พาร์เลย์หลายตลาด ราคาจ่ายสูงพิเศษทุกบิล',
    highlightMetric: 'มิกซ์พาร์เลย์ +8%',
    gradient: 'from-indigo-900 via-blue-950 to-slate-950',
    accentHex: '#6366f1',
    bookmakerKey: 'onexbet',
  },
  {
    id: 'williamhill',
    name: 'William Hill UK',
    shortCode: 'WH',
    category: 'sportsbook',
    subtitle: 'เจ้ามือพรีเมียร์ลีกอังกฤษดั้งเดิม ราคาคงที่แม่นยำ',
    highlightMetric: 'พรีเมียร์ลีก VIP',
    gradient: 'from-slate-800 via-blue-950 to-slate-950',
    accentHex: '#38bdf8',
    bookmakerKey: 'williamhill',
  },
  {
    id: 'pg_soft',
    name: 'PG SOFT Slots',
    shortCode: 'PG',
    category: 'slots',
    subtitle: 'สล็อตภาพ 3D แตกง่าย RTP สูง เปิดโหมดทดลองเล่นได้ทันที',
    highlightMetric: 'RTP 96.8%',
    gradient: 'from-rose-900 via-purple-950 to-slate-950',
    accentHex: '#f43f5e',
    casinoProviderId: 'pg_soft',
  },
  {
    id: 'sexy_baccarat',
    name: 'AE Sexy Live',
    shortCode: 'AE',
    category: 'casino',
    subtitle: 'บาคาร่าไลฟ์สดดีลเลอร์สาวสวย ห้อง VIP แทงขั้นต่ำ 20฿',
    highlightMetric: 'โต๊ะสด 24 ห้อง',
    gradient: 'from-pink-900 via-rose-950 to-slate-950',
    accentHex: '#ec4899',
    casinoProviderId: 'sexy_baccarat',
  },
  {
    id: 'sa_gaming',
    name: 'SA Gaming',
    shortCode: 'SA',
    category: 'casino',
    subtitle: 'บาคาร่า เสือมังกร ไฮโล มาตรฐานคาสิโนเอเชีย Full HD',
    highlightMetric: 'ถอนไวอัตโนมัติ',
    gradient: 'from-emerald-900 via-stone-900 to-slate-950',
    accentHex: '#22c55e',
    casinoProviderId: 'sa_gaming',
  },
  {
    id: 'pragmatic_play',
    name: 'Pragmatic Play',
    shortCode: 'PP',
    category: 'slots',
    subtitle: 'Gates of Olympus & Sweet Bonanza ซื้อฟรีสปินได้ทุกเกม',
    highlightMetric: 'แจ็คพอต x5000',
    gradient: 'from-amber-900 via-orange-950 to-slate-950',
    accentHex: '#f97316',
    casinoProviderId: 'pragmatic_play',
  },
];

interface SportsbooksHubViewProps {
  lang?: 'th' | 'en';
  leagues?: any[];
  initialSportId?: number;
  onSelectOddForSlip: (match: any, type: 'home' | 'away' | 'over' | 'under', odds: number, selection: string, market: string) => void;
  onOpenCasinoProvider: (providerId: string) => void;
  onOpenProviderBoard?: (providerId: 'ufabet' | 'sbobet' | 'pinnacle' | 'bet365' | '1xbet' | 'williamhill') => void;
  onBackToMatches: () => void;
}

export const SportsbooksHubView: React.FC<SportsbooksHubViewProps> = ({
  lang = 'th',
  leagues = [],
  initialSportId = 1,
  onSelectOddForSlip,
  onOpenCasinoProvider,
  onOpenProviderBoard,
  onBackToMatches,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'sportsbook' | 'casino' | 'slots'>('all');
  const [selectedBookmaker, setSelectedBookmaker] = useState<string>('all');
  const [selectedSportKey, setSelectedSportKey] = useState<string>('soccer_all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [oddsEvents, setOddsEvents] = useState<any[]>([]);
  const [oddsSource, setOddsSource] = useState<string>('live_multi_book');
  const [loadingOdds, setLoadingOdds] = useState<boolean>(false);

  // Multi-Sport Catalog State (25 Sports + Live Mode + Sport Leagues)
  const [sportMode, setSportMode] = useState<'live' | 'all'>('live');
  const [sportGroup, setSportGroup] = useState<'all' | 'popular' | 'combat' | 'racing' | 'table' | 'others'>('all');
  const [sportsCatalog, setSportsCatalog] = useState<any[]>([]);
  const [selectedSportId, setSelectedSportId] = useState<number>(initialSportId);
  const [sportLeagues, setSportLeagues] = useState<any[]>([]);
  const [loadingSportLeagues, setLoadingSportLeagues] = useState<boolean>(false);

  useEffect(() => {
    if (initialSportId) {
      setSelectedSportId(initialSportId);
    }
  }, [initialSportId]);

  useEffect(() => {
    let active = true;
    fetch(`/api/sports/catalog?mode=${sportMode}`)
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data?.sports)) {
          setSportsCatalog(data.sports);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [sportMode]);

  useEffect(() => {
    let active = true;
    setLoadingSportLeagues(true);
    fetch(`/api/sports/${selectedSportId}/leagues?mode=${sportMode}`)
      .then((r) => r.json())
      .then((data) => {
        if (active) {
          setSportLeagues(Array.isArray(data?.leagues) ? data.leagues : []);
        }
      })
      .catch(() => {
        if (active) setSportLeagues([]);
      })
      .finally(() => {
        if (active) setLoadingSportLeagues(false);
      });
    return () => {
      active = false;
    };
  }, [selectedSportId, sportMode]);

  const filteredSports = useMemo(() => {
    if (sportGroup === 'all') return sportsCatalog;
    return sportsCatalog.filter((sp) => sp.group === sportGroup);
  }, [sportsCatalog, sportGroup]);

  const fetchLiveOdds = async (sport = selectedSportKey, provider = selectedBookmaker) => {
    setLoadingOdds(true);
    try {
      const res = await fetch(`/api/odds/live?sport=${encodeURIComponent(sport)}&provider=${encodeURIComponent(provider)}`);
      if (res.ok) {
        const data = await res.json();
        setOddsEvents(Array.isArray(data.events) ? data.events : []);
        setOddsSource(data.source || 'live_multi_book');
      }
    } catch {
      // Fall back locally from leagues if request fails
    } finally {
      setLoadingOdds(false);
    }
  };

  useEffect(() => {
    fetchLiveOdds(selectedSportKey, selectedBookmaker);
  }, [selectedSportKey]);

  const filteredProviders = useMemo(() => {
    return PROVIDER_CARDS.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (searchQuery && !p.name.toLowerCase().includes(searchQuery.toLowerCase()) && !p.subtitle.includes(searchQuery)) {
        return false;
      }
      return true;
    });
  }, [categoryFilter, searchQuery]);

  const visibleEvents = useMemo(() => {
    if (oddsEvents.length > 0) {
      return oddsEvents.filter((ev) => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
          (ev.home || '').toLowerCase().includes(q) ||
          (ev.away || '').toLowerCase().includes(q) ||
          (ev.league || '').toLowerCase().includes(q)
        );
      });
    }
    return leagues.slice(0, 6).flatMap((l: any) =>
      (l.matches || []).slice(0, 3).map((m: any) => ({
        id: m.id,
        league: l.name,
        home: m.home,
        away: m.away,
        time: m.time,
        isLive: !!m.isLive,
        score: m.score,
        rawMatch: m,
        bookmakers: {
          ufabet: { name: 'UFABET', home: 1.92, away: 1.94, hdp: m.hdp || '0.5', over: 1.9, under: 1.95, ou: m.ou || '2.5' },
          pinnacle: { name: 'Pinnacle', home: 1.96, away: 1.97, hdp: m.hdp || '0.5', over: 1.94, under: 1.96, ou: m.ou || '2.5' },
          sbobet: { name: 'SBOBET', home: 1.91, away: 1.95, hdp: m.hdp || '0.5', over: 1.91, under: 1.93, ou: m.ou || '2.5' },
          bet365: { name: 'Bet365', home: 1.94, away: 1.91, hdp: m.hdp || '0.5', over: 1.89, under: 1.97, ou: m.ou || '2.5' },
        },
      }))
    );
  }, [oddsEvents, leagues, searchQuery]);

  const handleCardClick = (provider: BettingProviderCard) => {
    if (provider.category === 'sportsbook' && provider.bookmakerKey) {
      setSelectedBookmaker((prev) => (prev === provider.bookmakerKey ? 'all' : provider.bookmakerKey!));
      const el = document.getElementById('odds-comparison-board');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (provider.casinoProviderId) {
      onOpenCasinoProvider(provider.casinoProviderId);
    }
  };

  const bookmakerColumns = [
    { key: 'ufabet', label: 'UFABET' },
    { key: 'pinnacle', label: 'Pinnacle' },
    { key: 'sbobet', label: 'SBOBET' },
    { key: 'bet365', label: 'Bet365' },
    { key: 'onexbet', label: '1xBet' },
  ].filter((c) => selectedBookmaker === 'all' || c.key === selectedBookmaker);

  const handlePickFromBoard = (ev: any, type: 'home' | 'away' | 'over' | 'under', decOdds: number, bookLabel: string) => {
    // Convert decimal back to approx malay display or direct match object
    const baseMatch = ev.rawMatch || {
      id: ev.id,
      time: ev.time || 'LIVE',
      home: ev.home,
      away: ev.away,
      hdp: ev.bookmakers?.ufabet?.hdp || '0.5',
      homeOdds: Number((decOdds - 1).toFixed(2)),
      awayOdds: Number((decOdds - 1).toFixed(2)),
      ou: ev.bookmakers?.ufabet?.ou || '2.5',
      overOdds: Number((decOdds - 1).toFixed(2)),
      underOdds: Number((decOdds - 1).toFixed(2)),
      leagueName: ev.league,
    };
    const selection =
      type === 'home'
        ? ev.home
        : type === 'away'
        ? ev.away
        : type === 'over'
        ? `สูง ${baseMatch.ou}`
        : `ต่ำ ${baseMatch.ou}`;
    const market = `${bookLabel} ${type === 'home' || type === 'away' ? `HDP ${baseMatch.hdp}` : `O/U ${baseMatch.ou}`}`;
    const malayVal = Number((decOdds - 1).toFixed(2));
    onSelectOddForSlip(baseMatch, type, malayVal > 0 ? malayVal : 0.9, selection, market);
  };

  return (
    <div className="space-y-6">
      {/* Unified Top Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 text-white rounded-2xl p-6 border border-blue-500/20 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-sky-300 tracking-wide">
              {lang === 'th' ? 'ศูนย์รวมเว็บเดิมพันตรง · เปรียบเทียบราคาน้ำที่ดีที่สุด' : 'Direct Betting Providers · Multi-Bookmaker Odds Board'}
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
              {lang === 'th' ? 'รวมค่ายเดิมพันทุกค่าย & ตารางเทียบราคาบอล' : 'All Betting Providers & Live Odds Comparison'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              {lang === 'th'
                ? 'เลือกค่ายกีฬาเพื่อกรองเทียบราคาน้ำที่ดีที่สุด (กดราคาแล้วเข้าบิลทันที) หรือคลิกการ์ดค่ายคาสิโน/สล็อตเพื่อเข้าเล่นได้โดยตรง'
                : 'Select any sportsbook card to compare best market odds with instant betslip integration, or launch any casino/slot studio directly.'}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              onClick={() => onOpenCasinoProvider('spribe')}
              className="px-3.5 py-2 bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-bold rounded-lg border border-rose-400/30 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Zap size={13} />
              <span>{lang === 'th' ? 'Crash: Aviator / JetX' : 'Crash: Aviator / JetX'}</span>
            </button>
            <button
              onClick={onBackToMatches}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-lg border border-white/15 transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'th' ? 'กลับหน้าโปรแกรมบอล' : 'Back to Matches'}
            </button>
            <button
              onClick={() => fetchLiveOdds(selectedSportKey, selectedBookmaker)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw size={13} className={loadingOdds ? 'animate-spin' : ''} />
              <span>{lang === 'th' ? 'รีเฟรชราคาน้ำ' : 'Refresh Odds'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Multi-Sport Catalog (25 Official Sports) & Live Leagues Explorer */}
      <div
        id="multi-sport-explorer"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs"
      >
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center gap-2 flex-wrap">
            <Trophy size={17} className="text-blue-600 dark:text-sky-400 shrink-0" />
            <h2 className="text-sm font-black text-slate-900 dark:text-white whitespace-nowrap">
              {lang === 'th' ? 'กีฬา 25 ประเภท & ลีกสดทุกกีฬา' : '25 Sports & Live Leagues Explorer'}
            </h2>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              · {filteredSports.length} {lang === 'th' ? 'กีฬา' : 'sports'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSportMode('live')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                sportMode === 'live'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${sportMode === 'live' ? 'bg-white animate-pulse' : 'bg-red-500'}`} />
              <span>{lang === 'th' ? 'กำลังแข่งสด (LIVE)' : 'LIVE Now'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSportMode('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                sportMode === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              {lang === 'th' ? 'ทั้งหมด (25 กีฬา)' : 'All Sports (25)'}
            </button>
          </div>
        </div>

        {/* Sport Group Tabs */}
        <div className="px-4 py-2 border-b border-slate-200/70 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
          {[
            { id: 'all', label: lang === 'th' ? 'ทุกหมวด (25)' : 'All (25)' },
            { id: 'popular', label: lang === 'th' ? 'กีฬายอดนิยม' : 'Popular' },
            { id: 'combat', label: lang === 'th' ? 'ต่อสู้ / UFC / มวย' : 'Combat' },
            { id: 'racing', label: lang === 'th' ? 'ความเร็ว / F1 / ม้า' : 'Racing' },
            { id: 'table', label: lang === 'th' ? 'กีฬาโต๊ะ / สนุกเกอร์' : 'Table Sports' },
            { id: 'others', label: lang === 'th' ? 'กีฬาอื่นๆ' : 'Others' },
          ].map((grp) => (
            <button
              key={grp.id}
              type="button"
              onClick={() => setSportGroup(grp.id as any)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                sportGroup === grp.id
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {grp.label}
            </button>
          ))}
        </div>

        {/* 25 Sports Selector Buttons */}
        <div className="p-3 border-b border-slate-200/70 dark:border-slate-800 flex flex-wrap gap-1.5 bg-slate-50/40 dark:bg-slate-950/20">
          {filteredSports.map((sp) => {
            const isSelected = Number(sp.id) === Number(selectedSportId);
            const countVal = sportMode === 'live' ? sp.liveCount : sp.totalCount;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => setSelectedSportId(Number(sp.id))}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-blue-600 border-blue-500 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-400'
                }`}
              >
                <span>{lang === 'th' ? sp.nameTh : sp.name}</span>
                <span
                  className={`font-mono tabular-nums text-[11px] font-black px-1.5 py-0.5 rounded ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {countVal}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Sport Leagues & Click-to-Bet Matches */}
        <div className="p-4">
          {loadingSportLeagues ? (
            <div className="py-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
              <RefreshCw size={15} className="animate-spin text-blue-500" />
              <span>{lang === 'th' ? 'กำลังโหลดลีกและราคาต่อรองของกีฬาที่เลือก...' : 'Loading sport leagues & live odds...'}</span>
            </div>
          ) : sportLeagues.length === 0 || sportLeagues.every((l) => !l.matches || l.matches.length === 0) ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-xs text-slate-500">
                {lang === 'th'
                  ? 'ไม่มีคู่ที่กำลังแข่งสดในกีฬานี้ขณะนี้'
                  : 'No live matches currently running for this sport'}
              </p>
              {sportMode === 'live' && (
                <button
                  type="button"
                  onClick={() => setSportMode('all')}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-colors whitespace-nowrap"
                >
                  {lang === 'th' ? 'ดูโปรแกรมล่วงหน้าทั้งหมด' : 'View Upcoming Schedule'}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {sportLeagues.map((lg) => {
                if (!lg.matches || lg.matches.length === 0) return null;
                return (
                  <div
                    key={lg.id}
                    className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
                  >
                    <div className="px-3.5 py-2 bg-slate-100/80 dark:bg-slate-800/80 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <LeagueLogo src={lg.logo} name={lg.name} className="w-4 h-4 shrink-0" />
                        <span className="font-black text-slate-900 dark:text-white truncate">{lg.name}</span>
                        {lg.country && (
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">· {lg.country}</span>
                        )}
                      </div>
                      <span className="font-mono tabular-nums text-[11px] font-bold text-slate-500 dark:text-slate-400 shrink-0">
                        {lg.matches.length} {lang === 'th' ? 'คู่' : 'matches'}
                      </span>
                    </div>

                    <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
                      {lg.matches.map((m: any) => {
                        const homeOdds = Number(m.homeOdds ?? 0.93);
                        const awayOdds = Number(m.awayOdds ?? 0.91);
                        const overOdds = Number(m.overOdds ?? 0.92);
                        const underOdds = Number(m.underOdds ?? 0.92);
                        const hdpLabel = m.hdp || '0.5';
                        const ouLabel = m.ou || '2.5';
                        return (
                          <div
                            key={m.id}
                            className="match-item px-3.5 py-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <div className="w-16 shrink-0 text-left">
                                <div className={`font-mono tabular-nums text-[11px] font-bold ${m.isLive ? 'text-red-500' : 'text-slate-500 dark:text-slate-400'}`}>
                                  {m.isLive ? `LIVE ${m.time || ''}` : m.time || 'UPCOMING'}
                                </div>
                                {m.score && (
                                  <div className="font-mono tabular-nums text-xs font-black text-slate-900 dark:text-white">
                                    {m.score}
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center gap-1.5 text-xs">
                                  <TeamLogo name={m.home} fallbackUrl={m.homeLogo} className="w-4 h-4 shrink-0" />
                                  <span className={`truncate ${m.isHomeFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'}`}>{m.home}</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-xs">
                                  <TeamLogo name={m.away} fallbackUrl={m.awayLogo} className="w-4 h-4 shrink-0" />
                                  <span className={`truncate ${m.isAwayFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'}`}>{m.away}</span>
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => onSelectOddForSlip(m, 'home', homeOdds, m.home, `${lg.name} HDP ${hdpLabel}`)}
                                className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-blue-600 hover:text-white hover:border-blue-500 text-xs font-mono tabular-nums font-bold transition-colors flex items-center justify-between gap-1.5 min-w-[94px] whitespace-nowrap"
                              >
                                <span className="text-[10px] opacity-75">H {hdpLabel}</span>
                                <span>{homeOdds.toFixed(2)}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onSelectOddForSlip(m, 'away', awayOdds, m.away, `${lg.name} HDP ${hdpLabel}`)}
                                className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-blue-600 hover:text-white hover:border-blue-500 text-xs font-mono tabular-nums font-bold transition-colors flex items-center justify-between gap-1.5 min-w-[94px] whitespace-nowrap"
                              >
                                <span className="text-[10px] opacity-75">A</span>
                                <span>{awayOdds.toFixed(2)}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onSelectOddForSlip(m, 'over', overOdds, `สูง ${ouLabel}`, `${lg.name} O/U ${ouLabel}`)}
                                className="px-2 py-1.5 rounded-lg border border-blue-200 dark:border-slate-700 bg-blue-50/60 dark:bg-slate-800 text-blue-700 dark:text-sky-300 hover:bg-blue-600 hover:text-white hover:border-blue-500 text-xs font-mono tabular-nums font-bold transition-colors flex items-center justify-between gap-1.5 min-w-[94px] whitespace-nowrap"
                              >
                                <span className="text-[10px]">O {ouLabel}</span>
                                <span>{overOdds.toFixed(2)}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onSelectOddForSlip(m, 'under', underOdds, `ต่ำ ${ouLabel}`, `${lg.name} O/U ${ouLabel}`)}
                                className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-blue-600 hover:text-white hover:border-blue-500 text-xs font-mono tabular-nums font-bold transition-colors flex items-center justify-between gap-1.5 min-w-[94px] whitespace-nowrap"
                              >
                                <span className="text-[10px]">U {ouLabel}</span>
                                <span>{underOdds.toFixed(2)}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Unified Provider Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
          {[
            { id: 'all', label: lang === 'th' ? 'ทุกค่าย (10)' : 'All Providers (10)' },
            { id: 'sportsbook', label: lang === 'th' ? 'แทงบอล & กีฬา' : 'Sportsbooks' },
            { id: 'casino', label: lang === 'th' ? 'คาสิโนสด' : 'Live Casino' },
            { id: 'slots', label: lang === 'th' ? 'สล็อตแตกง่าย' : 'Slots' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCategoryFilter(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === tab.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64 shrink-0">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === 'th' ? 'ค้นหาค่าย หรือ ทีมฟุตบอล...' : 'Search provider or team...'}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Visual Clickable Provider Image-Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {filteredProviders.map((provider) => {
          const isActiveBookmaker = provider.bookmakerKey && selectedBookmaker === provider.bookmakerKey;
          return (
            <button
              key={provider.id}
              type="button"
              onClick={() => handleCardClick(provider)}
              className={`group text-left rounded-xl overflow-hidden border transition-all duration-200 bg-white dark:bg-slate-900 flex flex-col ${
                isActiveBookmaker
                  ? 'border-blue-500 ring-2 ring-blue-500/40 shadow-md'
                  : 'border-slate-200 dark:border-slate-800 hover:border-blue-400 hover:-translate-y-0.5 shadow-xs'
              }`}
            >
              {/* Custom Illustrated Visual Artwork Banner (SVG/CSS artwork, zero broken external URLs) */}
              <div className={`relative h-28 w-full bg-gradient-to-br ${provider.gradient} p-3.5 flex flex-col justify-between overflow-hidden`}>
                {/* Geometric SVG Stadium / Card Pattern */}
                <svg
                  className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
                  viewBox="0 0 240 120"
                  preserveAspectRatio="none"
                >
                  <circle cx="205" cy="24" r="56" fill="none" stroke={provider.accentHex} strokeWidth="2" />
                  <circle cx="205" cy="24" r="32" fill="none" stroke="white" strokeWidth="1" strokeDasharray="4 4" />
                  <path d="M0 95 Q 110 60 240 100" fill="none" stroke={provider.accentHex} strokeWidth="2.5" />
                </svg>

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center font-mono font-black text-sm text-white border border-white/25 shadow-sm"
                    style={{ backgroundColor: `${provider.accentHex}44` }}
                  >
                    {provider.shortCode}
                  </div>
                  <span className="text-[11px] font-mono tabular-nums font-bold text-white/90">
                    {provider.highlightMetric}
                  </span>
                </div>

                <div className="relative z-10 flex items-center justify-between gap-1">
                  <span className="text-sm font-black text-white tracking-tight truncate">{provider.name}</span>
                  <ArrowUpRight size={15} className="text-white/75 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                </div>
              </div>

              <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {provider.subtitle}
                </p>
                <div className="flex items-center justify-between text-[11px] font-bold pt-1 border-t border-slate-100 dark:border-slate-800 gap-2">
                  <span className="text-slate-500 dark:text-slate-400">
                    {provider.category === 'sportsbook'
                      ? (lang === 'th' ? 'แทงบอล / กีฬา' : 'Sportsbook')
                      : provider.category === 'casino'
                      ? (lang === 'th' ? 'คาสิโนสด' : 'Live Casino')
                      : (lang === 'th' ? 'สล็อตค่ายดัง' : 'Slot Studio')}
                  </span>
                  {provider.category === 'sportsbook' && onOpenProviderBoard ? (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenProviderBoard(provider.id as any);
                      }}
                      className="text-blue-600 dark:text-sky-400 hover:underline font-black"
                    >
                      {lang === 'th' ? `เข้าค่าย ${provider.shortCode}` : `Open ${provider.shortCode}`} →
                    </span>
                  ) : (
                    <span className="text-blue-600 dark:text-sky-400 group-hover:underline">
                      {provider.category === 'sportsbook'
                        ? isActiveBookmaker
                          ? (lang === 'th' ? 'กำลังกรองราคานี้' : 'Filtered')
                          : (lang === 'th' ? 'ดูตารางราคา' : 'View Odds')
                        : (lang === 'th' ? 'เข้าเล่นทันที' : 'Play Now')}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* The Odds API Live Multi-Bookmaker Odds Board */}
      <div
        id="odds-comparison-board"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs"
      >
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center gap-2.5 flex-wrap">
            <TrendingUp size={17} className="text-blue-600 dark:text-sky-400 shrink-0" />
            <h2 className="text-sm font-black text-slate-900 dark:text-white whitespace-nowrap">
              {lang === 'th' ? 'ตารางเปรียบเทียบราคาน้ำทุกค่าย (กดราคาเพื่อส่งเข้าบิลทันที)' : 'Live Multi-Bookmaker Odds Comparison (Click Odds to Bet)'}
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              · {oddsSource === 'the_odds_api' || oddsSource === 'the_odds_api_cached' ? 'Live Real-Time Feed' : 'Live Bookmaker Feed'}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            {selectedBookmaker !== 'all' && (
              <>
                {onOpenProviderBoard && (
                  <button
                    type="button"
                    onClick={() => onOpenProviderBoard((selectedBookmaker === 'onexbet' ? '1xbet' : selectedBookmaker) as any)}
                    className="px-3 py-1.5 text-xs font-black rounded-lg bg-blue-600 hover:bg-blue-500 text-white whitespace-nowrap shrink-0 shadow-xs"
                  >
                    {lang === 'th' ? 'ดูราคาค่ายนี้ทั้งหมด →' : 'Open Provider Odds →'}
                  </button>
                )}
                <button
                  onClick={() => setSelectedBookmaker('all')}
                  className="px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 whitespace-nowrap shrink-0"
                >
                  {lang === 'th' ? 'แสดงทุกเจ้ามือ' : 'Show All Bookmakers'}
                </button>
              </>
            )}
            {[
              { key: 'soccer_all', label: lang === 'th' ? 'ทุกลีก' : 'All Leagues' },
              { key: 'soccer_epl', label: 'Premier League' },
              { key: 'soccer_spain_la_liga', label: 'La Liga' },
              { key: 'soccer_thai_league', label: 'Thai League' },
              { key: 'soccer_uefa_champs_league', label: 'UCL' },
            ].map((sp) => (
              <button
                key={sp.key}
                onClick={() => setSelectedSportKey(sp.key)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  selectedSportKey === sp.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>
        </div>

        {loadingOdds ? (
          <div className="p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <RefreshCw size={15} className="animate-spin text-blue-500" />
            <span>{lang === 'th' ? 'กำลังดึงราคาน้ำล่าสุดจากทุกค่าย...' : 'Loading live multi-bookmaker odds...'}</span>
          </div>
        ) : visibleEvents.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            {lang === 'th' ? 'ไม่พบรายการที่ตรงกับคำค้นหา' : 'No matching events found'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400 bg-slate-50/40 dark:bg-slate-900/60">
                  <th className="py-2.5 px-4 whitespace-nowrap">{lang === 'th' ? 'คู่แข่งขัน / ลีก' : 'Match / League'}</th>
                  {bookmakerColumns.map((col) => (
                    <th key={col.key} className="py-2.5 px-3 text-center whitespace-nowrap">
                      {col.label} (เจ้าบ้าน / เยือน)
                    </th>
                  ))}
                  <th className="py-2.5 px-3 text-center whitespace-nowrap">{lang === 'th' ? 'สูง / ต่ำ (O/U)' : 'Totals (O/U)'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80 text-xs">
                {visibleEvents.map((ev) => {
                  const bookVals = bookmakerColumns.map((c) => Number(ev.bookmakers?.[c.key]?.home || 0));
                  const maxHome = Math.max(...bookVals, 0);
                  const bestBook = ev.bookmakers?.pinnacle || ev.bookmakers?.ufabet || Object.values(ev.bookmakers || {})[0] || {};
                  return (
                    <tr key={ev.id} className="hover:bg-blue-50/40 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-2.5 px-3 min-w-[180px] max-w-[230px]">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <LeagueLogo name={ev.league} className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate font-semibold">{ev.league}</span>
                          </div>
                          <span className="font-mono tabular-nums font-bold text-red-500 shrink-0">
                            {ev.isLive ? `LIVE ${ev.minute || ''}' ${ev.score || ''}` : ev.time || ''}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 font-bold text-red-600 dark:text-red-400">
                            <TeamLogo name={ev.home} fallbackUrl={ev.homeLogo} className="w-4 h-4 shrink-0" />
                            <span className="truncate">{ev.home}</span>
                          </div>
                          <div className="flex items-center gap-1.5 font-bold text-sky-500 dark:text-sky-300">
                            <TeamLogo name={ev.away} fallbackUrl={ev.awayLogo} className="w-4 h-4 shrink-0" />
                            <span className="truncate">{ev.away}</span>
                          </div>
                        </div>
                      </td>

                      {bookmakerColumns.map((col) => {
                        const bk = ev.bookmakers?.[col.key];
                        const homePrice = Number(bk?.home || 1.92);
                        const awayPrice = Number(bk?.away || 1.92);
                        const isBest = homePrice === maxHome && maxHome > 0;
                        return (
                          <td key={col.key} className="py-2 px-1.5 text-center">
                            <div className="flex flex-col gap-1 min-w-[88px]">
                              <button
                                type="button"
                                onClick={() => handlePickFromBoard(ev, 'home', homePrice, col.label)}
                                className={`px-2 py-1 rounded border font-mono tabular-nums text-xs font-bold transition-colors flex items-center justify-between gap-1 ${
                                  isBest
                                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white'
                                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-blue-600 hover:text-white'
                                }`}
                                title={`แทง ${ev.home} (${col.label})`}
                              >
                                <span className="text-[10px] opacity-75">H {bk?.hdp || ''}</span>
                                <span>{homePrice.toFixed(2)}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePickFromBoard(ev, 'away', awayPrice, col.label)}
                                className="px-2 py-1 rounded border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-blue-600 hover:text-white font-mono tabular-nums text-xs font-bold transition-colors flex items-center justify-between gap-1"
                                title={`แทง ${ev.away} (${col.label})`}
                              >
                                <span className="text-[10px] opacity-75">A</span>
                                <span>{awayPrice.toFixed(2)}</span>
                              </button>
                            </div>
                          </td>
                        );
                      })}

                      <td className="py-2 px-2 text-center">
                        <div className="flex flex-col gap-1 min-w-[90px]">
                          <button
                            type="button"
                            onClick={() => handlePickFromBoard(ev, 'over', Number(bestBook.over || 1.92), 'O/U')}
                            className="px-2 py-1 rounded border bg-blue-50/70 dark:bg-slate-800 border-blue-200 dark:border-slate-700 text-blue-700 dark:text-sky-300 hover:bg-blue-600 hover:text-white font-mono tabular-nums text-xs font-bold transition-colors flex items-center justify-between"
                          >
                            <span className="text-[10px]">O {bestBook.ou || '2.5'}</span>
                            <span>{Number(bestBook.over || 1.92).toFixed(2)}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePickFromBoard(ev, 'under', Number(bestBook.under || 1.94), 'O/U')}
                            className="px-2 py-1 rounded border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-blue-600 hover:text-white font-mono tabular-nums text-xs font-bold transition-colors flex items-center justify-between"
                          >
                            <span className="text-[10px]">U {bestBook.ou || '2.5'}</span>
                            <span>{Number(bestBook.under || 1.94).toFixed(2)}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
