import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Dices, Flame, Sparkles, Search, Filter, Play, RefreshCw, 
  Trophy, Shield, User, Wallet, CheckCircle2, ChevronRight, X, Star, Zap
} from 'lucide-react';
import { Toaster, toast } from 'sonner';

interface CasinoSuiteViewProps {
  currentUser: { id: number; phone: string; credit: number; role: string } | null;
  onUpdateCredit?: (newCredit: number) => void;
  onOpenAuth?: () => void;
  lang?: 'th' | 'en';
  initialProviderId?: string | 'all';
}

export interface CasinoProvider {
  id: string;
  name: string;
  logo: string;
  badge: string;
  color: string;
  bgGradient: string;
  accentColor: string;
  category: 'slots' | 'live' | 'crash' | 'tv_games' | 'bingo' | 'virtual_sports' | 'scratch_cards';
  description: string;
  popularCount: number;
}

export interface CasinoGame {
  id: string;
  title: string;
  providerId: string;
  providerName: string;
  category: 'slots' | 'live' | 'crash' | 'tv_games' | 'bingo' | 'virtual_sports' | 'scratch_cards';
  typeId: number;
  gradient: string;
  accentHex: string;
  iconSymbol: string;
  rtp: number;
  players: number;
  minBet: number;
  isHot?: boolean;
  isNew?: boolean;
  jackpot?: number;
}

export const CASINO_PROVIDERS: CasinoProvider[] = [
  {
    id: 'pg_soft',
    name: 'PG SOFT',
    logo: '🎰',
    badge: 'SLOTS #1',
    color: '#ff2d55',
    bgGradient: 'from-rose-900 via-purple-950 to-slate-950',
    accentColor: 'text-rose-400',
    category: 'slots',
    description: 'ค่ายเกมสล็อตอันดับ 1 ฟีเจอร์แตกง่าย กราฟิกสามมิติสุดอลังการ',
    popularCount: 142
  },
  {
    id: 'evolution',
    name: 'Evolution Gaming',
    logo: '🃏',
    badge: 'LIVE CASINO',
    color: '#007aff',
    bgGradient: 'from-blue-950 via-indigo-950 to-slate-950',
    accentColor: 'text-sky-400',
    category: 'live',
    description: 'ราชาคาสิโนสดระดับโลก บาคาร่า รูเล็ต และเกมโชว์ ลิขสิทธิ์แท้',
    popularCount: 98
  },
  {
    id: 'pragmatic_play',
    name: 'Pragmatic Play',
    logo: '⚡',
    badge: 'HOT SLOTS',
    color: '#ff9500',
    bgGradient: 'from-amber-950 via-stone-900 to-slate-950',
    accentColor: 'text-amber-400',
    category: 'slots',
    description: 'ค่ายสล็อตยอดนิยม Gates of Olympus และ Sweet Bonanza แจกรางวัลใหญ่',
    popularCount: 115
  },
  {
    id: 'sexy_baccarat',
    name: 'AE Sexy Baccarat',
    logo: '👙',
    badge: 'SEXY DEALERS',
    color: '#ff2d55',
    bgGradient: 'from-pink-950 via-rose-950 to-slate-950',
    accentColor: 'text-pink-400',
    category: 'live',
    description: 'บาคาร่าสดดีลเลอร์สุดเซ็กซี่ระดับพรีเมียม สนุกเร้าใจทุกวินาที',
    popularCount: 64
  },
  {
    id: 'sa_gaming',
    name: 'SA Gaming',
    logo: '👑',
    badge: 'CLASSIC LIVE',
    color: '#34c759',
    bgGradient: 'from-emerald-950 via-teal-950 to-slate-950',
    accentColor: 'text-emerald-400',
    category: 'live',
    description: 'คาสิโนสดมาตรฐานเอเชีย ถ่ายทอดสดระดับ HD ตลอด 24 ชั่วโมง',
    popularCount: 80
  },
  {
    id: 'dream_gaming',
    name: 'Dream Gaming',
    logo: '🐉',
    badge: 'DG CASINO',
    color: '#af52de',
    bgGradient: 'from-purple-950 via-indigo-950 to-slate-950',
    accentColor: 'text-purple-400',
    category: 'live',
    description: 'คาสิโนสดสไตล์ดรีมเกมนิ่ง บาคาร่า เสือมังกร ไฮโล ครบครัน',
    popularCount: 52
  },
  {
    id: 'joker_slot',
    name: 'Joker Gaming',
    logo: '🤡',
    badge: 'ROMA SLOT',
    color: '#ffcc00',
    bgGradient: 'from-yellow-950 via-amber-950 to-slate-950',
    accentColor: 'text-yellow-400',
    category: 'slots',
    description: 'ตำนานสล็อตโรม่า โบนัสแจกจริง โบนัสสปีนถี่ เล่นง่ายได้เงินไว',
    popularCount: 88
  },
  {
    id: 'wm_casino',
    name: 'WM Casino',
    logo: '⚽',
    badge: 'WM LIVE',
    color: '#5856d6',
    bgGradient: 'from-indigo-950 via-slate-900 to-slate-950',
    accentColor: 'text-indigo-400',
    category: 'live',
    description: 'คาสิโนสดระดับสากล ระบบรวดเร็ว มั่นคง จ่ายชัวร์ 100%',
    popularCount: 45
  },
  {
    id: 'spribe',
    name: 'Spribe / SmartSoft',
    logo: '✈️',
    badge: 'CRASH #149',
    color: '#ef4444',
    bgGradient: 'from-rose-950 via-red-950 to-slate-950',
    accentColor: 'text-rose-400',
    category: 'crash',
    description: 'เกม Crash ยอดฮิต Aviator & JetX ทำกำไรคูณไว ถอนออกได้ทุกวินาที',
    popularCount: 168
  },
  {
    id: 'tvbet_bingo',
    name: 'TVBet & Virtuals',
    logo: '📺',
    badge: 'TV / BINGO / VIRTUAL',
    color: '#06b6d4',
    bgGradient: 'from-cyan-950 via-slate-900 to-slate-950',
    accentColor: 'text-cyan-400',
    category: 'tv_games',
    description: 'ครบทุกเกมสด TV Games (51), Bingo (47), กีฬาจำลอง (41) และบัตรขูด (66)',
    popularCount: 74
  }
];

