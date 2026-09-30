import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Flame, ChevronLeft, ChevronRight, Calendar as CalendarIcon, 
  ArrowUpDown, Trophy, Clock, Zap, Check, AlertCircle, X, Shield, 
  TrendingUp, Dices, ChevronDown, CheckCircle2, AlertTriangle, Sparkles,
  Bell, BarChart3, Play
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getFootballLogoUrl } from '../services/footballLogos';

export interface HeaderMatchItem {
  id: string;
  leagueId?: string;
  leagueName: string;
  leagueCountry?: string;
  status: 'UPCOMING' | 'FT' | 'LIVE';
  time: string;
  dateOffset: number; // -1: yesterday, 0: today, 1: tomorrow, 2: day after tomorrow, etc.
  dateString?: string;
  minute?: string | number;
  homeTeam: {
    name: string;
    logo?: string;
    score?: number;
    redCards?: number;
    form?: ('W' | 'D' | 'L')[];
  };
  awayTeam: {
    name: string;
    logo?: string;
    score?: number;
    redCards?: number;
    form?: ('W' | 'D' | 'L')[];
  };
  odds?: {
    home1X2: number;
    draw1X2: number;
    away1X2: number;
    hdp: string;
    homeHdpOdds: number;
    awayHdpOdds: number;
    ou: string;
    overOdds: number;
    underOdds: number;
  };
  h2hSummary?: {
    homeWins: number;
    draws: number;
    awayWins: number;
    recentMatches: {
      date: string;
      home: string;
      away: string;
      score: string;
      winner: 'home' | 'away' | 'draw';
    }[];
  };
  hasRecentEvent?: 'goal' | 'red_card' | null;
  eventMessage?: string;
}

export type SortMode = 'popular' | 'live' | 'league' | 'time';

interface HeaderMatchBarProps {
  matches?: HeaderMatchItem[];
  onSelectMatch?: (match: HeaderMatchItem) => void;
  onCompare?: (match: HeaderMatchItem) => void;
  onSubscribe?: (match: HeaderMatchItem) => void;
  onQuickBetPlace?: (betData: {
    match: HeaderMatchItem;
    selection: string;
    market: string;
    odds: number;
    stake: number;
  }) => void;
  lang?: 'th' | 'en';
}

