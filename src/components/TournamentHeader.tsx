import React from 'react';
import { Bell, Trophy, Shield } from 'lucide-react';

export interface TournamentTheme {
  bgGradient: string;
  borderColor: string;
  textColor: string;
  accentColor: string;
  badgeBg: string;
  watermarkText: string;
  patternStyle?: string;
}

export function getTournamentTheme(leagueName: string): TournamentTheme {
  const name = leagueName.toLowerCase();

  if (name.includes('premier') || name.includes('พรีเมียร์') || name.includes('eng.1')) {
    return {
      bgGradient: 'from-[#38003c] via-[#240028] to-[#120015]',
      borderColor: 'border-purple-500/40',
      textColor: 'text-white',
      accentColor: 'text-[#00ff87]',
      badgeBg: 'bg-[#00ff87] text-slate-950',
      watermarkText: 'PREMIER LEAGUE 🦁'
    };
  }

  if (name.includes('la liga') || name.includes('ลาลีกา') || name.includes('esp.1')) {
    return {
      bgGradient: 'from-[#1a0008] via-[#66000e] to-[#110005]',
      borderColor: 'border-red-500/50',
      textColor: 'text-white',
      accentColor: 'text-[#ffcc00]',
      badgeBg: 'bg-[#ffcc00] text-slate-950',
      watermarkText: 'LALIGA EA SPORTS 🇪🇸'
    };
  }

  if (name.includes('serie a') || name.includes('กัลโช่') || name.includes('เซเรีย') || name.includes('ita.1')) {
    return {
      bgGradient: 'from-[#001e3d] via-[#003865] to-[#001020]',
      borderColor: 'border-cyan-500/40',
      textColor: 'text-white',
      accentColor: 'text-[#00e5ff]',
      badgeBg: 'bg-[#00e5ff] text-slate-950',
      watermarkText: 'SERIE A TIM 🇮🇹'
    };
  }

  if (name.includes('bundesliga') || name.includes('บุนเดส') || name.includes('ger.1')) {
    return {
      bgGradient: 'from-[#200003] via-[#800008] to-[#150003]',
      borderColor: 'border-red-600/40',
      textColor: 'text-white',
      accentColor: 'text-white',
      badgeBg: 'bg-white text-red-700',
      watermarkText: 'BUNDESLIGA 🇩🇪'
    };
  }

  if (name.includes('champions') || name.includes('แชมเปียนส์') || name.includes('uefa')) {
    return {
      bgGradient: 'from-[#061024] via-[#112a59] to-[#040918]',
      borderColor: 'border-amber-400/50',
      textColor: 'text-white',
      accentColor: 'text-[#ffd700]',
      badgeBg: 'bg-[#ffd700] text-slate-950',
      watermarkText: 'UEFA CHAMPIONS LEAGUE ⭐'
    };
  }

  if (name.includes('thai') || name.includes('ไทยลีก') || name.includes('บุรีรัมย์')) {
    return {
      bgGradient: 'from-[#002412] via-[#00522a] to-[#00140a]',
      borderColor: 'border-emerald-500/40',
      textColor: 'text-white',
      accentColor: 'text-[#f2c94c]',
      badgeBg: 'bg-[#f2c94c] text-slate-950',
      watermarkText: 'THAI LEAGUE 👑'
    };
  }

  if (name.includes('world cup') || name.includes('บอลโลก') || name.includes('ทีมชาติ')) {
    return {
      bgGradient: 'from-[#1e1b4b] via-[#311b92] to-[#0f0e26]',
      borderColor: 'border-indigo-400/40',
      textColor: 'text-white',
      accentColor: 'text-[#fbbf24]',
      badgeBg: 'bg-[#fbbf24] text-slate-950',
      watermarkText: 'WORLD CUP / NATIONAL 🏆'
    };
  }

  // Default Standard League
  return {
    bgGradient: 'from-blue-700 via-blue-600 to-indigo-800',
    borderColor: 'border-blue-500/30',
    textColor: 'text-white',
    accentColor: 'text-sky-300',
    badgeBg: 'bg-white/20 text-white',
    watermarkText: 'FOOTBALL LEAGUE ⚽'
  };
}

interface TournamentHeaderProps {
  leagueName: string;
  leagueLogo?: string;
  isFollowed?: boolean;
  onToggleFollow?: () => void;
  lang?: 'th' | 'en';
}

export const TournamentHeader: React.FC<TournamentHeaderProps> = ({
  leagueName,
  leagueLogo,
  isFollowed = false,
  onToggleFollow,
  lang = 'th'
}) => {
  const theme = getTournamentTheme(leagueName);

  return (
    <div className={`relative px-4 py-3 bg-gradient-to-r ${theme.bgGradient} border-b ${theme.borderColor} shadow-md overflow-hidden text-white flex items-center justify-between`}>
      {/* Background Graphic Watermark */}
      <div className="absolute right-12 top-1/2 -translate-y-1/2 text-white/5 font-black text-2xl tracking-widest pointer-events-none select-none uppercase font-mono">
        {theme.watermarkText}
      </div>

      <div className="flex items-center gap-3 relative z-10">
        {leagueLogo ? (
          <img src={leagueLogo} alt={leagueName} referrerPolicy="no-referrer" className="w-6 h-6 object-contain filter drop-shadow-md" />
        ) : (
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs">
            🏆
          </div>
        )}
        <div>
          <div className="flex items-center gap-2">
            <span className="league-name text-xs font-black uppercase tracking-wider text-white">
              {leagueName}
            </span>
            <span className={`text-[9px] font-black px-1.5 py-0.2 rounded ${theme.badgeBg} uppercase`}>
              LEAGUE
            </span>
          </div>
        </div>
      </div>

      {onToggleFollow && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFollow();
          }}
          className={`relative z-10 flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-bold transition-all shadow-xs ${
            isFollowed 
              ? 'bg-amber-400 text-slate-950 font-black ring-2 ring-amber-300' 
              : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
          }`}
          title={isFollowed ? 'กำลังติดตามเตะสด (Firestore)' : 'กดติดตามแจ้งเตือนเตะสด'}
        >
          <Bell size={12} fill={isFollowed ? 'currentColor' : 'none'} />
          <span>
            {isFollowed 
              ? (lang === 'th' ? '✓ ติดตามเตะสดแล้ว' : '✓ Following') 
              : (lang === 'th' ? 'ติดตามเตะสด' : 'Follow')}
          </span>
        </button>
      )}
    </div>
  );
};
