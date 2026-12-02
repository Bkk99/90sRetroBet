import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, Trophy, Flame, Zap, Clock, ArrowRight, Shield, Bell } from 'lucide-react';
import { getFootballLogoUrl, matchesTeamKeyword } from '../services/footballLogos';
import { MiniTeamLogo } from './HeaderMatchBar';

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  leagues: any[];
  onSelectMatch: (match: any) => void;
  onBetClick?: (match: any, type: 'home' | 'away' | 'over' | 'under', odds: number, selection: string, market: string) => void;
  lang?: 'th' | 'en';
}

export function QuickSearchModal({
  isOpen,
  onClose,
  leagues,
  onSelectMatch,
  onBetClick,
  lang = 'th'
}: QuickSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const isThai = lang === 'th';

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Flatten all matches with league context
  const allMatches = React.useMemo(() => {
    const list: any[] = [];
    leagues.forEach(league => {
      (league.matches || []).forEach((m: any) => {
        list.push({
          ...m,
          leagueId: league.id,
          leagueName: league.name || league.leagueName,
          leagueCountry: league.country,
        });
      });
    });
    return list;
  }, [leagues]);

  const filteredMatches = React.useMemo(() => {
    if (!query.trim()) {
      // Show live matches first, then upcoming
      return allMatches.slice(0, 8);
    }
    const q = query.toLowerCase().trim();
    return allMatches.filter(m => 
      matchesTeamKeyword(m.home || '', q) ||
      matchesTeamKeyword(m.away || '', q) ||
      (m.leagueName && m.leagueName.toLowerCase().includes(q)) ||
      (m.hdp && m.hdp.toLowerCase().includes(q))
    ).slice(0, 15);
  }, [allMatches, query]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[130] flex items-start justify-center pt-16 px-4 pb-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        />

        {/* Modal container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.15 }}
          className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-10 text-slate-900 dark:text-slate-100 flex flex-col max-h-[80vh]"
        >
          {/* Search Input Bar */}
          <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3 bg-slate-50 dark:bg-slate-950/60">
            <Search className="text-blue-600 dark:text-sky-400 shrink-0" size={20} />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isThai ? 'ค้นหาทีมฟุตบอล (ไทย/อังกฤษ), ลีก, หรือราคาต่อรอง... (กด Esc เพื่อปิด)' : 'Search teams (TH/EN), leagues, or odds... (Esc to close)'}
              className="w-full bg-transparent text-sm md:text-base font-bold placeholder:text-slate-400 outline-none text-slate-900 dark:text-white"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-full"
              >
                <X size={16} />
              </button>
            )}
            <div className="hidden sm:flex items-center gap-1 shrink-0 text-[10px] font-mono bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded border border-slate-300 dark:border-slate-700">
              ESC
            </div>
          </div>

          {/* Quick Suggestions & Popular searches */}
          {!query && (
            <div className="px-4 py-2 bg-blue-50/50 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto scrollbar-hide text-xs">
              <span className="text-[11px] font-bold text-slate-400 shrink-0">{isThai ? 'คำค้นยอดนิยม:' : 'Quick tags:'}</span>
              {['ไทยลีก', 'บุรีรัมย์', 'กรุงเทพ', 'ประจวบ', 'ราชบุรี', 'Arsenal', 'Liverpool', 'Real Madrid', 'Barcelona'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => setQuery(tag)}
                  className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-700 dark:text-slate-300 font-semibold text-[11px] border border-slate-200 dark:border-slate-700 transition-colors shrink-0"
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          {/* Results List */}
          <div className="p-3 overflow-y-auto space-y-2 flex-1 scrollbar-hide">
            <div className="flex items-center justify-between px-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <span>{query ? `${isThai ? 'ผลการค้นหา' : 'Search Results'} (${filteredMatches.length})` : (isThai ? 'แมตช์แนะนำ & กำลังแข่งขัน' : 'Recommended & Live Matches')}</span>
              <span className="text-[10px] text-blue-600 dark:text-sky-400 font-bold">
                {allMatches.length} {isThai ? 'แมตช์ทั้งหมด' : 'total matches'}
              </span>
            </div>

            {filteredMatches.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Search size={40} className="mx-auto mb-2 opacity-40" />
                <p className="font-bold text-sm">{isThai ? 'ไม่พบข้อมูลที่ตรงกับการค้นหา' : 'No matches found'}</p>
                <p className="text-xs text-slate-500 mt-1">{isThai ? 'ลองพิมพ์ชื่อทีมเป็นภาษาไทย หรือ ภาษาอังกฤษ' : 'Try searching with English or Thai team name'}</p>
              </div>
            ) : (
              filteredMatches.map((m) => {
                return (
                  <div
                    key={m.id}
                    className="p-3 bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-xl transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
                  >
                    {/* Left: League & Match Info */}
                    <div 
                      className="flex-1 cursor-pointer min-w-0"
                      onClick={() => {
                        onSelectMatch(m);
                        onClose();
                      }}
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[10px] font-black text-blue-600 dark:text-sky-400 uppercase tracking-wider truncate">
                          {m.leagueName}
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                          m.isLive 
                            ? 'bg-red-600 text-white animate-pulse font-black' 
                            : 'text-slate-500 dark:text-slate-400 bg-slate-200 dark:bg-slate-700'
                        }`}>
                          {m.isLive ? `LIVE ${m.minute || '0'}' (${m.score || '0-0'})` : m.time || 'Upcoming'}
                        </span>
                        {m.hdp && (
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.2 rounded">
                            HDP {m.hdp}
                          </span>
                        )}
                      </div>

                      {/* Teams */}
                      <div className="flex items-center gap-4 text-xs sm:text-sm font-bold">
                        <div className="flex items-center gap-1.5 flex-1 truncate">
                          <MiniTeamLogo name={m.home} logo={m.homeLogo} />
                          <span className={`truncate ${m.isHomeFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'}`}>{m.home}</span>
                        </div>

                        <span className="text-xs font-black text-slate-400 px-1 shrink-0">
                          {m.isLive || m.isFinished ? m.score : 'VS'}
                        </span>

                        <div className="flex items-center gap-1.5 flex-1 truncate justify-end">
                          <span className={`truncate ${m.isAwayFavorite ? 'text-red-600 dark:text-red-400 font-black' : 'text-sky-500 dark:text-sky-300 font-bold'}`}>{m.away}</span>
                          <MiniTeamLogo name={m.away} logo={m.awayLogo} />
                        </div>
                      </div>
                    </div>

                    {/* Right: Quick Odds Buttons */}
                    {onBetClick && m.homeOdds && m.awayOdds && (
                      <div className="flex items-center gap-1.5 shrink-0 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 dark:border-slate-700/60">
                        <button
                          onClick={() => {
                            onBetClick(m, 'home', m.homeOdds, m.home, `HDP ${m.hdp || '0'}`);
                            onClose();
                          }}
                          className="px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-[10px] font-black text-slate-800 dark:text-slate-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors flex items-center gap-1 shadow-sm"
                        >
                          <span className="text-slate-400">1</span>
                          <span>@{m.homeOdds.toFixed(2)}</span>
                        </button>
                        <button
                          onClick={() => {
                            onBetClick(m, 'away', m.awayOdds, m.away, `HDP ${m.hdp || '0'}`);
                            onClose();
                          }}
                          className="px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-[10px] font-black text-slate-800 dark:text-slate-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors flex items-center gap-1 shadow-sm"
                        >
                          <span className="text-slate-400">2</span>
                          <span>@{m.awayOdds.toFixed(2)}</span>
                        </button>
                        <button
                          onClick={() => {
                            onSelectMatch(m);
                            onClose();
                          }}
                          className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold transition-all shadow-sm"
                          title="View Details"
                        >
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Shortcuts hint */}
          <div className="p-2.5 bg-slate-100 dark:bg-slate-950/80 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between px-4">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300">Ctrl + /</kbd>
                <span>{isThai ? 'ค้นหาด่วน' : 'Quick Search'}</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300">Ctrl + B</kbd>
                <span>{isThai ? 'เปิด/ปิด บิล' : 'Toggle Betslip'}</span>
              </span>
            </div>
            <button
              onClick={onClose}
              className="font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              {isThai ? 'ปิด' : 'Close'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
