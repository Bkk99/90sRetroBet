import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, BarChart3, Sparkles, Swords, Target, Activity, Flag, 
  TrendingUp, Award, CheckCircle2, Shield, FileText, Printer
} from 'lucide-react';
import { getMatchPossessionStats } from './MatchPossessionMiniChart';
import { TeamLogo } from './TeamLogo';

interface MatchStatsAndTipModalProps {
  isOpen: boolean;
  onClose: () => void;
  match: any | null;
  lang?: 'th' | 'en';
  onOpenH2H?: (home: string, away: string) => void;
  onExportPdf?: (match: any) => void;
}

export function MatchStatsAndTipModal({
  isOpen,
  onClose,
  match,
  lang = 'th',
  onOpenH2H,
  onExportPdf
}: MatchStatsAndTipModalProps) {
  if (!isOpen || !match) return null;

  const stats = getMatchPossessionStats(match);
  const isLive = match.isLive;

  const winProbability = match.prediction?.match(/\d+%/)?.[0] || '88%';
  const pickTeam = match.prediction || (
    lang === 'th' 
      ? `ฟันธง ${match.isHomeFavorite ? match.home : match.isAwayFavorite ? match.away : match.home}` 
      : `Pick ${match.isHomeFavorite ? match.home : match.away}`
  );

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-blue-900/30 via-slate-900/10 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 flex items-center justify-center text-blue-600 dark:text-sky-400">
              <BarChart3 size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-blue-600 dark:text-sky-400 uppercase tracking-widest">
                  {match.leagueName || 'MATCH STATS'}
                </span>
                {isLive && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] font-black bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    LIVE {match.minute ? `${match.minute}'` : ''}
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                {match.home} vs {match.away}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onExportPdf && (
              <button
                type="button"
                onClick={() => onExportPdf(match)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-xs transition-all hover:scale-105"
                title={lang === 'th' ? 'พิมพ์รายงาน PDF สถิติและ H2H' : 'Generate Printable PDF Report'}
              >
                <FileText size={13} />
                <span>{lang === 'th' ? 'พิมพ์รายงาน PDF' : 'PDF Report'}</span>
              </button>
            )}
            {onOpenH2H && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenH2H(match.home, match.away);
                }}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-xs transition-all hover:scale-105"
              >
                <Swords size={13} />
                <span>{lang === 'th' ? 'เปรียบเทียบ H2H' : 'Compare H2H'}</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 scrollbar-hide">
          {/* Section 1: Prominent SMART TIP Showcase */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-transparent border border-amber-500/30 shadow-xs relative overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-black">
                <Sparkles size={14} className="animate-pulse" />
                <span>SMART TIP AI PREDICTION</span>
              </div>
              <div className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-black">
                {winProbability} {lang === 'th' ? 'โอกาสชนะ' : 'Win Probability'}
              </div>
            </div>

            <div className="mt-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {pickTeam}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {lang === 'th'
                  ? `โมเดลวิเคราะห์เชิงลึกจากสถิติค่าน้ำ ฟอร์มการเล่นการครองบอล และผลงานพบกันที่ผ่านมา ชี้ว่าโอกาสเกิดผลลัพธ์นี้สูงถึง ${winProbability}`
                  : `Advanced data model based on real-time odds, attack metrics and historical form rates this outcome at ${winProbability} probability.`}
              </p>
            </div>
          </div>

          {/* Section 2: Match Score & Live Status */}
          <div className="bg-slate-50 dark:bg-slate-800/80 rounded-xl p-4 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            {/* Home Team */}
            <div className="flex flex-col items-center flex-1 text-center">
              <TeamLogo name={match.home} fallbackUrl={match.homeLogo} className="w-12 h-12 mb-1.5" />
              <span className={`text-xs sm:text-sm font-black ${match.isHomeFavorite ? 'text-red-600 dark:text-red-400' : 'text-sky-500 dark:text-sky-300'}`}>
                {match.home}
              </span>
              {match.isHomeFavorite ? (
                <span className="text-[10px] font-black text-red-600 dark:text-red-400 mt-0.5">
                  {lang === 'th' ? '★ ทีมต่อ' : '★ Favorite'}
                </span>
              ) : (
                <span className="text-[10px] font-bold text-sky-500 dark:text-sky-300 mt-0.5">
                  {lang === 'th' ? 'ทีมรอง' : 'Underdog'}
                </span>
              )}
            </div>

            {/* Score Center */}
            <div className="px-4 text-center">
              {match.isLive || match.isFinished ? (
                <div className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-sky-400 tracking-wider">
                  {match.score || '0-0'}
                </div>
              ) : (
                <div className="text-xl sm:text-2xl font-black text-slate-400">
                  {match.time || 'VS'}
                </div>
              )}
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5 block">
                {match.isLive ? `นาทีที่ ${match.minute || '0'}'` : match.isFinished ? 'จบการแข่งขัน' : 'ตารางวันนี้'}
              </span>
            </div>

            {/* Away Team */}
            <div className="flex flex-col items-center flex-1 text-center">
              <TeamLogo name={match.away} fallbackUrl={match.awayLogo} className="w-12 h-12 mb-1.5" />
              <span className={`text-xs sm:text-sm font-black ${match.isAwayFavorite ? 'text-red-600 dark:text-red-400' : 'text-sky-500 dark:text-sky-300'}`}>
                {match.away}
              </span>
              {match.isAwayFavorite ? (
                <span className="text-[10px] font-black text-red-600 dark:text-red-400 mt-0.5">
                  {lang === 'th' ? '★ ทีมต่อ' : '★ Favorite'}
                </span>
              ) : (
                <span className="text-[10px] font-bold text-sky-500 dark:text-sky-300 mt-0.5">
                  {lang === 'th' ? 'ทีมรอง' : 'Underdog'}
                </span>
              )}
            </div>
          </div>

          {/* Section 3: Primary Possession Bar Chart */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between text-xs font-black">
              <span className="text-blue-600 dark:text-sky-400">
                {match.home}: {stats.homePossession}%
              </span>
              <span className="text-slate-400 uppercase tracking-widest text-[10px]">
                {lang === 'th' ? 'เปอร์เซ็นต์การครองบอล' : 'Ball Possession'}
              </span>
              <span className="text-amber-600 dark:text-amber-400">
                {match.away}: {stats.awayPossession}%
              </span>
            </div>

            <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex p-0.5 shadow-inner">
              <motion.div
                initial={{ width: '50%' }}
                animate={{ width: `${stats.homePossession}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="bg-gradient-to-r from-blue-600 to-blue-500 h-full rounded-l-full relative flex items-center justify-start pl-2"
              >
                <span className="text-[9px] font-black text-white">{stats.homePossession}%</span>
              </motion.div>
              <motion.div
                initial={{ width: '50%' }}
                animate={{ width: `${stats.awayPossession}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="bg-gradient-to-r from-amber-500 to-amber-600 h-full rounded-r-full relative flex items-center justify-end pr-2"
              >
                <span className="text-[9px] font-black text-white">{stats.awayPossession}%</span>
              </motion.div>
            </div>
          </div>

          {/* Section 4: Secondary Attack Stats Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            {/* Total Shots & Target */}
            <div className="bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                <Target size={13} className="text-blue-500" />
                <span>{lang === 'th' ? 'โอกาสยิง (ตรงกรอบ)' : 'Shots (Target)'}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-black">
                <span className="text-blue-600 dark:text-sky-400">{stats.homeShots} ({stats.homeTarget})</span>
                <span className="text-slate-400">/</span>
                <span className="text-amber-600 dark:text-amber-400">{stats.awayShots} ({stats.awayTarget})</span>
              </div>
              <div className="mt-2 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex">
                <div className="bg-blue-500 h-full" style={{ width: `${(stats.homeShots / (stats.homeShots + stats.awayShots || 1)) * 100}%` }} />
                <div className="bg-amber-500 h-full" style={{ width: `${(stats.awayShots / (stats.homeShots + stats.awayShots || 1)) * 100}%` }} />
              </div>
            </div>

            {/* Dangerous Attacks */}
            <div className="bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                <Activity size={13} className="text-emerald-500" />
                <span>{lang === 'th' ? 'บุกอันตราย' : 'Dangerous'}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-black">
                <span className="text-blue-600 dark:text-sky-400">{stats.homeAttacks}</span>
                <span className="text-slate-400">/</span>
                <span className="text-amber-600 dark:text-amber-400">{stats.awayAttacks}</span>
              </div>
              <div className="mt-2 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex">
                <div className="bg-blue-500 h-full" style={{ width: `${(stats.homeAttacks / (stats.homeAttacks + stats.awayAttacks || 1)) * 100}%` }} />
                <div className="bg-amber-500 h-full" style={{ width: `${(stats.awayAttacks / (stats.homeAttacks + stats.awayAttacks || 1)) * 100}%` }} />
              </div>
            </div>

            {/* Corners */}
            <div className="bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                <Flag size={13} className="text-purple-500" />
                <span>{lang === 'th' ? 'เตะมุม' : 'Corners'}</span>
              </div>
              <div className="flex items-center justify-between text-xs font-black">
                <span className="text-blue-600 dark:text-sky-400">{stats.homeCorners}</span>
                <span className="text-slate-400">/</span>
                <span className="text-amber-600 dark:text-amber-400">{stats.awayCorners}</span>
              </div>
              <div className="mt-2 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex">
                <div className="bg-blue-500 h-full" style={{ width: `${(stats.homeCorners / (stats.homeCorners + stats.awayCorners || 1)) * 100}%` }} />
                <div className="bg-amber-500 h-full" style={{ width: `${(stats.awayCorners / (stats.homeCorners + stats.awayCorners || 1)) * 100}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between">
          {onOpenH2H ? (
            <button
              onClick={() => {
                onClose();
                onOpenH2H(match.home, match.away);
              }}
              className="sm:hidden px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-black flex items-center gap-1"
            >
              <Swords size={12} />
              <span>{lang === 'th' ? 'ดูสถิติ H2H' : 'H2H'}</span>
            </button>
          ) : <div />}

          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold transition-colors ml-auto"
          >
            {lang === 'th' ? 'ปิดหน้าต่าง' : 'Close'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
