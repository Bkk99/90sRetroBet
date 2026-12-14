import React, { useMemo, useId } from 'react';
import {
  PREMIER_LEAGUE_STANDINGS,
  LA_LIGA_STANDINGS,
  SERIE_A_STANDINGS,
  BUNDESLIGA_STANDINGS,
  LIGUE_1_STANDINGS,
  THAI_LEAGUE_STANDINGS,
  J_LEAGUE_STANDINGS,
  UCL_STANDINGS,
  StandingsRow,
} from '../data/standingsData';
import { resolveNormalizedTeamName, stripClubAffixes } from '../services/footballLogos';

export type FormResult = 'W' | 'D' | 'L';

const ALL_STANDINGS: StandingsRow[] = [
  ...PREMIER_LEAGUE_STANDINGS,
  ...LA_LIGA_STANDINGS,
  ...SERIE_A_STANDINGS,
  ...BUNDESLIGA_STANDINGS,
  ...LIGUE_1_STANDINGS,
  ...THAI_LEAGUE_STANDINGS,
  ...J_LEAGUE_STANDINGS,
  ...UCL_STANDINGS,
];

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getTeamFormHistory(teamName: string, isFavorite?: boolean): FormResult[] {
  const clean = (teamName || '').trim();
  if (!clean) return ['W', 'D', 'W', 'L', 'W'];

  const normalized = resolveNormalizedTeamName(clean).toLowerCase();
  const strippedNorm = stripClubAffixes(normalized).toLowerCase();
  const strippedRaw = stripClubAffixes(clean).toLowerCase();

  const matched = ALL_STANDINGS.find((row) => {
    const t1 = (row.team || '').toLowerCase();
    const t2 = (row.team_name || '').toLowerCase();
    return (
      t1 === normalized ||
      t2 === normalized ||
      t1 === clean.toLowerCase() ||
      t2 === clean.toLowerCase() ||
      (strippedNorm && (t1.includes(strippedNorm) || t2.includes(strippedNorm))) ||
      (strippedRaw && (t1.includes(strippedRaw) || t2.includes(strippedRaw)))
    );
  });

  if (matched?.form && matched.form.length >= 5) {
    return matched.form.slice(-5).map((f) => (f === 'W' || f === 'D' || f === 'L' ? f : 'D'));
  }

  // Deterministic 5-match form derived from normalized team name + favorite bias
  const seed = hashString(normalized || clean);
  const pool: FormResult[] = isFavorite
    ? ['W', 'W', 'W', 'D', 'W', 'D', 'L', 'W']
    : ['W', 'D', 'L', 'D', 'W', 'L', 'D', 'L'];

  const out: FormResult[] = [];
  for (let i = 0; i < 5; i++) {
    const idx = (seed + i * 7 + (seed >> (i * 3))) % pool.length;
    out.push(pool[idx]);
  }
  return out;
}

export function getTeamCornerTrend(teamName: string, isFavorite?: boolean, formOverride?: FormResult[]): number[] {
  const form = formOverride || getTeamFormHistory(teamName, isFavorite);
  const seed = hashString(resolveNormalizedTeamName(teamName || 'team'));
  return form.map((res, idx) => {
    const base = isFavorite ? 6 : 4;
    const formBonus = res === 'W' ? 2 : res === 'D' ? 0 : -1;
    const jitter = ((seed >> (idx * 2)) % 3) - 1;
    return Math.max(2, Math.min(10, base + formBonus + jitter));
  });
}

