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
}

export interface CasinoProvider {
  id: string;
  name: string;
  logo: string;
  badge: string;
  color: string;
  bgGradient: string;
  accentColor: string;
  category: 'slots' | 'live' | 'cards' | 'game_shows';
  description: string;
  popularCount: number;
}

export interface CasinoGame {
  id: string;
  title: string;
  providerId: string;
  providerName: string;
  category: 'slots' | 'live' | 'cards' | 'game_shows';
  image: string;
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
  }
];

export const CASINO_GAMES: CasinoGame[] = [
  // PG Soft
  { id: 'pg-1', title: 'Mahjong Ways 2', providerId: 'pg_soft', providerName: 'PG SOFT', category: 'slots', image: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&q=80', rtp: 96.84, players: 4320, minBet: 1, isHot: true, jackpot: 1540000 },
  { id: 'pg-2', title: 'Treasures of Aztec', providerId: 'pg_soft', providerName: 'PG SOFT', category: 'slots', image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&q=80', rtp: 96.75, players: 3890, minBet: 1, isHot: true, jackpot: 2890000 },
  { id: 'pg-3', title: 'Fortune Ox', providerId: 'pg_soft', providerName: 'PG SOFT', category: 'slots', image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=500&q=80', rtp: 96.75, players: 2950, minBet: 1, isHot: true },
  { id: 'pg-4', title: 'Lucky Neko', providerId: 'pg_soft', providerName: 'PG SOFT', category: 'slots', image: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=500&q=80', rtp: 96.73, players: 3120, minBet: 1, isNew: true },
  { id: 'pg-5', title: 'Ways of the Qilin', providerId: 'pg_soft', providerName: 'PG SOFT', category: 'slots', image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=500&q=80', rtp: 96.69, players: 1850, minBet: 1 },

  // Evolution
  { id: 'evo-1', title: 'Speed Baccarat A', providerId: 'evolution', providerName: 'Evolution Gaming', category: 'live', image: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?w=500&q=80', rtp: 98.94, players: 5890, minBet: 20, isHot: true },
  { id: 'evo-2', title: 'Lightning Roulette', providerId: 'evolution', providerName: 'Evolution Gaming', category: 'live', image: 'https://images.unsplash.com/photo-1606167668584-78701c57f13d?w=500&q=80', rtp: 97.30, players: 6420, minBet: 10, isHot: true, jackpot: 5000000 },
  { id: 'evo-3', title: 'Crazy Time Live', providerId: 'evolution', providerName: 'Evolution Gaming', category: 'game_shows', image: 'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?w=500&q=80', rtp: 96.08, players: 8900, minBet: 10, isHot: true },
  { id: 'evo-4', title: 'VIP Baccarat S1', providerId: 'evolution', providerName: 'Evolution Gaming', category: 'live', image: 'https://images.unsplash.com/photo-1541278107931-e006523892df?w=500&q=80', rtp: 98.95, players: 1240, minBet: 100 },

  // Pragmatic Play
  { id: 'pp-1', title: 'Gates of Olympus 1000', providerId: 'pragmatic_play', providerName: 'Pragmatic Play', category: 'slots', image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&q=80', rtp: 96.50, players: 7800, minBet: 1, isHot: true, jackpot: 3500000 },
  { id: 'pp-2', title: 'Sweet Bonanza Xmas', providerId: 'pragmatic_play', providerName: 'Pragmatic Play', category: 'slots', image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500&q=80', rtp: 96.51, players: 5120, minBet: 1, isHot: true },
  { id: 'pp-3', title: 'Starlight Princess 1000', providerId: 'pragmatic_play', providerName: 'Pragmatic Play', category: 'slots', image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&q=80', rtp: 96.50, players: 4100, minBet: 1, isNew: true },

  // Sexy Baccarat
  { id: 'sexy-1', title: 'AE Sexy Baccarat Table 1', providerId: 'sexy_baccarat', providerName: 'AE Sexy Baccarat', category: 'live', image: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?w=500&q=80', rtp: 98.94, players: 3200, minBet: 20, isHot: true },
  { id: 'sexy-2', title: 'Sexy Dragon Tiger Live', providerId: 'sexy_baccarat', providerName: 'AE Sexy Baccarat', category: 'cards', image: 'https://images.unsplash.com/photo-1541278107931-e006523892df?w=500&q=80', rtp: 96.27, players: 2150, minBet: 20 },

  // SA Gaming
  { id: 'sa-1', title: 'SA Live Baccarat C01', providerId: 'sa_gaming', providerName: 'SA Gaming', category: 'live', image: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?w=500&q=80', rtp: 98.94, players: 2900, minBet: 20, isHot: true },
  { id: 'sa-2', title: 'SA Sic Bo (ไฮโลสด)', providerId: 'sa_gaming', providerName: 'SA Gaming', category: 'cards', image: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=500&q=80', rtp: 97.22, players: 1800, minBet: 10 },

  // Joker
  { id: 'joker-1', title: 'Roma Slot (โรม่า)', providerId: 'joker_slot', providerName: 'Joker Gaming', category: 'slots', image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=500&q=80', rtp: 96.80, players: 6200, minBet: 1, isHot: true, jackpot: 4200000 },
  { id: 'joker-2', title: 'Supreme Caishen', providerId: 'joker_slot', providerName: 'Joker Gaming', category: 'slots', image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&q=80', rtp: 96.50, players: 2100, minBet: 1 }
];

export const CasinoSuiteView: React.FC<CasinoSuiteViewProps> = ({
  currentUser,
  onUpdateCredit,
  onOpenAuth,
  lang = 'th'
}) => {
  const [selectedProviderId, setSelectedProviderId] = useState<string | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDemoGame, setActiveDemoGame] = useState<CasinoGame | null>(null);
  const [activePlayGame, setActivePlayGame] = useState<CasinoGame | null>(null);
  const [betAmount, setBetAmount] = useState<number>(100);
  const [spinLoading, setSpinLoading] = useState(false);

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

      {/* Filter & Category Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white/80 dark:bg-slate-900 backdrop-blur-md p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-hide">
          {[
            { id: 'all', label: lang === 'th' ? 'ทั้งหมด' : 'All Games', icon: <Flame size={14} /> },
            { id: 'slots', label: lang === 'th' ? 'สล็อต' : 'Slots', icon: <span>🎰</span> },
            { id: 'live', label: lang === 'th' ? 'คาสิโนสด' : 'Live Dealers', icon: <span>🃏</span> },
            { id: 'cards', label: lang === 'th' ? 'เกมไพ่/ไฮโล' : 'Table Games', icon: <span>🎲</span> },
            { id: 'game_shows', label: lang === 'th' ? 'เกมโชว์' : 'Game Shows', icon: <span>🎪</span> },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat.icon}
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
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

      {/* Games Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filteredGames.map(game => (
          <motion.div
            key={game.id}
            whileHover={{ y: -4 }}
            className="bg-white dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:border-blue-500 dark:hover:border-blue-400 transition-all flex flex-col group relative"
          >
            <div className="relative aspect-4/3 overflow-hidden bg-slate-950">
              <img
                src={game.image}
                alt={game.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90 group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

              {/* Badges */}
              <div className="absolute top-2 left-2 flex flex-col gap-1">
                {game.isHot && (
                  <span className="px-1.5 py-0.5 bg-red-600 text-white font-black text-[9px] rounded uppercase shadow-xs flex items-center gap-0.5">
                    <Flame size={10} /> HOT
                  </span>
                )}
                {game.isNew && (
                  <span className="px-1.5 py-0.5 bg-emerald-500 text-white font-black text-[9px] rounded uppercase shadow-xs">
                    NEW
                  </span>
                )}
              </div>

              <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md text-amber-300 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold">
                RTP {game.rtp}%
              </div>

              {/* Overlay Hover Actions */}
              <div className="absolute inset-0 bg-blue-950/80 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-3">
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
                <span className="text-[10px] font-black text-blue-600 dark:text-sky-400 uppercase tracking-wider">
                  {game.providerName}
                </span>
                <span className="text-[9px] text-slate-400 font-bold flex items-center gap-0.5">
                  <User size={9} /> {game.players.toLocaleString()}
                </span>
              </div>

              <h3 className="font-bold text-xs text-slate-900 dark:text-white truncate">
                {game.title}
              </h3>

              {game.jackpot && (
                <div className="text-[10px] font-black text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded text-center truncate">
                  🏆 MAX: {game.jackpot.toLocaleString()} ฿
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
                <div className="text-slate-400 text-xs">{lang === 'th' ? 'เครดิตทดลองเล่นชั่วคราว:' : 'Demo Credit:'}</div>
                <div className="text-3xl font-black text-emerald-400">100,000.00 DEMO ฿</div>
                <p className="text-xs text-slate-400">
                  {lang === 'th' ? 'สามารถทดลองกดสปินและทดสอบฟีเจอร์ได้ฟรี ไม่หักเครดิตจริง' : 'Enjoy unlimited demo spins with zero cost.'}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    toast.success(lang === 'th' ? 'ทดลองสปินฟรีเรียบร้อย!' : 'Demo spin simulated!');
                  }}
                  className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-xl font-black text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <RefreshCw size={16} />
                  <span>{lang === 'th' ? 'กดสปินทดลอง (Spin Demo)' : 'Spin Demo'}</span>
                </button>
                <button
                  onClick={() => {
                    const game = activeDemoGame;
                    setActiveDemoGame(null);
                    setActivePlayGame(game);
                  }}
                  className="px-4 py-3 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-xl font-black text-sm"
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