export const CASINO_GAMES: CasinoGame[] = [
  // Crash Games (ID: 149) - Aviator & JetX
  { id: 'crash-1', title: 'Aviator Live', providerId: 'spribe', providerName: 'Spribe Crash', category: 'crash', typeId: 149, gradient: 'from-red-800 via-rose-950 to-slate-950', accentHex: '#f43f5e', iconSymbol: '✈️', rtp: 97.00, players: 9420, minBet: 10, isHot: true, jackpot: 5000000 },
  { id: 'crash-2', title: 'JetX Rocket', providerId: 'spribe', providerName: 'SmartSoft Crash', category: 'crash', typeId: 149, gradient: 'from-blue-800 via-indigo-950 to-slate-950', accentHex: '#38bdf8', iconSymbol: '🚀', rtp: 97.00, players: 6810, minBet: 10, isHot: true, isNew: true },
  { id: 'crash-3', title: 'Spaceman Multiplier', providerId: 'pragmatic_play', providerName: 'Pragmatic Play', category: 'crash', typeId: 149, gradient: 'from-purple-800 via-fuchsia-950 to-slate-950', accentHex: '#e879f9', iconSymbol: '🛸', rtp: 96.50, players: 4320, minBet: 10, isHot: true },

  // Slots (ID: 1)
  { id: 'pg-1', title: 'Mahjong Ways 2', providerId: 'pg_soft', providerName: 'PG SOFT', category: 'slots', typeId: 1, gradient: 'from-emerald-800 via-teal-950 to-slate-950', accentHex: '#10b981', iconSymbol: '🀄', rtp: 96.84, players: 4320, minBet: 1, isHot: true, jackpot: 1540000 },
  { id: 'pg-2', title: 'Treasures of Aztec', providerId: 'pg_soft', providerName: 'PG SOFT', category: 'slots', typeId: 1, gradient: 'from-amber-800 via-yellow-950 to-slate-950', accentHex: '#f59e0b', iconSymbol: '🗿', rtp: 96.75, players: 3890, minBet: 1, isHot: true, jackpot: 2890000 },
  { id: 'pg-3', title: 'Lucky Neko', providerId: 'pg_soft', providerName: 'PG SOFT', category: 'slots', typeId: 1, gradient: 'from-rose-800 via-pink-950 to-slate-950', accentHex: '#fb7185', iconSymbol: '🐱', rtp: 96.73, players: 3120, minBet: 1, isNew: true },
  { id: 'pp-1', title: 'Gates of Olympus 1000', providerId: 'pragmatic_play', providerName: 'Pragmatic Play', category: 'slots', typeId: 1, gradient: 'from-violet-800 via-indigo-950 to-slate-950', accentHex: '#a78bfa', iconSymbol: '⚡', rtp: 96.50, players: 7800, minBet: 1, isHot: true, jackpot: 3500000 },
  { id: 'pp-2', title: 'Sweet Bonanza 1000', providerId: 'pragmatic_play', providerName: 'Pragmatic Play', category: 'slots', typeId: 1, gradient: 'from-pink-700 via-rose-950 to-slate-950', accentHex: '#f472b6', iconSymbol: '🍭', rtp: 96.51, players: 5120, minBet: 1, isHot: true },
  { id: 'joker-1', title: 'Roma Slot (โรม่า)', providerId: 'joker_slot', providerName: 'Joker Gaming', category: 'slots', typeId: 1, gradient: 'from-orange-800 via-amber-950 to-slate-950', accentHex: '#fb923c', iconSymbol: '🛡️', rtp: 96.80, players: 6200, minBet: 1, isHot: true, jackpot: 4200000 },

  // Live Casino (ID: 37)
  { id: 'evo-1', title: 'Speed Baccarat A', providerId: 'evolution', providerName: 'Evolution Gaming', category: 'live', typeId: 37, gradient: 'from-blue-900 via-slate-900 to-slate-950', accentHex: '#60a5fa', iconSymbol: '🃏', rtp: 98.94, players: 5890, minBet: 20, isHot: true },
  { id: 'evo-2', title: 'Lightning Roulette', providerId: 'evolution', providerName: 'Evolution Gaming', category: 'live', typeId: 37, gradient: 'from-amber-900 via-stone-900 to-slate-950', accentHex: '#fbbf24', iconSymbol: '🎡', rtp: 97.30, players: 6420, minBet: 10, isHot: true, jackpot: 5000000 },
  { id: 'sexy-1', title: 'AE Sexy Baccarat Table 1', providerId: 'sexy_baccarat', providerName: 'AE Sexy Baccarat', category: 'live', typeId: 37, gradient: 'from-rose-900 via-pink-950 to-slate-950', accentHex: '#f43f5e', iconSymbol: '♠️', rtp: 98.94, players: 3200, minBet: 20, isHot: true },
  { id: 'sa-1', title: 'SA Live Baccarat C01', providerId: 'sa_gaming', providerName: 'SA Gaming', category: 'live', typeId: 37, gradient: 'from-emerald-900 via-slate-900 to-slate-950', accentHex: '#34d399', iconSymbol: '👑', rtp: 98.94, players: 2900, minBet: 20, isHot: true },

  // TV Games (ID: 51)
  { id: 'tv-1', title: 'Crazy Time Live TV', providerId: 'evolution', providerName: 'Evolution TV', category: 'tv_games', typeId: 51, gradient: 'from-fuchsia-800 via-purple-950 to-slate-950', accentHex: '#e879f9', iconSymbol: '📺', rtp: 96.08, players: 8900, minBet: 10, isHot: true },
  { id: 'tv-2', title: 'TVBet Lucky 7 Live', providerId: 'tvbet_bingo', providerName: 'TVBet Live', category: 'tv_games', typeId: 51, gradient: 'from-cyan-800 via-blue-950 to-slate-950', accentHex: '#22d3ee', iconSymbol: '🎞️', rtp: 97.10, players: 2140, minBet: 20 },

  // Bingo (ID: 47)
  { id: 'bg-1', title: 'Mega Ball Bingo 100x', providerId: 'tvbet_bingo', providerName: 'TVBet & Bingo', category: 'bingo', typeId: 47, gradient: 'from-sky-800 via-indigo-950 to-slate-950', accentHex: '#38bdf8', iconSymbol: '🎱', rtp: 95.40, players: 2760, minBet: 10, isHot: true },
  { id: 'bg-2', title: 'Bingo Boom Turbo', providerId: 'tvbet_bingo', providerName: 'TVBet & Bingo', category: 'bingo', typeId: 47, gradient: 'from-teal-800 via-emerald-950 to-slate-950', accentHex: '#2dd4bf', iconSymbol: '🔢', rtp: 95.80, players: 1620, minBet: 10, isNew: true },

  // Virtual Sports (ID: 41)
  { id: 'vs-1', title: 'Virtual Premier Football', providerId: 'tvbet_bingo', providerName: 'Virtual Arena', category: 'virtual_sports', typeId: 41, gradient: 'from-green-800 via-emerald-950 to-slate-950', accentHex: '#4ade80', iconSymbol: '⚽', rtp: 96.20, players: 3410, minBet: 20, isHot: true },
  { id: 'vs-2', title: 'Virtual Horse & Greyhound', providerId: 'tvbet_bingo', providerName: 'Virtual Arena', category: 'virtual_sports', typeId: 41, gradient: 'from-amber-800 via-stone-950 to-slate-950', accentHex: '#fbbf24', iconSymbol: '🐎', rtp: 95.90, players: 1980, minBet: 20 },

  // Scratch Cards (ID: 66)
  { id: 'sc-1', title: 'Golden Lucky Scratch 1M', providerId: 'tvbet_bingo', providerName: 'Instant Scratch', category: 'scratch_cards', typeId: 66, gradient: 'from-yellow-700 via-amber-950 to-slate-950', accentHex: '#facc15', iconSymbol: '🎟️', rtp: 95.50, players: 1450, minBet: 10, jackpot: 1000000 },
  { id: 'sc-2', title: 'Diamond 777 Card', providerId: 'tvbet_bingo', providerName: 'Instant Scratch', category: 'scratch_cards', typeId: 66, gradient: 'from-indigo-800 via-slate-900 to-slate-950', accentHex: '#818cf8', iconSymbol: '💎', rtp: 95.75, players: 1180, minBet: 10, isNew: true }
];