export function deriveCornerHandicap(match: any): {
  cornersHdp: string;
  cornersHomeOdds: number;
  cornersAwayOdds: number;
} {
  if (match.cornersHdp && match.cornersHomeOdds && match.cornersAwayOdds) {
    return {
      cornersHdp: String(match.cornersHdp),
      cornersHomeOdds: Number(match.cornersHomeOdds),
      cornersAwayOdds: Number(match.cornersAwayOdds),
    };
  }
  const rawHdp = String(match.hdp || '0.5');
  let cornersHdp = '0.5';
  if (rawHdp === 'เสมอ' || rawHdp === '0') cornersHdp = '0/0.5';
  else if (rawHdp.includes('1.5') || rawHdp.includes('2')) cornersHdp = '1.5';
  else if (rawHdp.includes('1')) cornersHdp = '1';
  else if (rawHdp.includes('0.5/1')) cornersHdp = '0.5/1';

  const baseHome = parseFloat(String(match.homeOdds || 0.90));
  const baseAway = parseFloat(String(match.awayOdds || 0.92));
  const cornersHomeOdds = Number(Math.max(0.75, Math.min(0.98, Math.abs(baseHome) || 0.90)).toFixed(2));
  const cornersAwayOdds = Number(Math.max(0.75, Math.min(0.98, Math.abs(baseAway) || 0.92)).toFixed(2));

  return { cornersHdp, cornersHomeOdds, cornersAwayOdds };
}

interface MatchFormSparklineProps {
  teamName: string;
  isFavorite?: boolean;
  showTrendLine?: boolean;
  className?: string;
}

const FORM_COLORS: Record<FormResult, { fill: string; label: string }> = {
  W: { fill: '#10b981', label: 'ชนะ (W)' },
  D: { fill: '#f59e0b', label: 'เสมอ (D)' },
  L: { fill: '#ef4444', label: 'แพ้ (L)' },
};

export const MatchFormSparkline: React.FC<MatchFormSparklineProps> = ({
  teamName,
  isFavorite,
  showTrendLine = true,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const form = useMemo(() => getTeamFormHistory(teamName, isFavorite), [teamName, isFavorite]);
  const cornerTrend = useMemo(
    () => getTeamCornerTrend(teamName, isFavorite, form),
    [teamName, isFavorite, form]
  );

  // Build SVG points for corner-kick attacking trend line (5 points across 30x12)
  const { polylinePoints, lastX, lastY } = useMemo(() => {
    const minVal = 2;
    const maxVal = 10;
    const pts = cornerTrend.map((val, i) => {
      const x = 2 + i * 6.5;
      const ratio = (val - minVal) / (maxVal - minVal);
      const y = 11 - ratio * 9;
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    });
    return {
      polylinePoints: pts.map((p) => `${p.x},${p.y}`).join(' '),
      lastX: pts[pts.length - 1]?.x ?? 28,
      lastY: pts[pts.length - 1]?.y ?? 6,
    };
  }, [cornerTrend]);

  const titleText = `ฟอร์ม 5 นัด: ${form.join('-')} · เฉลี่ยเตะมุม ${(
    cornerTrend.reduce((a, b) => a + b, 0) / cornerTrend.length
  ).toFixed(1)}/นัด`;

  const lastForm = form[form.length - 1];
  const strokeColor = lastForm === 'W' ? '#10b981' : lastForm === 'D' ? '#f59e0b' : '#ef4444';

  return (
    <span
      className={`inline-flex items-center gap-1 shrink-0 select-none ${className}`}
      title={titleText}
      aria-label={titleText}
    >
      {showTrendLine && (
        <svg
          viewBox="0 0 30 13"
          className="w-[26px] h-[11px] shrink-0 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`spark-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#64748b" stopOpacity="0.65" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="1" />
            </linearGradient>
          </defs>
          <polyline
            fill="none"
            stroke={`url(#spark-${uid})`}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
          <circle cx={lastX} cy={lastY} r="1.8" fill={strokeColor} />
        </svg>
      )}
      <svg
        viewBox="0 0 43 9"
        className="w-[38px] h-[8px] shrink-0"
        role="img"
        aria-label={form.join(' ')}
      >
        {form.map((res, idx) => (
          <rect
            key={idx}
            x={idx * 9}
            y="1"
            width="7"
            height="7"
            rx="1.6"
            fill={FORM_COLORS[res].fill}
          />
        ))}
      </svg>
    </span>
  );
};
