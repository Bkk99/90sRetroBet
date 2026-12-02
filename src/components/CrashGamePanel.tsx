import React, { useState, useEffect, useRef } from 'react';
import { Plane, Flame, RefreshCw, ShieldCheck, Zap, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

interface CrashGamePanelProps {
  currentUser: { id: number; phone: string; credit: number; role: string } | null;
  onUpdateCredit?: (newCredit: number) => void;
  onOpenAuth?: () => void;
  lang?: 'th' | 'en';
}

interface CrashStateResponse {
  roundId: number;
  phase: 'waiting' | 'flying' | 'crashed';
  multiplier: number;
  countdownMs: number;
  crashPoint: number | null;
  history: number[];
  activePlayers: number;
  myBet: {
    betId: string;
    stake: number;
    autoCashout: number | null;
    cashedOutAt: number | null;
    payout: number;
  } | null;
  userCredit: number | null;
}

export const CrashGamePanel: React.FC<CrashGamePanelProps> = ({
  currentUser,
  onUpdateCredit,
  onOpenAuth,
  lang = 'th',
}) => {
  const [state, setState] = useState<CrashStateResponse>({
    roundId: 1001,
    phase: 'waiting',
    multiplier: 1.0,
    countdownMs: 5000,
    crashPoint: null,
    history: [2.45, 1.32, 5.8, 1.84, 14.2, 1.08, 3.15],
    activePlayers: 26,
    myBet: null,
    userCredit: null,
  });
  const [stake, setStake] = useState<number>(100);
  const [autoCashoutEnabled, setAutoCashoutEnabled] = useState<boolean>(true);
  const [autoCashoutTarget, setAutoCashoutTarget] = useState<string>('2.00');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [demoBet, setDemoBet] = useState<{
    betId: string;
    roundId: number;
    stake: number;
    autoCashout: number | null;
    cashedOutAt: number | null;
    payout: number;
  } | null>(null);
  const lastSettledRoundRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    const poll = async () => {
      try {
        const qs = currentUser ? `?userId=${currentUser.id}` : '';
        const res = await fetch(`/api/crash/state${qs}`);
        if (!res.ok) return;
        const data: CrashStateResponse = await res.json();
        if (!active) return;
        setState(data);

        // Sync user wallet if auto-cashout triggered on server background
        if (currentUser && typeof data.userCredit === 'number' && data.userCredit !== currentUser.credit) {
          onUpdateCredit?.(data.userCredit);
        }

        if (
          data.myBet?.cashedOutAt &&
          lastSettledRoundRef.current !== data.roundId
        ) {
          lastSettledRoundRef.current = data.roundId;
          toast.success(
            lang === 'th'
              ? `✈️ ถอนตัวอัตโนมัติ @${data.myBet.cashedOutAt.toFixed(2)}x รับ ${data.myBet.payout.toLocaleString()} ฿`
              : `✈️ Auto Cash Out @${data.myBet.cashedOutAt.toFixed(2)}x (+${data.myBet.payout.toLocaleString()} ฿)`
          );
        }
      } catch {
        // Silent retry on transient polling failure
      }
    };

    poll();
    const timer = setInterval(poll, 180);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [currentUser?.id]);

  // Keep guest demo bet cleared when new round starts
  useEffect(() => {
    if (demoBet && demoBet.roundId !== state.roundId) {
      setDemoBet(null);
    }
    if (demoBet && demoBet.cashedOutAt === null && state.phase === 'flying' && demoBet.autoCashout && state.multiplier >= demoBet.autoCashout) {
      const win = Math.round(demoBet.stake * demoBet.autoCashout);
      setDemoBet({ ...demoBet, cashedOutAt: demoBet.autoCashout, payout: win });
      toast.success(
        lang === 'th'
          ? `✈️ (ทดลอง) ถอนตัวสำเร็จ @${demoBet.autoCashout.toFixed(2)}x รับ ${win.toLocaleString()} ฿`
          : `✈️ Demo Cash Out @${demoBet.autoCashout.toFixed(2)}x`
      );
    }
  }, [state.roundId, state.phase, state.multiplier]);

  const activeBet = currentUser ? state.myBet : demoBet;

  const handlePlaceBet = async () => {
    if (submitting || state.phase !== 'waiting') return;
    if (currentUser && currentUser.credit < stake) {
      toast.error(lang === 'th' ? 'เครดิตไม่เพียงพอ กรุณาเติมเงิน' : 'Insufficient credit');
      return;
    }

    setSubmitting(true);
    try {
      const autoVal = autoCashoutEnabled ? parseFloat(autoCashoutTarget) : null;
      const res = await fetch('/api/crash/bet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.id || null,
          stake,
          autoCashout: autoVal && autoVal >= 1.1 ? autoVal : null,
          playerLabel: currentUser?.phone || 'Guest',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'ไม่สามารถวางเดิมพันได้');
        return;
      }
      if (!currentUser) {
        setDemoBet({
          betId: data.bet.betId,
          roundId: data.roundId,
          stake,
          autoCashout: autoVal && autoVal >= 1.1 ? autoVal : null,
          cashedOutAt: null,
          payout: 0,
        });
      } else if (typeof data.newCredit === 'number') {
        onUpdateCredit?.(data.newCredit);
      }
      toast.success(
        lang === 'th'
          ? `วางเดิมพัน ${stake.toLocaleString()} ฿ สำเร็จ รอบ #${data.roundId}`
          : `Bet ${stake.toLocaleString()} ฿ placed for Round #${data.roundId}`
      );
    } catch {
      toast.error('การเชื่อมต่อขัดข้อง');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCashOut = async () => {
    if (!activeBet || activeBet.cashedOutAt !== null || state.phase !== 'flying' || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/crash/cashout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?.id || null,
          betId: activeBet.betId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'ถอนตัวไม่ทัน เครื่องบินตกแล้ว');
        return;
      }
      if (!currentUser && demoBet) {
        setDemoBet({ ...demoBet, cashedOutAt: data.cashedOutAt, payout: data.payout });
      } else if (typeof data.newCredit === 'number') {
        onUpdateCredit?.(data.newCredit);
      }
      lastSettledRoundRef.current = state.roundId;
      toast.success(
        lang === 'th'
          ? `🎉 ถอนตัวทัน @${data.cashedOutAt.toFixed(2)}x รับ ${data.payout.toLocaleString()} ฿`
          : `🎉 Cashed out @${data.cashedOutAt.toFixed(2)}x (+${data.payout.toLocaleString()} ฿)`
      );
    } catch {
      toast.error('ไม่สามารถส่งคำสั่ง Cash Out ได้');
    } finally {
      setSubmitting(false);
    }
  };

  // Visual plane coordinates normalized 0..100
  const flightProgress =
    state.phase === 'waiting'
      ? 0
      : Math.min(92, Math.log2(Math.max(1, state.multiplier)) * 24);
  const planeX = 8 + flightProgress;
  const planeY = 82 - Math.min(68, flightProgress * 0.78);

  return (
    <div className="bg-slate-950 text-white rounded-2xl border border-rose-500/30 shadow-xl overflow-hidden">
      {/* Top Bar: Continuous Server Round + Recent Multipliers */}
      <div className="px-4 py-2.5 bg-gradient-to-r from-slate-900 via-rose-950/60 to-slate-950 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center shadow-sm">
            <Plane size={16} className="text-white -rotate-12" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black tracking-wide">Aviator / JetX Live</h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                ROUND #{state.roundId}
              </span>
            </div>
            <p className="text-[10px] text-slate-400">
              {lang === 'th'
                ? `รอบทำงานต่อเนื่องบนเซิร์ฟเวอร์อัตโนมัติ · ผู้เล่นออนไลน์ ${state.activePlayers} คน`
                : `Continuous server flight loop · ${state.activePlayers} players active`}
            </p>
          </div>
        </div>

        {/* History Pills */}
        <div className="flex items-center gap-1 overflow-x-auto touch-pan-x [scrollbar-width:none] py-0.5">
          {state.history.slice(0, 9).map((h, i) => (
            <span
              key={`${h}-${i}`}
              className={`font-mono text-[10px] font-black px-2 py-0.5 rounded-md shrink-0 ${
                h >= 10
                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                  : h >= 2
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                  : 'bg-sky-500/15 text-sky-300 border border-sky-500/25'
              }`}
            >
              {h.toFixed(2)}x
            </span>
          ))}
        </div>
      </div>

      {/* Body: Radar Flight Display + Action Controls */}
      <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Flight Graph Canvas */}
        <div className="lg:col-span-7 relative rounded-xl bg-gradient-to-b from-[#0b1021] to-[#050814] border border-slate-800 h-56 overflow-hidden flex flex-col items-center justify-center">
          {/* Grid background */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            <line x1="0" y1="25" x2="100" y2="25" stroke="rgba(148,163,184,0.08)" strokeWidth="0.3" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(148,163,184,0.08)" strokeWidth="0.3" />
            <line x1="0" y1="75" x2="100" y2="75" stroke="rgba(148,163,184,0.08)" strokeWidth="0.3" />
            {state.phase !== 'waiting' && (
              <path
                d={`M 4 90 Q ${(planeX + 4) / 2} 90, ${planeX} ${planeY}`}
                fill="none"
                stroke={state.phase === 'crashed' ? '#f43f5e' : '#fbbf24'}
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            )}
          </svg>

          {/* Plane Icon */}
          {state.phase === 'flying' && (
            <div
              className="absolute transition-all duration-150 pointer-events-none"
              style={{ left: `${planeX}%`, top: `${planeY}%`, transform: 'translate(-50%, -50%)' }}
            >
              <div className="p-2 rounded-full bg-rose-500/20 shadow-[0_0_24px_rgba(244,63,94,0.6)]">
                <Plane size={24} className="text-rose-400 -rotate-12" />
              </div>
            </div>
          )}

          {/* Center Big Multiplier / Countdown */}
          <div className="relative z-10 text-center space-y-1 px-4">
            {state.phase === 'waiting' ? (
              <>
                <div className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                  {lang === 'th' ? 'เตรียมขึ้นบินรอบถัดไป' : 'PREPARING NEXT TAKEOFF'}
                </div>
                <div className="text-4xl font-mono tabular-nums font-black text-white">
                  {(state.countdownMs / 1000).toFixed(1)}s
                </div>
                <div className="w-40 h-1.5 bg-slate-800 rounded-full mx-auto overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-150"
                    style={{ width: `${Math.min(100, Math.max(0, (state.countdownMs / 5500) * 100))}%` }}
                  />
                </div>
              </>
            ) : state.phase === 'flying' ? (
              <>
                <div className="text-5xl sm:text-6xl font-mono tabular-nums font-black text-white drop-shadow-[0_2px_18px_rgba(251,191,36,0.35)]">
                  {state.multiplier.toFixed(2)}x
                </div>
                {activeBet && activeBet.cashedOutAt === null && (
                  <div className="text-xs font-mono font-bold text-emerald-400">
                    {lang === 'th' ? 'กำไรปัจจุบัน: ' : 'Live Win: '}
                    {Math.round(activeBet.stake * state.multiplier).toLocaleString()} ฿
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="text-xs font-black uppercase tracking-widest text-rose-400">
                  {lang === 'th' ? '💥 บินหนีไปแล้ว (FLEW AWAY)' : '💥 FLEW AWAY'}
                </div>
                <div className="text-4xl sm:text-5xl font-mono tabular-nums font-black text-rose-500">
                  {(state.crashPoint || state.multiplier).toFixed(2)}x
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Controls: Stake + Auto Cashout + Action Button */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-bold">
                {currentUser ? (lang === 'th' ? 'เครดิตคงเหลือ' : 'Wallet') : (lang === 'th' ? 'โหมดทดลองเล่น' : 'Demo Mode')}
              </span>
              {currentUser ? (
                <span className="font-mono font-black text-amber-400">
                  {currentUser.credit.toLocaleString()} ฿
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="text-[11px] font-bold text-sky-400 hover:underline"
                >
                  {lang === 'th' ? 'เข้าสู่ระบบเพื่อเล่นเงินจริง' : 'Sign in to bet real'}
                </button>
              )}
            </div>

            {/* Stake Presets */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold">
                <span>{lang === 'th' ? 'ยอดเดิมพัน (฿)' : 'Stake (฿)'}</span>
                <span className="font-mono text-white font-black">{stake.toLocaleString()} ฿</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[50, 100, 500, 1000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    disabled={state.phase !== 'waiting' || !!activeBet}
                    onClick={() => setStake(amt)}
                    className={`h-8 rounded-lg text-xs font-mono font-black border transition-all disabled:opacity-50 ${
                      stake === amt
                        ? 'bg-blue-600 border-blue-400 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {amt}
                  </button>
                ))}
              </div>
            </div>

            {/* Background Auto-Cashout Setting */}
            <div className="flex items-center justify-between gap-2 bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoCashoutEnabled}
                  onChange={(e) => setAutoCashoutEnabled(e.target.checked)}
                  className="rounded border-slate-600 accent-emerald-500"
                />
                <span>{lang === 'th' ? 'ถอนอัตโนมัติที่ (x)' : 'Auto Cashout (x)'}</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="1.1"
                disabled={!autoCashoutEnabled}
                value={autoCashoutTarget}
                onChange={(e) => setAutoCashoutTarget(e.target.value)}
                className="w-20 h-7 bg-slate-900 border border-slate-700 rounded px-2 text-right font-mono text-xs font-black text-amber-400 focus:outline-none focus:border-amber-400 disabled:opacity-40"
              />
            </div>
          </div>

          {/* Primary Bet / Cash Out Button */}
          <div>
            {activeBet && activeBet.cashedOutAt !== null ? (
              <div className="w-full h-11 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-black text-xs flex items-center justify-center gap-1.5">
                <CheckCircle2 size={16} />
                <span>
                  {lang === 'th'
                    ? `รับเงินแล้ว @${activeBet.cashedOutAt.toFixed(2)}x (+${activeBet.payout.toLocaleString()} ฿)`
                    : `Cashed Out @${activeBet.cashedOutAt.toFixed(2)}x (+${activeBet.payout.toLocaleString()} ฿)`}
                </span>
              </div>
            ) : activeBet && state.phase === 'flying' ? (
              <button
                type="button"
                disabled={submitting}
                onClick={handleCashOut}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition-transform active:scale-98"
              >
                <Zap size={16} />
                <span>
                  {lang === 'th'
                    ? `ถอนเงินทันที (${Math.round(activeBet.stake * state.multiplier).toLocaleString()} ฿)`
                    : `CASH OUT (${Math.round(activeBet.stake * state.multiplier).toLocaleString()} ฿)`}
                </span>
              </button>
            ) : activeBet && state.phase === 'waiting' ? (
              <div className="w-full h-11 rounded-xl bg-blue-600/25 border border-blue-500/40 text-sky-300 font-black text-xs flex items-center justify-center gap-1.5">
                <RefreshCw size={14} className="animate-spin" />
                <span>{lang === 'th' ? 'เดิมพันรอบนี้แล้ว รอขึ้นบิน...' : 'Bet locked for takeoff...'}</span>
              </div>
            ) : (
              <button
                type="button"
                disabled={state.phase !== 'waiting' || submitting}
                onClick={handlePlaceBet}
                className="w-full h-11 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-black text-sm shadow-lg flex items-center justify-center gap-2 transition-all"
              >
                <Flame size={16} />
                <span>
                  {state.phase === 'waiting'
                    ? (lang === 'th' ? `วางเดิมพัน ${stake.toLocaleString()} ฿` : `Place Bet (${stake.toLocaleString()} ฿)`)
                    : (lang === 'th' ? 'กำลังบิน — รอรอบถัดไป' : 'In Flight — Wait Next Round')}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
