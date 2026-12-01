import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Dices, RefreshCw, Sparkles, Trophy, Wallet, Play, RotateCcw, Coins, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

interface TraditionalGamesViewProps {
  currentUser: { id: number; phone: string; credit: number; role: string } | null;
  onUpdateCredit?: (newCredit: number) => void;
  onOpenAuth?: () => void;
  lang?: 'th' | 'en';
}

type TraditionalGameTab = 'fish_prawn_crab' | 'hilo' | 'pok_deng';

const HILO_BET_OPTIONS = [
  { id: 'high', label: 'สูง (11-17)', enLabel: 'High (11-17)', odds: 2.0 },
  { id: 'low', label: 'ต่ำ (4-10)', enLabel: 'Low (4-10)', odds: 2.0 },
  { id: 'triple', label: 'ตองรวม (18-24x)', enLabel: 'Any Triple', odds: 24.0 },
  { id: '1', label: 'เต็ง 1', enLabel: 'Face 1', odds: 2.0 },
  { id: '2', label: 'เต็ง 2', enLabel: 'Face 2', odds: 2.0 },
  { id: '3', label: 'เต็ง 3', enLabel: 'Face 3', odds: 2.0 },
  { id: '4', label: 'เต็ง 4', enLabel: 'Face 4', odds: 2.0 },
  { id: '5', label: 'เต็ง 5', enLabel: 'Face 5', odds: 2.0 },
  { id: '6', label: 'เต็ง 6', enLabel: 'Face 6', odds: 2.0 },
];

const SUITS = ['♠', '♥', '♦', '♣'] as const;
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;

function cardPoints(rank: string): number {
  if (rank === 'A') return 1;
  if (['10', 'J', 'Q', 'K'].includes(rank)) return 0;
  return parseInt(rank, 10);
}