const DEFAULT_HEADER_MATCHES: HeaderMatchItem[] = [
  // TODAY MATCHES (dateOffset: 0)
  {
    id: 'h-1',
    leagueName: 'Premier League',
    leagueCountry: 'England',
    status: 'LIVE',
    minute: 68,
    time: '20:00',
    dateOffset: 0,
    homeTeam: { 
      name: 'Chelsea', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/England%20-%20Premier%20League/Chelsea%20FC.png',
      score: 2,
      form: ['W', 'W', 'D', 'W', 'L']
    },
    awayTeam: { 
      name: 'Brighton', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/England%20-%20Premier%20League/Brighton%20%26%20Hove%20Albion.png',
      score: 1,
      form: ['L', 'W', 'D', 'L', 'W']
    },
    odds: {
      home1X2: 1.85,
      draw1X2: 3.60,
      away1X2: 4.10,
      hdp: '-0.5/1',
      homeHdpOdds: 0.94,
      awayHdpOdds: 0.96,
      ou: '3.0',
      overOdds: 0.92,
      underOdds: 0.98
    },
    h2hSummary: {
      homeWins: 3,
      draws: 1,
      awayWins: 1,
      recentMatches: [
        { date: '15 พ.ค. 2024', home: 'Brighton', away: 'Chelsea', score: '1 - 2', winner: 'away' },
        { date: '03 ธ.ค. 2023', home: 'Chelsea', away: 'Brighton', score: '3 - 2', winner: 'home' },
        { date: '28 ก.ย. 2023', home: 'Chelsea', away: 'Brighton', score: '1 - 0', winner: 'home' }
      ]
    },
    hasRecentEvent: 'goal',
    eventMessage: '⚽ GOAL! Chelsea 64\' (Cole Palmer)'
  },
  {
    id: 'h-2',
    leagueName: 'Premier League',
    leagueCountry: 'England',
    status: 'LIVE',
    minute: 34,
    time: '20:00',
    dateOffset: 0,
    homeTeam: { 
      name: 'Leeds', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/England%20-%20Championship/Leeds%20United.png',
      score: 0,
      redCards: 1,
      form: ['D', 'W', 'W', 'L', 'D']
    },
    awayTeam: { 
      name: 'Brentford', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/England%20-%20Premier%20League/Brentford%20FC.png',
      score: 1,
      form: ['W', 'L', 'W', 'D', 'W']
    },
    odds: {
      home1X2: 3.20,
      draw1X2: 3.10,
      away1X2: 2.15,
      hdp: '+0.5',
      homeHdpOdds: 0.90,
      awayHdpOdds: 1.00,
      ou: '2.5',
      overOdds: 0.88,
      underOdds: 1.02
    },
    h2hSummary: {
      homeWins: 1,
      draws: 2,
      awayWins: 2,
      recentMatches: [
        { date: '22 ม.ค. 2023', home: 'Leeds', away: 'Brentford', score: '0 - 0', winner: 'draw' },
        { date: '03 ก.ย. 2022', home: 'Brentford', away: 'Leeds', score: '5 - 2', winner: 'home' }
      ]
    },
    hasRecentEvent: 'red_card',
    eventMessage: '🟥 RED CARD! Leeds 28\' (Ayling)'
  },
  {
    id: 'h-3',
    leagueName: 'La Liga',
    leagueCountry: 'Spain',
    status: 'UPCOMING',
    time: '22:00',
    dateOffset: 0,
    homeTeam: { 
      name: 'Real Madrid', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/Spain%20-%20La%20Liga/Real%20Madrid.png',
      form: ['W', 'W', 'W', 'W', 'D']
    },
    awayTeam: { 
      name: 'Malaga', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/Spain%20-%20Segunda%20Divisi%C3%B3n/M%C3%A1laga%20CF.png',
      form: ['L', 'D', 'W', 'L', 'L']
    },
    odds: {
      home1X2: 1.22,
      draw1X2: 6.50,
      away1X2: 12.00,
      hdp: '-2.0',
      homeHdpOdds: 0.98,
      awayHdpOdds: 0.92,
      ou: '3.5',
      overOdds: 0.95,
      underOdds: 0.95
    },
    h2hSummary: {
      homeWins: 5,
      draws: 0,
      awayWins: 0,
      recentMatches: [
        { date: '16 เม.ย. 2018', home: 'Malaga', away: 'Real Madrid', score: '1 - 2', winner: 'away' },
        { date: '25 พ.ย. 2017', home: 'Real Madrid', away: 'Malaga', score: '3 - 2', winner: 'home' }
      ]
    }
  },
  {
    id: 'h-4',
    leagueName: 'Premier League',
    leagueCountry: 'England',
    status: 'UPCOMING',
    time: '22:30',
    dateOffset: 0,
    homeTeam: { 
      name: 'Man United', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/England%20-%20Premier%20League/Manchester%20United.png',
      form: ['W', 'L', 'W', 'W', 'D']
    },
    awayTeam: { 
      name: 'Ipswich', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/England%20-%20Championship/Ipswich%20Town.png',
      form: ['D', 'L', 'D', 'W', 'L']
    },
    odds: {
      home1X2: 1.45,
      draw1X2: 4.80,
      away1X2: 7.00,
      hdp: '-1.5',
      homeHdpOdds: 0.91,
      awayHdpOdds: 0.99,
      ou: '3.0/3.5',
      overOdds: 0.90,
      underOdds: 1.00
    },
    h2hSummary: {
      homeWins: 3,
      draws: 1,
      awayWins: 0,
      recentMatches: [
        { date: '24 ก.ย. 2015', home: 'Man United', away: 'Ipswich', score: '3 - 0', winner: 'home' }
      ]
    }
  },
  {
    id: 'h-5',
    leagueName: 'Serie A',
    leagueCountry: 'Italy',
    status: 'UPCOMING',
    time: '23:30',
    dateOffset: 0,
    homeTeam: { 
      name: 'Napoli', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/Italy%20-%20Serie%20A/SSC%20Napoli.png',
      form: ['W', 'W', 'D', 'W', 'W']
    },
    awayTeam: { 
      name: 'Como', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/Italy%20-%20Serie%20B/Como%201907.png',
      form: ['D', 'W', 'L', 'L', 'D']
    },
    odds: {
      home1X2: 1.38,
      draw1X2: 5.00,
      away1X2: 8.50,
      hdp: '-1/1.5',
      homeHdpOdds: 0.95,
      awayHdpOdds: 0.95,
      ou: '2.5/3',
      overOdds: 0.86,
      underOdds: 1.04
    },
    h2hSummary: {
      homeWins: 2,
      draws: 0,
      awayWins: 0,
      recentMatches: [
        { date: '04 ต.ค. 2024', home: 'Napoli', away: 'Como', score: '3 - 1', winner: 'home' }
      ]
    }
  },
  {
    id: 'h-6',
    leagueName: 'La Liga',
    leagueCountry: 'Spain',
    status: 'FT',
    time: 'FT',
    dateOffset: 0,
    homeTeam: { 
      name: 'Real Sociedad', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/Spain%20-%20La%20Liga/Real%20Sociedad.png', 
      score: 2,
      form: ['W', 'L', 'W', 'D', 'W']
    },
    awayTeam: { 
      name: 'Espanyol', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/Spain%20-%20La%20Liga/RCD%20Espanyol.png', 
      score: 1,
      form: ['L', 'L', 'D', 'W', 'L']
    },
    odds: {
      home1X2: 1.70,
      draw1X2: 3.60,
      away1X2: 5.20,
      hdp: '-0.5/1',
      homeHdpOdds: 0.93,
      awayHdpOdds: 0.97,
      ou: '2.5',
      overOdds: 0.90,
      underOdds: 1.00
    },
    h2hSummary: {
      homeWins: 4,
      draws: 0,
      awayWins: 1,
      recentMatches: [
        { date: '25 ส.ค. 2024', home: 'Espanyol', away: 'Real Sociedad', score: '0 - 1', winner: 'away' }
      ]
    }
  },
  {
    id: 'h-7',
    leagueName: 'Serie A',
    leagueCountry: 'Italy',
    status: 'FT',
    time: 'FT',
    dateOffset: 0,
    homeTeam: { 
      name: 'Juventus', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/Italy%20-%20Serie%20A/Juventus%20FC.png', 
      score: 2,
      form: ['W', 'D', 'W', 'W', 'D']
    },
    awayTeam: { 
      name: 'Parma', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/Italy%20-%20Serie%20B/Parma%20Calcio%201913.png', 
      score: 0,
      form: ['L', 'D', 'L', 'D', 'L']
    },
    odds: {
      home1X2: 1.40,
      draw1X2: 4.60,
      away1X2: 8.00,
      hdp: '-1.5',
      homeHdpOdds: 0.96,
      awayHdpOdds: 0.94,
      ou: '2.5',
      overOdds: 0.92,
      underOdds: 0.98
    },
    h2hSummary: {
      homeWins: 4,
      draws: 1,
      awayWins: 0,
      recentMatches: [
        { date: '31 ต.ค. 2024', home: 'Juventus', away: 'Parma', score: '2 - 2', winner: 'draw' }
      ]
    }
  },
  {
    id: 'h-8',
    leagueName: 'Ligue 1',
    leagueCountry: 'France',
    status: 'FT',
    time: 'FT',
    dateOffset: 0,
    homeTeam: { 
      name: 'Lyon', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/France%20-%20Ligue%201/Olympique%20Lyonnais.png', 
      score: 3,
      form: ['W', 'W', 'L', 'W', 'D']
    },
    awayTeam: { 
      name: 'Monaco', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/France%20-%20Ligue%201/AS%20Monaco.png', 
      score: 1,
      form: ['L', 'W', 'W', 'D', 'W']
    },
    odds: {
      home1X2: 2.30,
      draw1X2: 3.50,
      away1X2: 3.00,
      hdp: '0',
      homeHdpOdds: 0.95,
      awayHdpOdds: 0.95,
      ou: '3.0',
      overOdds: 0.90,
      underOdds: 1.00
    },
    h2hSummary: {
      homeWins: 3,
      draws: 0,
      awayWins: 2,
      recentMatches: [
        { date: '24 ส.ค. 2024', home: 'Lyon', away: 'Monaco', score: '0 - 2', winner: 'away' }
      ]
    }
  },

  // YESTERDAY MATCHES (dateOffset: -1)
  {
    id: 'h-y1',
    leagueName: 'Premier League',
    leagueCountry: 'England',
    status: 'FT',
    time: 'FT',
    dateOffset: -1,
    homeTeam: { 
      name: 'Liverpool', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/England%20-%20Premier%20League/Liverpool%20FC.png', 
      score: 2 
    },
    awayTeam: { 
      name: 'Arsenal', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/England%20-%20Premier%20League/Arsenal%20FC.png', 
      score: 0 
    },
    odds: { home1X2: 2.10, draw1X2: 3.40, away1X2: 3.50, hdp: '-0/0.5', homeHdpOdds: 0.95, awayHdpOdds: 0.95, ou: '2.5/3', overOdds: 0.92, underOdds: 0.98 }
  },
  {
    id: 'h-y2',
    leagueName: 'La Liga',
    leagueCountry: 'Spain',
    status: 'FT',
    time: 'FT',
    dateOffset: -1,
    homeTeam: { 
      name: 'Barcelona', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/Spain%20-%20La%20Liga/FC%20Barcelona.png', 
      score: 4 
    },
    awayTeam: { 
      name: 'Sevilla', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/Spain%20-%20La%20Liga/Sevilla%20FC.png', 
      score: 1 
    },
    odds: { home1X2: 1.30, draw1X2: 5.50, away1X2: 9.00, hdp: '-1.5', homeHdpOdds: 0.90, awayHdpOdds: 1.00, ou: '3.5', overOdds: 0.95, underOdds: 0.95 }
  },
  {
    id: 'h-y3',
    leagueName: 'Bundesliga',
    leagueCountry: 'Germany',
    status: 'FT',
    time: 'FT',
    dateOffset: -1,
    homeTeam: { 
      name: 'Bayern Munich', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/Germany%20-%20Bundesliga/FC%20Bayern%20M%C3%BCnchen.png', 
      score: 3 
    },
    awayTeam: { 
      name: 'Bayer Leverkusen', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/Germany%20-%20Bundesliga/Bayer%2004%20Leverkusen.png', 
      score: 2 
    },
    odds: { home1X2: 1.75, draw1X2: 4.00, away1X2: 4.20, hdp: '-0.5/1', homeHdpOdds: 0.94, awayHdpOdds: 0.96, ou: '3.5', overOdds: 0.92, underOdds: 0.98 }
  },

  // TOMORROW MATCHES (dateOffset: 1)
  {
    id: 'h-t1',
    leagueName: 'Premier League',
    leagueCountry: 'England',
    status: 'UPCOMING',
    time: '21:00',
    dateOffset: 1,
    homeTeam: { 
      name: 'Man City', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/England%20-%20Premier%20League/Manchester%20City.png' 
    },
    awayTeam: { 
      name: 'Tottenham', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/England%20-%20Premier%20League/Tottenham%20Hotspur.png' 
    },
    odds: { home1X2: 1.50, draw1X2: 4.50, away1X2: 6.20, hdp: '-1/1.5', homeHdpOdds: 0.96, awayHdpOdds: 0.94, ou: '3.5', overOdds: 0.95, underOdds: 0.95 }
  },
  {
    id: 'h-t2',
    leagueName: 'Serie A',
    leagueCountry: 'Italy',
    status: 'UPCOMING',
    time: '23:45',
    dateOffset: 1,
    homeTeam: { 
      name: 'Inter', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/Italy%20-%20Serie%20A/Inter%20Milan.png' 
    },
    awayTeam: { 
      name: 'AC Milan', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/Italy%20-%20Serie%20A/AC%20Milan.png' 
    },
    odds: { home1X2: 2.05, draw1X2: 3.40, away1X2: 3.60, hdp: '-0/0.5', homeHdpOdds: 0.92, awayHdpOdds: 0.98, ou: '2.5', overOdds: 0.88, underOdds: 1.02 }
  },
  {
    id: 'h-t3',
    leagueName: 'Ligue 1',
    leagueCountry: 'France',
    status: 'UPCOMING',
    time: '01:45',
    dateOffset: 1,
    homeTeam: { 
      name: 'PSG', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/France%20-%20Ligue%201/Paris%20Saint-Germain.png' 
    },
    awayTeam: { 
      name: 'Marseille', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/France%20-%20Ligue%201/Olympique%20de%20Marseille.png' 
    },
    odds: { home1X2: 1.42, draw1X2: 4.80, away1X2: 7.20, hdp: '-1.5', homeHdpOdds: 0.93, awayHdpOdds: 0.97, ou: '3.0/3.5', overOdds: 0.91, underOdds: 0.99 }
  },

  // UPCOMING DAY 2 (dateOffset: 2)
  {
    id: 'h-u1',
    leagueName: 'Champions League',
    leagueCountry: 'Europe',
    status: 'UPCOMING',
    time: '02:00',
    dateOffset: 2,
    homeTeam: { 
      name: 'Arsenal', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/England%20-%20Premier%20League/Arsenal%20FC.png' 
    },
    awayTeam: { 
      name: 'Paris Saint-Germain', 
      logo: 'https://raw.githubusercontent.com/luukhopman/football-logos/master/logos/France%20-%20Ligue%201/Paris%20Saint-Germain.png' 
    },
    odds: { home1X2: 2.25, draw1X2: 3.50, away1X2: 3.10, hdp: '-0/0.5', homeHdpOdds: 0.95, awayHdpOdds: 0.95, ou: '2.5/3', overOdds: 0.90, underOdds: 1.00 }
  }
];