export const CasinoSuiteView: React.FC<CasinoSuiteViewProps> = ({
  currentUser,
  onUpdateCredit,
  onOpenAuth,
  lang = 'th',
  initialProviderId = 'all'
}) => {
  const [selectedProviderId, setSelectedProviderId] = useState<string | 'all'>(initialProviderId);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  React.useEffect(() => {
    if (initialProviderId) {
      setSelectedProviderId(initialProviderId);
      setSelectedCategory('all');
    }
  }, [initialProviderId]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDemoGame, setActiveDemoGame] = useState<CasinoGame | null>(null);
  const [activePlayGame, setActivePlayGame] = useState<CasinoGame | null>(null);
  const [betAmount, setBetAmount] = useState<number>(100);
  const [spinLoading, setSpinLoading] = useState(false);
  const [crashMultiplier, setCrashMultiplier] = useState<number>(1.0);
  const [crashRunning, setCrashRunning] = useState<boolean>(false);
  const [crashBusted, setCrashBusted] = useState<boolean>(false);
  const crashTimerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  React.useEffect(() => {
    return () => {
      if (crashTimerRef.current) clearInterval(crashTimerRef.current);
    };
  }, []);

  const startCrashDemoFlight = () => {
    if (crashTimerRef.current) clearInterval(crashTimerRef.current);
    setCrashBusted(false);
    setCrashRunning(true);
    setCrashMultiplier(1.0);
    const bustTarget = Number((1.35 + Math.random() * 4.5).toFixed(2));
    let current = 1.0;
    crashTimerRef.current = setInterval(() => {
      current = Number((current + 0.08 + current * 0.03).toFixed(2));
      if (current >= bustTarget) {
        if (crashTimerRef.current) clearInterval(crashTimerRef.current);
        setCrashMultiplier(bustTarget);
        setCrashRunning(false);
        setCrashBusted(true);
        toast.error(lang === 'th' ? `💥 เครื่องบินตกที่ ${bustTarget.toFixed(2)}x` : `💥 Crashed at ${bustTarget.toFixed(2)}x`);
      } else {
        setCrashMultiplier(current);
      }
    }, 140);
  };

  const cashOutCrashDemo = () => {
    if (!crashRunning) return;
    if (crashTimerRef.current) clearInterval(crashTimerRef.current);
    setCrashRunning(false);
    const win = Math.round(betAmount * crashMultiplier);
    toast.success(lang === 'th' ? `✈️ ถอนตัวทันที่ ${crashMultiplier.toFixed(2)}x! รับ ${win.toLocaleString()} ฿` : `✈️ Cashed out at ${crashMultiplier.toFixed(2)}x! Won ${win.toLocaleString()} ฿`);
  };

  const activeProvider = CASINO_PROVIDERS.find(p => p.id === selectedProviderId);

  const filteredGames = CASINO_GAMES.filter(game => {
    if (selectedProviderId !== 'all' && game.providerId !== selectedProviderId) return false;
    if (selectedCategory !== 'all' && game.category !== selectedCategory) return false;
    if (searchQuery && !game.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleSimulateBet = (game: CasinoGame) => {
    if (!currentUser) {
      if (onOpenAuth) onOpenAuth();
      else toast.error(lang === 'th' ? 'กรุณาเข้าสู่ระบบก่อนเริ่มเล่น' : 'Please login to play');
      return;
    }

    if (currentUser.credit < betAmount) {
      toast.error(lang === 'th' ? 'เครดิตไม่เพียงพอ กรุณาเติมเงิน' : 'Insufficient credit');
      return;
    }

    setSpinLoading(true);
    setTimeout(() => {
      // 55% win rate simulation
      const isWin = Math.random() < 0.55;
      const multiplier = isWin ? (1.5 + Math.random() * 3).toFixed(2) : '0';
      const winValue = isWin ? Math.round(betAmount * parseFloat(multiplier)) : 0;
      const netChange = winValue - betAmount;
      const newCredit = currentUser.credit + netChange;

      if (onUpdateCredit) onUpdateCredit(newCredit);

      if (isWin) {
        toast.success(
          lang === 'th' 
            ? `🎉 ชนะรางวัลใน ${game.title}! +${winValue.toLocaleString()} ฿ (x${multiplier})` 
            : `🎉 Win in ${game.title}! +${winValue.toLocaleString()} ฿ (x${multiplier})`
        );
      } else {
        toast.error(
          lang === 'th' 
            ? `เสียเดิมพัน -${betAmount.toLocaleString()} ฿ ใน ${game.title}` 
            : `Bet lost -${betAmount.toLocaleString()} ฿ in ${game.title}`
        );
      }
      setSpinLoading(false);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className={`p-6 rounded-2xl bg-gradient-to-br ${activeProvider ? activeProvider.bgGradient : 'from-slate-900 via-blue-950 to-indigo-950'} text-white shadow-xl border border-white/10 relative overflow-hidden`}>
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-amber-400 text-slate-950 font-black text-xs rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm">
                <Sparkles size={12} />
                {activeProvider ? activeProvider.badge : (lang === 'th' ? 'คาสิโนรวมทุกค่าย' : 'ALL CASINO SUITE')}
              </span>
              <span className="text-xs text-sky-200 font-bold">
                {lang === 'th' ? 'เว็บตรงไม่ผ่านเอเย่นต์ 2027' : 'Direct Casino Platform'}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white flex items-center gap-2">
              <span>{activeProvider ? `${activeProvider.logo} ${activeProvider.name}` : '🎰 CASINO HUB & PROVIDER SUITE'}</span>
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              {activeProvider ? activeProvider.description : (lang === 'th' ? 'รวมค่ายเกมชั้นนำระดับโลก บาคาร่า สล็อต คาสิโนสด ถ่ายทอดสดระบบ Full HD พร้อมระบบทดลองเล่นฟรีและเดิมพันจริงทันที' : 'All premier casino providers in one place. Real-time live dealers, slots, and demo modes.')}
            </p>
          </div>

          {/* User Credit Counter */}
          <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-xl border border-white/15 flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold">
              <Wallet size={20} />
            </div>
            <div>
              <div className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">{lang === 'th' ? 'ยอดเงินคงเหลือ' : 'Wallet Credit'}</div>
              <div className="text-lg font-black text-amber-400">
                {currentUser ? `${currentUser.credit.toLocaleString()} ฿` : '0 ฿'}
              </div>
            </div>
          </div>
        </div>

        {/* Provider Direct Navigation Bar */}
        <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() => setSelectedProviderId('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all whitespace-nowrap flex items-center gap-1.5 border ${
              selectedProviderId === 'all'
                ? 'bg-blue-600 text-white border-blue-400 shadow-md ring-2 ring-blue-400/50'
                : 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/10'
            }`}
          >
            <span>🎰 {lang === 'th' ? 'รวมทุกค่าย (All Providers)' : 'All Providers'}</span>
          </button>
          {CASINO_PROVIDERS.map(provider => (
            <button
              key={provider.id}
              onClick={() => setSelectedProviderId(provider.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-black transition-all whitespace-nowrap flex items-center gap-1.5 border ${
                selectedProviderId === provider.id
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 border-amber-300 shadow-md font-black ring-2 ring-amber-400/50'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/10'
              }`}
            >
              <span>{provider.logo}</span>
              <span>{provider.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Filter & All 7 Official Game Categories Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white/80 dark:bg-slate-900 backdrop-blur-md p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-hide">
          {[
            { id: 'all', label: lang === 'th' ? 'ทั้งหมด' : 'All Games', typeBadge: '' },
            { id: 'crash', label: lang === 'th' ? 'Crash (Aviator/JetX)' : 'Crash', typeBadge: '#149' },
            { id: 'slots', label: lang === 'th' ? 'สล็อต' : 'Slots', typeBadge: '#1' },
            { id: 'live', label: lang === 'th' ? 'คาสิโนสด' : 'Live Casino', typeBadge: '#37' },
            { id: 'tv_games', label: lang === 'th' ? 'TV Games' : 'TV Games', typeBadge: '#51' },
            { id: 'bingo', label: lang === 'th' ? 'Bingo' : 'Bingo', typeBadge: '#47' },
            { id: 'virtual_sports', label: lang === 'th' ? 'กีฬาจำลอง' : 'Virtual Sports', typeBadge: '#41' },
            { id: 'scratch_cards', label: lang === 'th' ? 'บัตรขูด' : 'Scratch Cards', typeBadge: '#66' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <span>{cat.label}</span>
              {cat.typeBadge && (
                <span className={`font-mono text-[10px] ${selectedCategory === cat.id ? 'text-blue-100' : 'text-slate-400'}`}>
                  {cat.typeBadge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64 shrink-0">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === 'th' ? 'ค้นหาชื่อเกม...' : 'Search game title...'}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Games Grid with Custom Illustrated Vector Thumbnails */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filteredGames.map(game => (
          <motion.div
            key={game.id}
            whileHover={{ y: -4 }}
            className="bg-white dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:border-blue-500 dark:hover:border-blue-400 transition-all flex flex-col group relative"
          >
            <div className={`relative aspect-4/3 overflow-hidden bg-gradient-to-br ${game.gradient} p-3 flex flex-col justify-between`}>
              <svg className="absolute inset-0 w-full h-full opacity-25 pointer-events-none" viewBox="0 0 200 150" preserveAspectRatio="none">
                <circle cx="165" cy="30" r="46" fill="none" stroke={game.accentHex} strokeWidth="2" />
                <path d="M0 120 Q 95 75 200 115" fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="4 4" />
              </svg>

              <div className="relative z-10 flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-white/90">
                  {game.isHot ? 'HOT' : game.isNew ? 'NEW' : `ID:${game.typeId}`}
                </span>
                <span className="text-[10px] font-mono tabular-nums font-bold text-amber-300">
                  RTP {game.rtp}%
                </span>
              </div>

              <div className="relative z-10 flex items-center justify-center text-4xl drop-shadow-md group-hover:scale-110 transition-transform">
                {game.iconSymbol}
              </div>

              <div className="relative z-10 text-center text-[11px] font-black text-white/90 truncate">
                {game.title}
              </div>

              {/* Overlay Hover Actions */}
              <div className="absolute inset-0 z-20 bg-blue-950/85 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-3">
                <button
                  onClick={() => setActivePlayGame(game)}
                  className="w-full py-1.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 rounded-lg text-xs font-black shadow-md flex items-center justify-center gap-1.5 transition-transform active:scale-95"
                >
                  <Play size={13} fill="currentColor" />
                  <span>{lang === 'th' ? 'เล่นด้วยเงินจริง' : 'Play Real'}</span>
                </button>

                <button
                  onClick={() => setActiveDemoGame(game)}
                  className="w-full py-1 bg-white/20 hover:bg-white/30 text-white rounded-lg text-[11px] font-bold border border-white/30 flex items-center justify-center gap-1 transition-colors"
                >
                  <Sparkles size={11} />
                  <span>{lang === 'th' ? 'ทดลองเล่นฟรี' : 'Try Demo'}</span>
                </button>
              </div>
            </div>

            <div className="p-2.5 flex flex-col flex-1 justify-between gap-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-blue-600 dark:text-sky-400 uppercase tracking-wider truncate">
                  {game.providerName}
                </span>
                <span className="text-[9px] text-slate-400 font-mono tabular-nums font-bold flex items-center gap-0.5 shrink-0">
                  <User size={9} /> {game.players.toLocaleString()}
                </span>
              </div>

              <h3 className="font-bold text-xs text-slate-900 dark:text-white truncate">
                {game.title}
              </h3>

              {game.jackpot && (
                <div className="text-[10px] font-mono tabular-nums font-black text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded text-center truncate">
                  MAX {game.jackpot.toLocaleString()} ฿
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Demo Modal */}
      <AnimatePresence>
        {activeDemoGame && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full text-white space-y-4 shadow-2xl relative"
            >
              <button
                onClick={() => setActiveDemoGame(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-3">
                <span className="text-3xl">🎰</span>
                <div>
                  <span className="text-xs font-bold text-amber-400 uppercase">{activeDemoGame.providerName}</span>
                  <h2 className="text-xl font-black">{activeDemoGame.title} (โหมดทดลองเล่นฟรี)</h2>
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-center space-y-3">
                {activeDemoGame.category === 'crash' ? (
                  <>
                    <div className="text-slate-400 text-xs">{lang === 'th' ? 'ตัวคูณสด (Crash Live Multiplier):' : 'Live Crash Multiplier:'}</div>
                    <div className={`text-4xl font-mono tabular-nums font-black ${crashBusted ? 'text-rose-500' : crashRunning ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {crashMultiplier.toFixed(2)}x
                    </div>
                    <p className="text-xs text-slate-400">
                      {crashRunning
                        ? (lang === 'th' ? 'กำลังบิน! กด "ถอนเงินทันเวลา" ก่อนเครื่องบินตก' : 'Flying! Cash out before crash')
                        : (lang === 'th' ? 'กดเริ่มบินเพื่อทดสอบเกม Aviator / JetX ฟรี' : 'Press Launch Flight to test Aviator / JetX')}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="text-slate-400 text-xs">{lang === 'th' ? 'เครดิตทดลองเล่นชั่วคราว:' : 'Demo Credit:'}</div>
                    <div className="text-3xl font-mono tabular-nums font-black text-emerald-400">100,000.00 DEMO ฿</div>
                    <p className="text-xs text-slate-400">
                      {lang === 'th' ? 'สามารถทดลองกดเล่นและทดสอบฟีเจอร์ได้ฟรี ไม่หักเครดิตจริง' : 'Enjoy unlimited demo rounds with zero cost.'}
                    </p>
                  </>
                )}
              </div>

              <div className="flex gap-2">
                {activeDemoGame.category === 'crash' ? (
                  crashRunning ? (
                    <button
                      onClick={cashOutCrashDemo}
                      className="flex-1 py-3 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-xl font-black text-sm transition-colors"
                    >
                      {lang === 'th' ? `ถอนเงินทันที (${crashMultiplier.toFixed(2)}x)` : `Cash Out (${crashMultiplier.toFixed(2)}x)`}
                    </button>
                  ) : (
                    <button
                      onClick={startCrashDemoFlight}
                      className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-xl font-black text-sm transition-colors"
                    >
                      {lang === 'th' ? 'เริ่มบิน (Launch Crash Demo)' : 'Launch Flight'}
                    </button>
                  )
                ) : (
                  <button
                    onClick={() => {
                      toast.success(lang === 'th' ? 'ทดลองเล่นฟรีเรียบร้อย!' : 'Demo round simulated!');
                    }}
                    className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-xl font-black text-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <RefreshCw size={16} />
                    <span>{lang === 'th' ? 'กดสปินทดลอง (Spin Demo)' : 'Spin Demo'}</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    const game = activeDemoGame;
                    setActiveDemoGame(null);
                    setActivePlayGame(game);
                  }}
                  className="px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-sm"
                >
                  {lang === 'th' ? 'เล่นเงินจริง' : 'Play Real'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Real Bet Modal */}
      <AnimatePresence>
        {activePlayGame && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full text-white space-y-4 shadow-2xl relative"
            >
              <button
                onClick={() => setActivePlayGame(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-3">
                <span className="text-3xl">💎</span>
                <div>
                  <span className="text-xs font-bold text-sky-400 uppercase">{activePlayGame.providerName}</span>
                  <h2 className="text-xl font-black">{activePlayGame.title} (เดิมพันจริง)</h2>
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">{lang === 'th' ? 'เครดิตของคุณ:' : 'Your Wallet Balance:'}</span>
                  <span className="font-bold text-amber-400 text-base">
                    {currentUser ? `${currentUser.credit.toLocaleString()} ฿` : '0 ฿'}
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400 font-bold">{lang === 'th' ? 'เลือกจำนวนเงินเดิมพัน (฿):' : 'Select Bet Amount:'}</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[50, 100, 200, 500].map(amt => (
                      <button
                        key={amt}
                        onClick={() => setBetAmount(amt)}
                        className={`py-2 rounded-lg text-xs font-black transition-all border ${
                          betAmount === amt
                            ? 'bg-blue-600 border-blue-400 text-white'
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {amt} ฿
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                disabled={spinLoading}
                onClick={() => handleSimulateBet(activePlayGame)}
                className="w-full py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 rounded-xl font-black text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-transform active:scale-98 disabled:opacity-50"
              >
                {spinLoading ? (
                  <RefreshCw size={18} className="animate-spin" />
                ) : (
                  <>
                    <Zap size={18} />
                    <span>
                      {lang === 'th' ? `ยืนยันการเดิมพัน (${betAmount} ฿)` : `Place Bet (${betAmount} ฿)`}
                    </span>
                  </>
                )}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