export const TraditionalGamesView: React.FC<TraditionalGamesViewProps> = ({
  currentUser,
  onUpdateCredit,
  onOpenAuth,
  lang = 'th',
}) => {
  const [activeGame, setActiveGame] = useState<TraditionalGameTab>('fish_prawn_crab');
  const [iframeKey, setIframeKey] = useState(0);

  // --- Hi-Lo State ---
  const [hiloBet, setHiloBet] = useState<string>('high');
  const [hiloStake, setHiloStake] = useState<number>(50);
  const [dice, setDice] = useState<[number, number, number]>([4, 5, 3]);
  const [isRolling, setIsRolling] = useState(false);
  const [hiloResult, setHiloResult] = useState<{ won: boolean; payout: number; text: string } | null>(null);

  // --- Pok Deng State ---
  const [pokStake, setPokStake] = useState<number>(100);
  const [isDealing, setIsDealing] = useState(false);
  const [playerHand, setPlayerHand] = useState<Array<{ rank: string; suit: string }>>([]);
  const [dealerHand, setDealerHand] = useState<Array<{ rank: string; suit: string }>>([]);
  const [pokResult, setPokResult] = useState<{ won: boolean | null; payout: number; text: string } | null>(null);

  const settleBalance = async (stakeAmt: number, payoutAmt: number): Promise<boolean> => {
    if (!currentUser) {
      toast.info(lang === 'th' ? 'กำลังเล่นในโหมดทดลอง (เข้าสู่ระบบเพื่อใช้เครดิตจริง)' : 'Demo mode active (Sign in to use real credit)');
      return true;
    }
    if (currentUser.credit < stakeAmt) {
      toast.error(lang === 'th' ? 'เครดิตไม่เพียงพอ กรุณาเติมเงิน' : 'Insufficient credit');
      return false;
    }
    const netDelta = payoutAmt - stakeAmt;
    try {
      const res = await fetch('/api/user/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          amount: netDelta,
          method: 'traditional_game',
        }),
      });
      if (res.ok) {
        const data = await res.json();
        onUpdateCredit?.(data.newCredit);
        return true;
      }
    } catch {
      // Fallback local adjustment if offline
    }
    onUpdateCredit?.(Math.max(0, currentUser.credit + netDelta));
    return true;
  };

  const handleRollHiLo = async () => {
    if (isRolling) return;
    if (currentUser && currentUser.credit < hiloStake) {
      toast.error(lang === 'th' ? 'เครดิตไม่เพียงพอ' : 'Insufficient credit');
      return;
    }

    setIsRolling(true);
    setHiloResult(null);

    setTimeout(async () => {
      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      const d3 = Math.floor(Math.random() * 6) + 1;
      const total = d1 + d2 + d3;
      const isTriple = d1 === d2 && d2 === d3;

      setDice([d1, d2, d3]);
      setIsRolling(false);

      let won = false;
      let payout = 0;

      if (hiloBet === 'high') {
        won = !isTriple && total >= 11;
        payout = won ? hiloStake * 2 : 0;
      } else if (hiloBet === 'low') {
        won = !isTriple && total <= 10;
        payout = won ? hiloStake * 2 : 0;
      } else if (hiloBet === 'triple') {
        won = isTriple;
        payout = won ? hiloStake * 24 : 0;
      } else {
        const face = parseInt(hiloBet, 10);
        const matches = [d1, d2, d3].filter((v) => v === face).length;
        won = matches > 0;
        payout = matches > 0 ? hiloStake * (1 + matches) : 0;
      }

      await settleBalance(hiloStake, payout);

      const summary = `${d1} + ${d2} + ${d3} = ${total}${isTriple ? ' (ตอง!)' : total >= 11 ? ' (สูง)' : ' (ต่ำ)'}`;
      if (won) {
        toast.success(`🎉 ชนะไฮโล! +${payout.toLocaleString()} ฿ (${summary})`);
        setHiloResult({ won: true, payout, text: summary });
      } else {
        toast.error(`ผลออก ${summary}`);
        setHiloResult({ won: false, payout: 0, text: summary });
      }
    }, 650);
  };

  const handleDealPokDeng = async () => {
    if (isDealing) return;
    if (currentUser && currentUser.credit < pokStake) {
      toast.error(lang === 'th' ? 'เครดิตไม่เพียงพอ' : 'Insufficient credit');
      return;
    }

    setIsDealing(true);
    setPokResult(null);

    setTimeout(async () => {
      const drawCard = () => ({
        rank: RANKS[Math.floor(Math.random() * RANKS.length)],
        suit: SUITS[Math.floor(Math.random() * SUITS.length)],
      });

      const pHand = [drawCard(), drawCard()];
      const dHand = [drawCard(), drawCard()];
      setPlayerHand(pHand);
      setDealerHand(dHand);
      setIsDealing(false);

      const pPts = (cardPoints(pHand[0].rank) + cardPoints(pHand[1].rank)) % 10;
      const dPts = (cardPoints(dHand[0].rank) + cardPoints(dHand[1].rank)) % 10;
      const pDeng = pHand[0].suit === pHand[1].suit || pHand[0].rank === pHand[1].rank;

      let won: boolean | null = null;
      let payout = 0;

      if (pPts > dPts) {
        won = true;
        const mult = pDeng ? 3 : 2;
        payout = pokStake * mult;
      } else if (pPts === dPts) {
        won = null;
        payout = pokStake;
      } else {
        won = false;
        payout = 0;
      }

      await settleBalance(pokStake, payout);

      const scoreText = `คุณ ${pPts} แต้ม${pDeng ? ' (2 เด้ง!)' : ''} vs เจ้ามือ ${dPts} แต้ม`;
      if (won === true) {
        toast.success(`🃏 ป๊อกเด้งชนะ! รับ ${payout.toLocaleString()} ฿ (${scoreText})`);
      } else if (won === null) {
        toast.info(`เสมอ คืนทุน (${scoreText})`);
      } else {
        toast.error(`แพ้เจ้ามือ (${scoreText})`);
      }
      setPokResult({ won, payout, text: scoreText });
    }, 550);
  };

  const gameTabs: Array<{ id: TraditionalGameTab; title: string; subtitle: string; badge: string }> = [
    {
      id: 'fish_prawn_crab',
      title: lang === 'th' ? 'น้ำเต้าปูปลา' : 'Fish Prawn Crab',
      subtitle: 'KingMidas Live Table',
      badge: 'ยอดนิยม',
    },
    {
      id: 'hilo',
      title: lang === 'th' ? 'ไฮโลไทย 90s' : 'Thai Hi-Lo 90s',
      subtitle: 'เขย่าลูกเต๋าพื้นบ้าน',
      badge: 'จ่ายสูงสุด x24',
    },
    {
      id: 'pok_deng',
      title: lang === 'th' ? 'ป๊อกเด้ง 2 ใบ' : 'Pok Deng Express',
      subtitle: 'ลุ้น 2 เด้ง รับทันใจ',
      badge: 'เล่นไว',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 dark:bg-slate-950 border border-amber-500/30 rounded-2xl p-5 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-400 shrink-0">
            <Dices size={26} />
          </div>
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-amber-400">
              THAI FOLK ARCADE &middot; 90s EDITION
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {lang === 'th' ? 'ศูนย์รวมเกมพื้นบ้านไทย (Traditional Games)' : 'Traditional Thai Folk Games Hub'}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {currentUser ? (
            <div className="px-4 py-2 rounded-xl bg-slate-800 border border-emerald-500/30 flex items-center gap-2 font-mono">
              <Wallet size={16} className="text-emerald-400" />
              <span className="text-xs text-slate-300">{lang === 'th' ? 'เครดิต:' : 'Credit:'}</span>
              <span className="text-sm font-black text-emerald-400 tabular-nums">
                {currentUser.credit.toLocaleString()} ฿
              </span>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition-colors flex items-center gap-2"
            >
              <ShieldCheck size={15} />
              <span>{lang === 'th' ? 'เข้าสู่ระบบเพื่อเล่นเงินจริง' : 'Sign In for Real Play'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Game Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {gameTabs.map((g) => {
          const active = activeGame === g.id;
          return (
            <button
              key={g.id}
              onClick={() => setActiveGame(g.id)}
              className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
                active
                  ? 'bg-blue-600 text-white border-blue-500 shadow-md'
                  : 'bg-white/90 dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-800 hover:border-blue-400'
              }`}
            >
              <div>
                <div className="font-black text-sm">{g.title}</div>
                <div className={`text-xs mt-0.5 ${active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                  {g.subtitle}
                </div>
              </div>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                }`}
              >
                {g.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Game Stage */}
      {activeGame === 'fish_prawn_crab' && (
        <div className="bg-white/90 dark:bg-slate-900 border border-blue-500/20 dark:border-slate-800 rounded-2xl overflow-hidden shadow-lg">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-amber-500" />
              <span className="font-black text-sm text-slate-900 dark:text-white">
                น้ำเต้าปูปลา (Thai Fish-Prawn-Crab)
              </span>
              <span className="text-xs font-mono text-slate-400">&middot; Demo Mode</span>
            </div>
            <button
              onClick={() => setIframeKey((k) => k + 1)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
            >
              <RefreshCw size={13} />
              <span>{lang === 'th' ? 'โหลดใหม่' : 'Reload'}</span>
            </button>
          </div>
          <div className="w-full h-[560px] md:h-[640px] bg-black">
            <iframe
              key={iframeKey}
              src="https://cdn.kingmidasgames.net/asia-ig7/thai-fish-prawn-crab-mini/2024-10-28-10-18-30/index.html?lang=th&test=1&disableBalance=1"
              className="w-full h-full border-none"
              title="น้ำเต้าปูปลา"
              allow="autoplay; fullscreen"
            />
          </div>
        </div>
      )}

      {activeGame === 'hilo' && (
        <div className="bg-white/90 dark:bg-slate-900 border border-blue-500/20 dark:border-slate-800 rounded-2xl p-6 shadow-lg space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                ไฮโลไทย 90s (Traditional Sic Bo)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                เลือกแทง สูง / ต่ำ / เต็งเลข หรือ ตอง แล้วกดเขย่าถ้วยทันที
              </p>
            </div>
            <div className="flex items-center gap-2 font-mono">
              {[20, 50, 100, 500].map((amt) => (
                <button
                  key={amt}
                  onClick={() => setHiloStake(amt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black border transition-all ${
                    hiloStake === amt
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {amt}฿
                </button>
              ))}
            </div>
          </div>

          {/* 3 Dice Display */}
          <div className="bg-slate-950 rounded-2xl p-8 flex flex-col items-center justify-center gap-5 border border-amber-500/20">
            <div className="flex items-center gap-5">
              {dice.map((val, idx) => (
                <motion.div
                  key={`${idx}-${val}-${isRolling}`}
                  animate={isRolling ? { rotate: [0, 180, 360], scale: [1, 1.12, 1] } : { rotate: 0, scale: 1 }}
                  transition={{ duration: 0.45, repeat: isRolling ? Infinity : 0 }}
                  className="w-20 h-20 rounded-2xl bg-white text-slate-950 flex items-center justify-center font-mono text-3xl font-black shadow-xl border-4 border-amber-400"
                >
                  {val}
                </motion.div>
              ))}
            </div>
            <div className="font-mono text-sm text-amber-300 font-bold">
              {isRolling
                ? 'กำลังเขย่าถ้วยไฮโล...'
                : hiloResult
                ? hiloResult.text
                : `ผลรวมปัจจุบัน: ${dice[0] + dice[1] + dice[2]} แต้ม`}
            </div>
          </div>

          {/* Betting Board */}
          <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {HILO_BET_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setHiloBet(opt.id)}
                className={`p-3 rounded-xl border text-center transition-all ${
                  hiloBet === opt.id
                    ? 'bg-blue-600 text-white border-blue-500 shadow-md'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                }`}
              >
                <div className="font-black text-xs">{lang === 'th' ? opt.label : opt.enLabel}</div>
                <div className={`text-[11px] font-mono mt-1 ${hiloBet === opt.id ? 'text-amber-200' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  x{opt.odds.toFixed(1)}
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={handleRollHiLo}
            disabled={isRolling}
            className="w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-60"
          >
            <Play size={16} />
            <span>{isRolling ? 'กำลังเปิดถ้วย...' : `เขย่าลูกเต๋า (เดิมพัน ${hiloStake.toLocaleString()} ฿)`}</span>
          </button>
        </div>
      )}

      {activeGame === 'pok_deng' && (
        <div className="bg-white/90 dark:bg-slate-900 border border-blue-500/20 dark:border-slate-800 rounded-2xl p-6 shadow-lg space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                ป๊อกเด้ง 90s (Pok Deng Express)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                วัดแต้ม 2 ใบกับเจ้ามือ หากไพ่ดอกเดียวกันหรือเลขคู่รับ 2 เด้ง (x3)
              </p>
            </div>
            <div className="flex items-center gap-2 font-mono">
              {[50, 100, 300, 500].map((amt) => (
                <button
                  key={amt}
                  onClick={() => setPokStake(amt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black border transition-all ${
                    pokStake === amt
                      ? 'bg-emerald-500 text-white border-emerald-400'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {amt}฿
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-emerald-950 rounded-2xl p-6 border border-emerald-500/30 text-white">
            {/* Dealer Hand */}
            <div className="space-y-3 text-center">
              <div className="text-xs font-mono uppercase tracking-widest text-emerald-300">เจ้ามือ (Dealer)</div>
              <div className="flex justify-center gap-3 min-h-[112px] items-center">
                {dealerHand.length === 0 ? (
                  <div className="text-xs font-mono text-emerald-300/60">รอแจกไพ่</div>
                ) : (
                  dealerHand.map((c, idx) => (
                    <div
                      key={idx}
                      className="w-20 h-28 rounded-xl bg-white text-slate-950 border-2 border-slate-300 shadow-lg flex flex-col items-center justify-center font-mono font-black text-2xl"
                    >
                      <span className={c.suit === '♥' || c.suit === '♦' ? 'text-red-600' : 'text-slate-900'}>
                        {c.rank}
                      </span>
                      <span className={c.suit === '♥' || c.suit === '♦' ? 'text-red-600 text-xl' : 'text-slate-900 text-xl'}>
                        {c.suit}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Player Hand */}
            <div className="space-y-3 text-center">
              <div className="text-xs font-mono uppercase tracking-widest text-amber-300">ผู้เล่น (You)</div>
              <div className="flex justify-center gap-3 min-h-[112px] items-center">
                {playerHand.length === 0 ? (
                  <div className="text-xs font-mono text-amber-200/60">กดแจกไพ่เพื่อเริ่มเล่น</div>
                ) : (
                  playerHand.map((c, idx) => (
                    <div
                      key={idx}
                      className="w-20 h-28 rounded-xl bg-white text-slate-950 border-2 border-amber-400 shadow-lg flex flex-col items-center justify-center font-mono font-black text-2xl"
                    >
                      <span className={c.suit === '♥' || c.suit === '♦' ? 'text-red-600' : 'text-slate-900'}>
                        {c.rank}
                      </span>
                      <span className={c.suit === '♥' || c.suit === '♦' ? 'text-red-600 text-xl' : 'text-slate-900 text-xl'}>
                        {c.suit}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {pokResult && (
            <div
              className={`p-3 rounded-xl text-center font-mono font-bold text-sm border ${
                pokResult.won === true
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                  : pokResult.won === null
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
              }`}
            >
              {pokResult.text}
            </div>
          )}

          <button
            onClick={handleDealPokDeng}
            disabled={isDealing}
            className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-60"
          >
            <Coins size={16} />
            <span>{isDealing ? 'กำลังแจกไพ่...' : `แจกไพ่ป๊อกเด้ง (${pokStake.toLocaleString()} ฿)`}</span>
          </button>
        </div>
      )}
    </div>
  );
};