const logoCache = new Map<string, string>();

export function MiniTeamLogo({ name, logo, className = "w-4 h-4" }: { name: string; logo?: string; className?: string }) {
  const directRepoLogo = useMemo(() => getFootballLogoUrl(name, logo), [name, logo]);
  const cached = name ? logoCache.get(name) : null;
  const [resolvedLogo, setResolvedLogo] = useState<string | null>(directRepoLogo || (cached && cached !== 'NOT_FOUND' ? cached : null));
  const [imgError, setImgError] = useState(cached === 'NOT_FOUND');

  useEffect(() => {
    const newDirectLogo = getFootballLogoUrl(name, logo);
    const newCached = logoCache.get(name);

    if (newDirectLogo) {
      setResolvedLogo(newDirectLogo);
      setImgError(false);
      return;
    }

    if (newCached === 'NOT_FOUND') {
      setResolvedLogo(null);
      setImgError(true);
      return;
    }

    if (newCached) {
      setResolvedLogo(newCached);
      setImgError(false);
      return;
    }

    setResolvedLogo(null);
    setImgError(false);

    if (!name) return;

    const fetchLogo = async () => {
      try {
        const res = await fetch(`/api/team-logo?name=${encodeURIComponent(name)}`);
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        if (data && data.logo) {
          logoCache.set(name, data.logo);
          setResolvedLogo(data.logo);
          return;
        }
        logoCache.set(name, 'NOT_FOUND');
        setImgError(true);
      } catch (err) {
        logoCache.set(name, 'NOT_FOUND');
        setImgError(true);
      }
    };

    fetchLogo();
  }, [name, logo]);

  const initials = name ? name.substring(0, 2).toUpperCase() : 'FC';

  if (!resolvedLogo || imgError) {
    return (
      <span className={`${className} rounded-full bg-slate-800 border border-slate-700 text-[8px] font-black text-sky-300 flex items-center justify-center shrink-0 shadow-inner`}>
        {initials}
      </span>
    );
  }

  return (
    <img
      src={resolvedLogo}
      alt={name}
      onError={() => setImgError(true)}
      referrerPolicy="no-referrer"
      className={`${className} object-contain shrink-0 drop-shadow-sm`}
    />
  );
}

