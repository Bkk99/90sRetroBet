import React, { useState, useEffect } from 'react';
import { X, Trophy, History } from 'lucide-react';
import { TeamLogo } from './TeamLogo';

export const H2HComparisonModal = ({ home, away, onClose }: { home: string, away: string, onClose: () => void }) => {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock fetching H2H history
    setTimeout(() => {
      setHistory([
        { date: '12/05/2025', score: '2-1', winner: home, type: 'League' },
        { date: '04/11/2024', score: '1-1', winner: 'Draw', type: 'League' },
        { date: '22/08/2024', score: '0-2', winner: away, type: 'Cup' },
        { date: '15/03/2024', score: '3-0', winner: home, type: 'League' },
        { date: '01/10/2023', score: '1-2', winner: away, type: 'League' },
      ]);
      setLoading(false);
    }, 800);
  }, [home, away]);

  const homeWins = history.filter(h => h.winner === home).length;
  const awayWins = history.filter(h => h.winner === away).length;
  const draws = history.filter(h => h.winner === 'Draw').length;

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white/95 backdrop-blur-xl shadow-2xl border-blue-500/20 rounded-2xl p-6 max-w-lg w-full space-y-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center border-b pb-4">
          <div className="flex items-center gap-2">
            <History className="text-blue-600" />
            <h3 className="text-xl font-black text-slate-800">Head-to-Head</h3>
          </div>
          <button onClick={onClose} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition-colors"><X size={20} /></button>
        </div>
        
        <div className="flex items-center justify-between px-4">
          <div className="text-center w-1/3 flex flex-col items-center">
            <TeamLogo name={home} className="w-10 h-10 mb-1.5" />
            <div className="text-sm font-bold text-slate-600 mb-1">{home}</div>
            <div className="text-3xl font-black text-blue-600">{homeWins}</div>
            <div className="text-xs text-slate-400">Wins</div>
          </div>
          <div className="text-center w-1/3">
            <div className="text-xs font-bold text-slate-400 mb-1">Draws</div>
            <div className="text-2xl font-bold text-slate-500">{draws}</div>
          </div>
          <div className="text-center w-1/3 flex flex-col items-center">
            <TeamLogo name={away} className="w-10 h-10 mb-1.5" />
            <div className="text-sm font-bold text-slate-600 mb-1">{away}</div>
            <div className="text-3xl font-black text-rose-500">{awayWins}</div>
            <div className="text-xs text-slate-400">Wins</div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200">
          <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
            <Trophy size={16} className="text-yellow-500" />
            Last 5 Meetings
          </h4>
          
          {loading ? (
            <div className="animate-pulse space-y-2">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-10 bg-slate-100 rounded-lg"></div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {history.map((match, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 hover:bg-white hover:shadow-sm transition-all">
                  <div className="text-xs text-slate-400 w-20">{match.date}</div>
                  <div className="flex-1 flex items-center justify-center gap-2 min-w-0">
                    <TeamLogo name={home} className="w-4 h-4 shrink-0" />
                    <span className={`text-sm font-bold truncate ${match.winner === home ? 'text-blue-600' : 'text-slate-600'}`}>{home}</span>
                    <span className="px-2 py-1 bg-slate-200 text-slate-800 rounded font-bold text-xs shrink-0">{match.score}</span>
                    <span className={`text-sm font-bold truncate ${match.winner === away ? 'text-rose-500' : 'text-slate-600'}`}>{away}</span>
                    <TeamLogo name={away} className="w-4 h-4 shrink-0" />
                  </div>
                  <div className="text-xs text-slate-400 w-12 text-right">{match.type}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
