export type BetMode = 'single' | 'step' | 'parlay';

export interface BetModeRule {
  id: BetMode;
  minPicks: number;
  labelTh: string;
  labelEn: string;
  descriptionTh: string;
  descriptionEn: string;
}

export const BET_MODE_RULES: Record<BetMode, BetModeRule> = {
  single: {
    id: 'single',
    minPicks: 1,
    labelTh: 'แทงบอลเต็ง',
    labelEn: 'Single',
    descriptionTh: 'วางเดิมพันแยกทีละคู่ กำหนดยอดแต่ละคู่ได้อิสระ',
    descriptionEn: 'Bet independently on each pick with per-match stakes',
  },
  step: {
    id: 'step',
    minPicks: 2,
    labelTh: 'บอลสเต็ป',
    labelEn: 'Step',
    descriptionTh: 'เลือกอย่างน้อย 2 คู่ คูณราคาน้ำสะสมต่อเนื่อง',
    descriptionEn: 'Select at least 2 picks for cumulative step odds',
  },
  parlay: {
    id: 'parlay',
    minPicks: 3,
    labelTh: 'มิกพาร์เลย์',
    labelEn: 'Mix Parlay',
    descriptionTh: 'รวม HDP + สูง/ต่ำ อย่างน้อย 3 คู่ รับโบนัสเพิ่มสูงสุด +8%',
    descriptionEn: 'Combine 3+ picks across markets for up to +8% bonus',
  },
};

export interface EngineBetItem {
  matchId: string;
  type: string;
  odds: number;
}

export interface BetSlipSummary {
  betMode: BetMode;
  rule: BetModeRule;
  picksCount: number;
  minPicks: number;
  hasEnoughPicks: boolean;
  missingPicks: number;
  parlayBonusPct: number;
  totalOdds: string;
  totalStakeAmount: number;
  potentialWin: string;
  canPlaceBet: boolean;
  validationMessageTh: string | null;
  validationMessageEn: string | null;
}

export function toDecimalOdds(odds: number): number {
  if (!Number.isFinite(odds)) return 1.9;
  if (odds < 0) {
    // Convert negative Malay odds to decimal multiplier (e.g. -0.85 -> 1 + 1/0.85)
    return Number((1 + 1 / Math.max(0.1, Math.abs(odds))).toFixed(4));
  }
  if (odds >= 1.01) {
    // Already decimal or HK >= 1.01 -> keep safe range
    return odds < 1.35 ? Number((1 + odds).toFixed(4)) : Number(odds.toFixed(4));
  }
  return Number((1 + odds).toFixed(4));
}

export function computeBetSlipSummary(params: {
  bets: EngineBetItem[];
  betMode: BetMode;
  stake: string;
  singleStakes: Record<string, string>;
}): BetSlipSummary {
  const { bets, betMode, stake, singleStakes } = params;
  const rule = BET_MODE_RULES[betMode];
  const picksCount = bets.length;
  const minPicks = rule.minPicks;
  const hasEnoughPicks = picksCount >= minPicks;
  const missingPicks = Math.max(0, minPicks - picksCount);

  const parlayBonusPct =
    betMode === 'parlay' && picksCount >= 3
      ? picksCount >= 7
        ? 8
        : picksCount >= 5
        ? 5
        : 3
      : 0;

  let totalOddsNum = 0;
  if (picksCount > 0) {
    if (betMode === 'single') {
      totalOddsNum =
        picksCount === 1
          ? toDecimalOdds(bets[0].odds)
          : bets.reduce((acc, b) => acc + toDecimalOdds(b.odds), 0) / picksCount;
    } else {
      const rawProduct = bets.reduce((acc, b) => acc * toDecimalOdds(b.odds), 1);
      totalOddsNum = parlayBonusPct > 0 ? rawProduct * (1 + parlayBonusPct / 100) : rawProduct;
    }
  }

  let totalStakeAmount = 0;
  let potentialWinNum = 0;

  if (betMode === 'single' && picksCount > 0) {
    bets.forEach((b) => {
      const key = `${b.matchId}__${b.type}`;
      const s = Math.max(0, parseFloat(singleStakes[key] ?? stake ?? '0') || 0);
      totalStakeAmount += s;
      if (s > 0) {
        const win = b.odds > 0 ? s * (1 + b.odds) : s + s * Math.abs(b.odds);
        potentialWinNum += win;
      }
    });
  } else {
    const s = Math.max(0, parseFloat(stake || '0') || 0);
    totalStakeAmount = s;
    potentialWinNum = picksCount > 0 && s > 0 ? s * totalOddsNum : 0;
  }

  const canPlaceBet = picksCount > 0 && hasEnoughPicks && totalStakeAmount > 0;

  let validationMessageTh: string | null = null;
  let validationMessageEn: string | null = null;
  if (picksCount > 0 && !hasEnoughPicks) {
    validationMessageTh = `โหมด${rule.labelTh} ต้องเลือกอย่างน้อย ${minPicks} คู่ (ตอนนี้ ${picksCount}/${minPicks} คู่)`;
    validationMessageEn = `${rule.labelEn} requires at least ${minPicks} picks (${picksCount}/${minPicks})`;
  } else if (picksCount > 0 && totalStakeAmount <= 0) {
    validationMessageTh = 'กรุณาระบุจำนวนเงินเดิมพัน';
    validationMessageEn = 'Please enter a valid stake amount';
  }

  return {
    betMode,
    rule,
    picksCount,
    minPicks,
    hasEnoughPicks,
    missingPicks,
    parlayBonusPct,
    totalOdds: totalOddsNum.toFixed(2),
    totalStakeAmount,
    potentialWin: potentialWinNum.toFixed(2),
    canPlaceBet,
    validationMessageTh,
    validationMessageEn,
  };
}