export function HeaderMatchBar({ 
  matches = DEFAULT_HEADER_MATCHES, 
  onSelectMatch,
  onCompare,
  onSubscribe,
  onQuickBetPlace,
  lang = 'th' 
}: HeaderMatchBarProps) {
  // Calendar State
  const [selectedDateOffset, setSelectedDateOffset] = useState<number>(0);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  // Sorting & Filter State
  const [sortMode, setSortMode] = useState<SortMode>('popular');
  const [isSortOpen, setIsSortOpen] = useState(false);

  // Expanded Popover / Modal state
  const [activePopoverMatch, setActivePopoverMatch] = useState<HeaderMatchItem | null>(null);
  const [quickBetStake, setQuickBetStake] = useState<number>(100);
  const [selectedMarketBet, setSelectedMarketBet] = useState<{
    selection: string;
    market: string;
    odds: number;
  } | null>(null);
  const [betSuccessAnimation, setBetSuccessAnimation] = useState(false);

  // Live Notification System state
  const [activeAlert, setActiveAlert] = useState<{
    type: 'goal' | 'red_card';
    matchId: string;
    message: string;
    teamName?: string;
  } | null>(null);

  const calendarMenuRef = useRef<HTMLDivElement>(null);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  // Setup click outside handlers for menus
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (calendarMenuRef.current && !calendarMenuRef.current.contains(event.target as Node)) {
        setIsCalendarOpen(false);
      }
      if (sortMenuRef.current && !sortMenuRef.current.contains(event.target as Node)) {
        setIsSortOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Periodic simulated live event ticker
  useEffect(() => {
    const timer = setInterval(() => {
      // Find a live match or trigger an event
      const liveMatches = matches.filter(m => m.status === 'LIVE');
      if (liveMatches.length > 0) {
        const randomMatch = liveMatches[Math.floor(Math.random() * liveMatches.length)];
        const isGoal = Math.random() > 0.4;
        
        setActiveAlert({
          type: isGoal ? 'goal' : 'red_card',
          matchId: randomMatch.id,
          message: isGoal 
            ? `⚽ GOAL! ${randomMatch.homeTeam.name} ${randomMatch.minute || '72'}' (Score Update!)`
            : `🟥 RED CARD! ${randomMatch.awayTeam.name} ${randomMatch.minute || '75'}' (Direct Red!)`,
          teamName: isGoal ? randomMatch.homeTeam.name : randomMatch.awayTeam.name
        });

        // Hide alert after 6 seconds
        setTimeout(() => {
          setActiveAlert(null);
        }, 6000);
      }
    }, 14000);

    return () => clearInterval(timer);
  }, [matches]);

  // Calendar Day Navigation Options
  const calendarDays = [
    { offset: -1, labelTh: 'เมื่อวาน', labelEn: 'Yesterday', subTh: 'ผลแข่ง', subEn: 'Results' },
    { offset: 0, labelTh: 'วันนี้', labelEn: 'Today', subTh: 'สด & คืนนี้', subEn: 'Live & Today' },
    { offset: 1, labelTh: 'พรุ่งนี้', labelEn: 'Tomorrow', subTh: 'ล่วงหน้า', subEn: 'Upcoming' },
    { offset: 2, labelTh: '+2 วัน', labelEn: 'In 2 Days', subTh: 'ตารางบอล', subEn: 'Schedule' },
    { offset: 3, labelTh: '+3 วัน', labelEn: 'In 3 Days', subTh: 'ตารางบอล', subEn: 'Schedule' }
  ];

  const currentDayInfo = calendarDays.find(d => d.offset === selectedDateOffset) || calendarDays[1];

  const handlePrevDay = () => {
    setSelectedDateOffset(prev => Math.max(-1, prev - 1));
  };

  const handleNextDay = () => {
    setSelectedDateOffset(prev => Math.min(3, prev + 1));
  };

  // Filter & Sort matches
  const filteredAndSortedMatches = useMemo(() => {
    // 1. Filter by Date Offset
    let list = matches.filter(m => (m.dateOffset ?? 0) === selectedDateOffset);

    // Fallback: if selected day has 0 matches, show matches from default
    if (list.length === 0 && selectedDateOffset !== 0) {
      list = matches.filter(m => m.dateOffset === 0);
    }

    // 2. Sort Matches
    const sorted = [...list].sort((a, b) => {
      if (sortMode === 'live') {
        const aLive = a.status === 'LIVE' ? 1 : 0;
        const bLive = b.status === 'LIVE' ? 1 : 0;
        if (aLive !== bLive) return bLive - aLive;
        return a.time.localeCompare(b.time);
      }
      if (sortMode === 'league') {
        return a.leagueName.localeCompare(b.leagueName);
      }
      if (sortMode === 'time') {
        return a.time.localeCompare(b.time);
      }
      // 'popular' default: Live first, then Big matches, then upcoming
      const aScore = (a.status === 'LIVE' ? 100 : 0) + (a.status === 'UPCOMING' ? 50 : 10);
      const bScore = (b.status === 'LIVE' ? 100 : 0) + (b.status === 'UPCOMING' ? 50 : 10);
      return bScore - aScore;
    });

    return sorted;
  }, [matches, selectedDateOffset, sortMode]);

  const handleMatchCardClick = (match: HeaderMatchItem) => {
    setActivePopoverMatch(match);
    setSelectedMarketBet(null);
    if (onSelectMatch) {
      onSelectMatch(match);
    }
  };

  const handleConfirmQuickBet = () => {
    if (!activePopoverMatch || !selectedMarketBet) return;
    
    setBetSuccessAnimation(true);
    if (onQuickBetPlace) {
      onQuickBetPlace({
        match: activePopoverMatch,
        selection: selectedMarketBet.selection,
        market: selectedMarketBet.market,
        odds: selectedMarketBet.odds,
        stake: quickBetStake
      });
    }

    setTimeout(() => {
      setBetSuccessAnimation(false);
      setActivePopoverMatch(null);
      setSelectedMarketBet(null);
    }, 1200);
  };

  return (
    <div className="w-full bg-[#080c15] text-white border-b border-slate-800/90 select-none relative z-30 shadow-md">
      {/* Real-time Alert Glowing Banner if Goal/Red Card occurs */}
      <AnimatePresence>
        {activeAlert && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={`w-full py-1 px-4 text-xs font-black flex items-center justify-between overflow-hidden shadow-inner ${
              activeAlert.type === 'goal'
                ? 'bg-gradient-to-r from-amber-500/90 via-emerald-600 to-amber-500/90 text-white animate-pulse'
                : 'bg-gradient-to-r from-red-600 via-rose-700 to-red-600 text-white'
            }`}
          >
            <div className="flex items-center gap-2 max-w-7xl mx-auto w-full justify-between">
              <div className="flex items-center gap-2">
                <span className="p-0.5 bg-black/30 rounded text-[11px]">
                  {activeAlert.type === 'goal' ? '⚡ LIVE GOAL' : '🟥 RED CARD ALERT'}
                </span>
                <span className="font-bold tracking-wide truncate">{activeAlert.message}</span>
              </div>
              <button 
                onClick={() => setActiveAlert(null)}
                className="text-white/80 hover:text-white p-0.5 rounded hover:bg-black/20"
              >
                <X size={13} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="px-2.5 py-1.5 flex items-center gap-2 overflow-hidden">
        {/* Left Action Controls (Trending + Calendar + Sort) */}
        <div className="flex items-center gap-1.5 shrink-0 pr-1.5 border-r border-slate-800">
          
          {/* Trending Button */}
          <button 
            onClick={() => setSortMode('popular')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-all shadow-sm ${
              sortMode === 'popular' 
                ? 'bg-[#5b54fa] hover:bg-[#4b43f0] text-white shadow-[#5b54fa]/30' 
                : 'bg-[#182030] hover:bg-[#202b40] text-slate-300'
            }`}
            title="Trending & Popular Matches"
          >
            <Flame size={13} className="fill-current" />
            <span className="text-[11px] tracking-wide font-black hidden sm:inline">Trending</span>
          </button>

          {/* Interactive Date Selector with Calendar Dropdown */}
          <div className="relative" ref={calendarMenuRef}>
            <div className="flex items-center gap-0.5 bg-[#141b2b] hover:bg-[#1a2336] border border-slate-700/80 rounded-full px-1.5 py-0.5 transition-colors">
              <button 
                onClick={handlePrevDay}
                disabled={selectedDateOffset <= -1}
                className="p-1 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
                title={lang === 'th' ? 'วันก่อนหน้า' : 'Previous Day'}
              >
                <ChevronLeft size={13} />
              </button>

              <button
                onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                className="flex items-center gap-1 px-1.5 py-0.5 text-xs font-black text-white hover:text-sky-300 transition-colors"
                title="เลือกวันที่ต้องการดูตารางบอล"
              >
                <CalendarIcon size={12} className="text-sky-400" />
                <span className="whitespace-nowrap text-[11px]">
                  {lang === 'th' ? currentDayInfo.labelTh : currentDayInfo.labelEn}
                </span>
                <ChevronDown size={11} className={`text-slate-400 transition-transform duration-200 ${isCalendarOpen ? 'rotate-180' : ''}`} />
              </button>

              <button 
                onClick={handleNextDay}
                disabled={selectedDateOffset >= 3}
                className="p-1 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
                title={lang === 'th' ? 'วันถัดไป' : 'Next Day'}
              >
                <ChevronRight size={13} />
              </button>
            </div>

            {/* Calendar Popover Dropdown */}
            <AnimatePresence>
              {isCalendarOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 mt-1.5 w-56 bg-[#0f172a] border border-slate-700 rounded-xl shadow-2xl p-2 z-50 overflow-hidden"
                >
                  <div className="text-[10px] font-black uppercase text-slate-400 px-2 py-1 border-b border-slate-800 flex items-center justify-between">
                    <span>{lang === 'th' ? 'เลือกวันแข่งขัน' : 'Match Schedule Date'}</span>
                    <CalendarIcon size={11} className="text-sky-400" />
                  </div>
                  <div className="space-y-1 mt-1.5">
                    {calendarDays.map((day) => {
                      const isSelected = day.offset === selectedDateOffset;
                      return (
                        <button
                          key={day.offset}
                          onClick={() => {
                            setSelectedDateOffset(day.offset);
                            setIsCalendarOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all text-left ${
                            isSelected 
                              ? 'bg-blue-600 text-white shadow-sm font-black' 
                              : 'hover:bg-slate-800/80 text-slate-300'
                          }`}
                        >
                          <div className="flex flex-col">
                            <span className="text-[11px]">{lang === 'th' ? day.labelTh : day.labelEn}</span>
                            <span className="text-[9px] text-slate-400 font-normal">{lang === 'th' ? day.subTh : day.subEn}</span>
                          </div>
                          {isSelected && <Check size={13} className="text-white" />}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sort Dropdown Toggle */}
          <div className="relative" ref={sortMenuRef}>
            <button
              onClick={() => setIsSortOpen(!isSortOpen)}
              className={`p-1.5 rounded-full border transition-all flex items-center gap-1 ${
                sortMode !== 'popular'
                  ? 'bg-sky-600/30 border-sky-500 text-sky-300'
                  : 'bg-[#141b2b] border-slate-700/80 text-slate-300 hover:text-white hover:bg-[#1a2336]'
              }`}
              title={lang === 'th' ? 'เรียงลำดับคู่บอล' : 'Sort Matches'}
            >
              <ArrowUpDown size={12} />
              <span className="text-[10px] font-black hidden lg:inline uppercase">
                {sortMode === 'live' ? (lang === 'th' ? 'สดขึ้นก่อน' : 'Live First') : 
                 sortMode === 'league' ? (lang === 'th' ? 'ตามลีก' : 'League') : 
                 sortMode === 'time' ? (lang === 'th' ? 'ตามเวลา' : 'Time') : 
                 (lang === 'th' ? 'ยอดนิยม' : 'Popular')}
              </span>
            </button>

            {/* Sort Popover Dropdown */}
            <AnimatePresence>
              {isSortOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 mt-1.5 w-44 bg-[#0f172a] border border-slate-700 rounded-xl shadow-2xl p-1.5 z-50"
                >
                  <div className="text-[9px] font-black uppercase text-slate-400 px-2 py-1 border-b border-slate-800 mb-1">
                    {lang === 'th' ? 'เรียงลำดับ' : 'Order by'}
                  </div>
                  {[
                    { id: 'popular', labelTh: '🔥 ยอดนิยม (Trending)', labelEn: '🔥 Most Popular' },
                    { id: 'live', labelTh: '🔴 บอลสดขึ้นก่อน', labelEn: '🔴 Live First' },
                    { id: 'league', labelTh: '🏆 แยกตามลีก', labelEn: '🏆 By League' },
                    { id: 'time', labelTh: '⏰ ตามเวลาเตะ', labelEn: '⏰ By Kickoff Time' }
                  ].map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSortMode(s.id as SortMode);
                        setIsSortOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all text-left ${
                        sortMode === s.id
                          ? 'bg-blue-600 text-white font-black'
                          : 'hover:bg-slate-800 text-slate-300'
                      }`}
                    >
                      <span className="text-[11px]">{lang === 'th' ? s.labelTh : s.labelEn}</span>
                      {sortMode === s.id && <Check size={12} />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

        {/* Horizontal Scrollable Match Pill Cards */}
        <div className="flex-1 flex items-center gap-2 overflow-x-auto scrollbar-hide py-0.5 px-1">
          {filteredAndSortedMatches.map((match) => {
            const isFT = match.status === 'FT';
            const isLive = match.status === 'LIVE';
            const isGoalAlert = match.hasRecentEvent === 'goal';
            const isRedCardAlert = match.hasRecentEvent === 'red_card';
            const isSelected = activePopoverMatch?.id === match.id;

            return (
              <motion.button
                key={match.id}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleMatchCardClick(match)}
                className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all text-xs shrink-0 shadow-sm ${
                  isGoalAlert
                    ? "bg-amber-500/20 border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.8)] animate-pulse"
                    : isSelected 
                    ? "bg-blue-600/30 border-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.5)]"
                    : isLive 
                    ? "bg-[#1e2638] hover:bg-[#253046] border-red-500/40 hover:border-red-400" 
                    : "bg-[#192234] hover:bg-[#242f46] border-slate-700/70 hover:border-slate-500"
                }`}
              >
                {/* Glowing Notification Pulse if Goal or Red Card */}
                {isGoalAlert && (
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                  </span>
                )}
                {isRedCardAlert && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-600 rounded-full animate-ping"></span>
                )}

                {/* Status / Time */}
                {isFT ? (
                  <span className="text-[11px] font-black text-slate-300">FT</span>
                ) : isLive ? (
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                    <span className="text-[10px] font-black text-red-500 animate-pulse">
                      {match.minute ? `${match.minute}'` : 'LIVE'}
                    </span>
                  </div>
                ) : (
                  <span className="text-[11px] font-black text-white">{match.time}</span>
                )}

                {/* Teams & Score Container */}
                <div className="flex items-center gap-1 ml-0.5">
                  <MiniTeamLogo name={match.homeTeam.name} logo={match.homeTeam.logo} />
                  
                  {isFT || isLive ? (
                    <span className={`text-[11px] font-black tracking-wider px-0.5 ${
                      isLive ? 'text-amber-400' : 'text-white'
                    }`}>
                      {match.homeTeam.score ?? 0} - {match.awayTeam.score ?? 0}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-slate-400 px-0.5">-</span>
                  )}

                  <MiniTeamLogo name={match.awayTeam.name} logo={match.awayTeam.logo} />
                </div>

                {/* Red Card Indicator Badge */}
                {(match.homeTeam.redCards || match.awayTeam.redCards) && (
                  <span className="w-2 h-3 bg-red-600 rounded-sm ml-0.5 inline-block shadow-sm" title="Red Card in match"></span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Right Scroll / Next Day Shortcut */}
        <div className="shrink-0 pl-1">
          <button 
            onClick={handleNextDay}
            className="p-1 text-slate-400 hover:text-white transition-colors"
            title="Next Day Schedule"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* MATCH POPOVER / MODAL: COMPACT H2H SUMMARY & QUICK BET OPTIONS */}
      <AnimatePresence>
        {activePopoverMatch && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActivePopoverMatch(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[120]"
            />

            {/* Popover Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              className="fixed top-12 left-1/2 -translate-x-1/2 w-[92vw] max-w-lg bg-[#0d1424] border border-blue-500/30 rounded-2xl shadow-2xl z-[121] overflow-hidden text-white"
            >
              {/* Popover Header */}
              <div className="bg-gradient-to-r from-blue-950 via-[#101b33] to-[#0d1424] p-3.5 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-blue-400 uppercase tracking-wider">
                    {activePopoverMatch.leagueName}
                  </span>
                  <span className="text-[10px] text-slate-400">•</span>
                  <span className="text-xs font-bold text-slate-300">
                    {activePopoverMatch.status === 'LIVE' ? `LIVE ${activePopoverMatch.minute}'` : activePopoverMatch.status === 'FT' ? 'FT จบการแข่งขัน' : activePopoverMatch.time}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {onSubscribe && (
                    <button 
                      onClick={() => onSubscribe(activePopoverMatch)}
                      className="p-1.5 text-slate-400 hover:text-amber-400 rounded-full hover:bg-slate-800 transition-colors bg-slate-900"
                      title={lang === 'th' ? 'ติดตามการแจ้งเตือน (Goal Alert)' : 'Subscribe to Match alerts'}
                    >
                      <Bell size={14} />
                    </button>
                  )}
                  {onCompare && (
                    <button 
                      onClick={() => {
                        onCompare(activePopoverMatch);
                        setActivePopoverMatch(null);
                      }}
                      className="p-1.5 text-slate-400 hover:text-sky-400 rounded-full hover:bg-slate-800 transition-colors bg-slate-900"
                      title={lang === 'th' ? 'เปรียบเทียบสถิติ (Compare H2H)' : 'Compare H2H'}
                    >
                      <BarChart3 size={14} />
                    </button>
                  )}
                  <button 
                    onClick={() => setActivePopoverMatch(null)}
                    className="p-1 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors ml-1"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto scrollbar-hide">
                {/* Teams Clashes Header */}
                <div className="bg-[#141d30] border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
                  {/* Home Team */}
                  <div className="flex-1 flex flex-col items-center text-center">
                    <MiniTeamLogo name={activePopoverMatch.homeTeam.name} logo={activePopoverMatch.homeTeam.logo} className="w-10 h-10 mb-1.5" />
                    <span className="text-xs font-black text-white">{activePopoverMatch.homeTeam.name}</span>
                    {activePopoverMatch.homeTeam.form && (
                      <div className="flex items-center gap-0.5 mt-1">
                        {activePopoverMatch.homeTeam.form.map((f, i) => (
                          <span 
                            key={i} 
                            className={`w-3.5 h-3.5 rounded text-[8px] font-black flex items-center justify-center ${
                              f === 'W' ? 'bg-emerald-600 text-white' : f === 'D' ? 'bg-amber-600 text-white' : 'bg-rose-600 text-white'
                            }`}
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Score / VS Center */}
                  <div className="px-4 text-center">
                    {activePopoverMatch.status === 'FT' || activePopoverMatch.status === 'LIVE' ? (
                      <div className="text-2xl font-black text-amber-400 tracking-wider">
                        {activePopoverMatch.homeTeam.score ?? 0} - {activePopoverMatch.awayTeam.score ?? 0}
                      </div>
                    ) : (
                      <div className="text-lg font-black text-slate-400">VS</div>
                    )}
                    <span className="text-[10px] font-bold text-slate-400">
                      {activePopoverMatch.status === 'LIVE' ? '🔴 LIVE กำลังแข่ง' : activePopoverMatch.status === 'FT' ? 'จบการแข่งขัน' : 'ยังไม่เริ่มแข่ง'}
                    </span>
                  </div>

                  {/* Away Team */}
                  <div className="flex-1 flex flex-col items-center text-center">
                    <MiniTeamLogo name={activePopoverMatch.awayTeam.name} logo={activePopoverMatch.awayTeam.logo} className="w-10 h-10 mb-1.5" />
                    <span className="text-xs font-black text-white">{activePopoverMatch.awayTeam.name}</span>
                    {activePopoverMatch.awayTeam.form && (
                      <div className="flex items-center gap-0.5 mt-1">
                        {activePopoverMatch.awayTeam.form.map((f, i) => (
                          <span 
                            key={i} 
                            className={`w-3.5 h-3.5 rounded text-[8px] font-black flex items-center justify-center ${
                              f === 'W' ? 'bg-emerald-600 text-white' : f === 'D' ? 'bg-amber-600 text-white' : 'bg-rose-600 text-white'
                            }`}
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Compact H2H Summary Section */}
                <div className="bg-[#121929] border border-slate-800/80 rounded-xl p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-black text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                      <TrendingUp size={13} />
                      {lang === 'th' ? 'สถิติการพบกัน (Compact H2H Summary)' : 'Head to Head Summary'}
                    </h4>
                    {activePopoverMatch.h2hSummary && (
                      <span className="text-[10px] font-bold text-slate-400">
                        {activePopoverMatch.homeTeam.name} ชนะ {activePopoverMatch.h2hSummary.homeWins} | เสมอ {activePopoverMatch.h2hSummary.draws} | {activePopoverMatch.awayTeam.name} ชนะ {activePopoverMatch.h2hSummary.awayWins}
                      </span>
                    )}
                  </div>

                  {/* Win Bar Ratio */}
                  {activePopoverMatch.h2hSummary && (
                    <div className="w-full h-2 rounded-full overflow-hidden flex bg-slate-800 mb-2.5">
                      <div style={{ width: `${(activePopoverMatch.h2hSummary.homeWins / 5) * 100}%` }} className="bg-blue-500" title="Home Wins" />
                      <div style={{ width: `${(activePopoverMatch.h2hSummary.draws / 5) * 100}%` }} className="bg-amber-500" title="Draws" />
                      <div style={{ width: `${(activePopoverMatch.h2hSummary.awayWins / 5) * 100}%` }} className="bg-rose-500" title="Away Wins" />
                    </div>
                  )}

                  {/* Recent Matches mini list */}
                  <div className="space-y-1.5 text-[11px]">
                    {activePopoverMatch.h2hSummary?.recentMatches?.slice(0, 2).map((rm, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-[#172033] px-2.5 py-1 rounded border border-slate-800">
                        <span className="text-slate-400 text-[10px]">{rm.date}</span>
                        <span className="font-bold text-slate-200">{rm.home} vs {rm.away}</span>
                        <span className="font-black text-amber-400">{rm.score}</span>
                      </div>
                    )) || (
                      <div className="text-[10px] text-slate-400 text-center py-1">พบกัน 5 นัดหลังสุด ชนะ 3 เสมอ 1 แพ้ 1</div>
                    )}
                  </div>
                </div>

                {/* Match Stats Mini Section */}
                <div className="bg-[#121929] border border-slate-800/80 rounded-xl p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-black text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                      <BarChart3 size={13} />
                      {lang === 'th' ? 'การครองบอล (Possession)' : 'Ball Possession'}
                    </h4>
                  </div>
                  {/* Possession Bar Ratio */}
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-300 mb-1">
                    <span>{activePopoverMatch.homeTeam.name} 54%</span>
                    <span>46% {activePopoverMatch.awayTeam.name}</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full overflow-hidden flex bg-slate-800 mb-2.5">
                    <div style={{ width: `54%` }} className="bg-blue-500" title={`${activePopoverMatch.homeTeam.name} Possession`} />
                    <div style={{ width: `46%` }} className="bg-rose-500" title={`${activePopoverMatch.awayTeam.name} Possession`} />
                  </div>
                  
                  {/* Video Highlights Mini Section */}
                  <div className="mt-3 pt-3 border-t border-slate-800/80">
                    <h4 className="text-xs font-black text-purple-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                      <Play size={13} />
                      {lang === 'th' ? 'ไฮไลท์การแข่งขัน' : 'Video Highlights'}
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="relative rounded overflow-hidden aspect-video border border-slate-700 group cursor-pointer">
                        <img src="https://images.unsplash.com/photo-1518605368461-1e1c251804f3?auto=format&fit=crop&q=80&w=400" alt="Highlight 1" className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Play size={16} className="text-white drop-shadow-md group-hover:scale-110 transition-transform" />
                        </div>
                        <div className="absolute bottom-1 left-1 right-1 text-[8px] text-white font-bold truncate drop-shadow-md">Goal: 34' {activePopoverMatch.homeTeam.name}</div>
                      </div>
                      <div className="relative rounded overflow-hidden aspect-video border border-slate-700 group cursor-pointer">
                        <img src="https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&q=80&w=400" alt="Highlight 2" className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Play size={16} className="text-white drop-shadow-md group-hover:scale-110 transition-transform" />
                        </div>
                        <div className="absolute bottom-1 left-1 right-1 text-[8px] text-white font-bold truncate drop-shadow-md">Full Highlights</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Bet Options Section */}
                {activePopoverMatch.odds && (
                  <div className="bg-[#121929] border border-slate-800/80 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Zap size={13} className="fill-emerald-400" />
                        {lang === 'th' ? 'อัตราต่อรอง & เดิมพันด่วน (Quick Bet)' : 'Quick Bet Options'}
                      </h4>
                      <span className="text-[10px] font-bold text-slate-400">คลิกเพื่อเลือกราคา</span>
                    </div>

                    {/* 1X2 Market */}
                    <div className="mb-2">
                      <div className="text-[10px] font-bold text-slate-400 mb-1">1X2 (เต็มเวลา)</div>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          onClick={() => setSelectedMarketBet({
                            selection: `${activePopoverMatch.homeTeam.name} (ชนะ)`,
                            market: '1X2',
                            odds: activePopoverMatch.odds!.home1X2
                          })}
                          className={`py-1.5 px-2 rounded-lg border text-center transition-all ${
                            selectedMarketBet?.selection.includes(activePopoverMatch.homeTeam.name)
                              ? 'bg-blue-600 border-blue-400 text-white shadow-md'
                              : 'bg-[#182236] border-slate-700/80 hover:bg-[#202c46] text-slate-200'
                          }`}
                        >
                          <div className="text-[10px] text-slate-400 truncate">1 ({activePopoverMatch.homeTeam.name})</div>
                          <div className="text-xs font-black text-amber-400">@{activePopoverMatch.odds.home1X2}</div>
                        </button>

                        <button
                          onClick={() => setSelectedMarketBet({
                            selection: 'เสมอ (Draw)',
                            market: '1X2',
                            odds: activePopoverMatch.odds!.draw1X2
                          })}
                          className={`py-1.5 px-2 rounded-lg border text-center transition-all ${
                            selectedMarketBet?.selection.includes('เสมอ')
                              ? 'bg-blue-600 border-blue-400 text-white shadow-md'
                              : 'bg-[#182236] border-slate-700/80 hover:bg-[#202c46] text-slate-200'
                          }`}
                        >
                          <div className="text-[10px] text-slate-400">X (เสมอ)</div>
                          <div className="text-xs font-black text-amber-400">@{activePopoverMatch.odds.draw1X2}</div>
                        </button>

                        <button
                          onClick={() => setSelectedMarketBet({
                            selection: `${activePopoverMatch.awayTeam.name} (ชนะ)`,
                            market: '1X2',
                            odds: activePopoverMatch.odds!.away1X2
                          })}
                          className={`py-1.5 px-2 rounded-lg border text-center transition-all ${
                            selectedMarketBet?.selection.includes(activePopoverMatch.awayTeam.name)
                              ? 'bg-blue-600 border-blue-400 text-white shadow-md'
                              : 'bg-[#182236] border-slate-700/80 hover:bg-[#202c46] text-slate-200'
                          }`}
                        >
                          <div className="text-[10px] text-slate-400 truncate">2 ({activePopoverMatch.awayTeam.name})</div>
                          <div className="text-xs font-black text-amber-400">@{activePopoverMatch.odds.away1X2}</div>
                        </button>
                      </div>
                    </div>

                    {/* Asian Handicap & O/U */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      {/* Handicap */}
                      <button
                        onClick={() => setSelectedMarketBet({
                          selection: `${activePopoverMatch.homeTeam.name} (${activePopoverMatch.odds!.hdp})`,
                          market: 'Asian Handicap',
                          odds: activePopoverMatch.odds!.homeHdpOdds
                        })}
                        className={`p-2 rounded-lg border text-left transition-all ${
                          selectedMarketBet?.market === 'Asian Handicap'
                            ? 'bg-blue-600 border-blue-400 text-white shadow-md'
                            : 'bg-[#182236] border-slate-700/80 hover:bg-[#202c46]'
                        }`}
                      >
                        <div className="text-[10px] text-slate-400">แฮนดิแคป ({activePopoverMatch.odds.hdp})</div>
                        <div className="flex justify-between items-center mt-0.5">
                          <span className="text-[11px] font-bold truncate">{activePopoverMatch.homeTeam.name}</span>
                          <span className="text-xs font-black text-amber-400">@{activePopoverMatch.odds.homeHdpOdds}</span>
                        </div>
                      </button>

                      {/* Over/Under */}
                      <button
                        onClick={() => setSelectedMarketBet({
                          selection: `สูง Over (${activePopoverMatch.odds!.ou})`,
                          market: 'Over/Under',
                          odds: activePopoverMatch.odds!.overOdds
                        })}
                        className={`p-2 rounded-lg border text-left transition-all ${
                          selectedMarketBet?.market === 'Over/Under'
                            ? 'bg-blue-600 border-blue-400 text-white shadow-md'
                            : 'bg-[#182236] border-slate-700/80 hover:bg-[#202c46]'
                        }`}
                      >
                        <div className="text-[10px] text-slate-400">สูง/ต่ำ ({activePopoverMatch.odds.ou})</div>
                        <div className="flex justify-between items-center mt-0.5">
                          <span className="text-[11px] font-bold">สูง (Over)</span>
                          <span className="text-xs font-black text-amber-400">@{activePopoverMatch.odds.overOdds}</span>
                        </div>
                      </button>
                    </div>

                    {/* Quick Stake Selector & Place Bet Action */}
                    {selectedMarketBet && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-[#19243a] p-2.5 rounded-xl border border-blue-500/40 space-y-2"
                      >
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-blue-300 font-bold">{selectedMarketBet.selection}</span>
                          <span className="text-amber-400 font-black">@{selectedMarketBet.odds}</span>
                        </div>

                        {/* Stake Quick Buttons */}
                        <div className="grid grid-cols-4 gap-1.5">
                          {[100, 300, 500, 1000].map((amt) => (
                            <button
                              key={amt}
                              onClick={() => setQuickBetStake(amt)}
                              className={`py-1 rounded text-xs font-black transition-all ${
                                quickBetStake === amt
                                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                              }`}
                            >
                              {amt}฿
                            </button>
                          ))}
                        </div>

                        {/* Action Button */}
                        <button
                          onClick={handleConfirmQuickBet}
                          disabled={betSuccessAnimation}
                          className="w-full py-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs transition-all shadow-lg flex items-center justify-center gap-2 active:scale-98"
                        >
                          {betSuccessAnimation ? (
                            <>
                              <CheckCircle2 size={16} className="text-slate-950 animate-bounce" />
                              <span>{lang === 'th' ? 'วางเดิมพันสำเร็จ!' : 'Bet Placed Successfully!'}</span>
                            </>
                          ) : (
                            <>
                              <Zap size={14} />
                              <span>
                                {lang === 'th' 
                                  ? `ยืนยันเดิมพัน ${quickBetStake} ฿ (ผลตอบแทน: ${(quickBetStake * selectedMarketBet.odds).toFixed(0)} ฿)` 
                                  : `Place Bet ${quickBetStake} ฿ (Return: ${(quickBetStake * selectedMarketBet.odds).toFixed(0)} ฿)`}
                              </span>
                            </>
                          )}
                        </button>
                      </motion.div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
