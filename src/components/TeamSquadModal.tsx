import React, { useEffect, useState } from 'react';
import { X, Users, ArrowRightLeft, Trophy, Search, UserCheck } from 'lucide-react';
import { TeamLogo } from './TeamLogo';

interface TeamSquadModalProps {
  teamName: string | null;
  onClose: () => void;
  onSearchMatches: (teamName: string) => void;
}

export const TeamSquadModal: React.FC<TeamSquadModalProps> = ({
  teamName,
  onClose,
  onSearchMatches,
}) => {
  const [activeTab, setActiveTab] = useState<'squad' | 'transfers'>('squad');
  const [loading, setLoading] = useState(false);
  const [teamData, setTeamData] = useState<any>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<any | null>(null);

  useEffect(() => {
    if (!teamName) return;
    let active = true;
    setLoading(true);
    setSelectedPlayer(null);
    fetch(`/api/365/team?name=${encodeURIComponent(teamName)}`)
      .then((r) => r.json())
      .then((data) => {
        if (active) {
          setTeamData(data);
        }
      })
      .catch(() => {
        if (active) setTeamData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [teamName]);

  if (!teamName) return null;

  const squad: any[] = Array.isArray(teamData?.squad) ? teamData.squad : [];
  const transfers: any[] = Array.isArray(teamData?.transfers) ? teamData.transfers : [];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white flex items-center justify-between gap-4 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <TeamLogo name={teamName} className="w-11 h-11 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-sky-300">
                สโมสร · เขตเวลา Asia/Bangkok
              </div>
              <h3 className="text-lg font-black truncate">{teamName}</h3>
              {teamData?.team && (
                <p className="text-xs text-slate-300 truncate">
                  {teamData.team.stadium} · โค้ช: {teamData.team.coach}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onSearchMatches(teamName);
                onClose();
              }}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Search size={13} />
              <span>ดูคู่แข่งของทีมนี้</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="px-5 py-2.5 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('squad')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'squad'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Users size={13} />
            <span>รายชื่อนักเตะชุดปัจจุบัน ({squad.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('transfers')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              activeTab === 'transfers'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <ArrowRightLeft size={13} />
            <span>ตลาดซื้อขาย / ย้ายทีม ({transfers.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-500">
              กำลังโหลดข้อมูลสโมสร รายชื่อนักเตะ และการย้ายทีม...
            </div>
          ) : (
            <>
              {/* Selected Player Quick Card (Get_player_details) */}
              {selectedPlayer && (
                <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-blue-600 text-white font-mono font-black text-base flex items-center justify-center shrink-0">
                      #{selectedPlayer.number || '-'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <UserCheck size={14} className="text-blue-600 dark:text-sky-400" />
                        <span className="font-black text-sm text-slate-900 dark:text-white">
                          {selectedPlayer.name}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        ตำแหน่ง: {selectedPlayer.position} · อายุ {selectedPlayer.age} ปี · สัญชาติ {selectedPlayer.nationality}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-3 text-center shrink-0">
                    <div>
                      <div className="text-[10px] text-slate-500">ประตู</div>
                      <div className="font-mono tabular-nums text-sm font-black text-emerald-600 dark:text-emerald-400">
                        {selectedPlayer.goals ?? 0}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">แอสซิสต์</div>
                      <div className="font-mono tabular-nums text-sm font-black text-blue-600 dark:text-sky-400">
                        {selectedPlayer.assists ?? 0}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">เรตติ้ง</div>
                      <div className="font-mono tabular-nums text-sm font-black text-amber-600 dark:text-amber-400">
                        {selectedPlayer.rating ?? '-'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">มูลค่า</div>
                      <div className="font-mono tabular-nums text-xs font-bold text-slate-800 dark:text-slate-200">
                        {selectedPlayer.marketValue || '-'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'squad' ? (
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold">
                        <th className="py-2.5 px-3 w-12 text-center">#</th>
                        <th className="py-2.5 px-3">ชื่อนักเตะ (คลิกดูสถิติ)</th>
                        <th className="py-2.5 px-3 text-center">ตำแหน่ง</th>
                        <th className="py-2.5 px-3 text-center">สัญชาติ</th>
                        <th className="py-2.5 px-3 text-center">ประตู</th>
                        <th className="py-2.5 px-3 text-center">แอสซิสต์</th>
                        <th className="py-2.5 px-3 text-center">เรตติ้ง</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {squad.map((p: any) => (
                        <tr
                          key={p.id || p.name}
                          onClick={() => setSelectedPlayer(p)}
                          className={`cursor-pointer transition-colors hover:bg-blue-50/50 dark:hover:bg-slate-800/60 ${
                            selectedPlayer?.name === p.name ? 'bg-blue-50/80 dark:bg-blue-950/30' : ''
                          }`}
                        >
                          <td className="py-2.5 px-3 text-center font-mono tabular-nums font-bold text-slate-500">
                            {p.number || '-'}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                            {p.name}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono text-[11px] font-bold text-blue-600 dark:text-sky-400">
                            {p.position}
                          </td>
                          <td className="py-2.5 px-3 text-center text-slate-600 dark:text-slate-300">
                            {p.nationality}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                            {p.goals ?? 0}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono tabular-nums font-bold text-slate-700 dark:text-slate-300">
                            {p.assists ?? 0}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono tabular-nums font-black text-amber-600 dark:text-amber-400">
                            {p.rating ?? '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {transfers.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500">
                      ไม่พบประวัติการย้ายทีมล่าสุด
                    </div>
                  ) : (
                    transfers.map((tr: any, idx: number) => (
                      <div
                        key={`${tr.player}-${idx}`}
                        className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-950/30"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`px-2.5 py-1 rounded-md text-[11px] font-black uppercase shrink-0 ${
                              tr.type === 'in'
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {tr.type === 'in' ? 'ย้ายเข้า' : 'ย้ายออก'}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                              {tr.player}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {tr.from} → {tr.to}
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono tabular-nums text-xs font-black text-blue-600 dark:text-sky-400">
                            {tr.fee}
                          </div>
                          <div className="font-mono text-[11px] text-slate-400">{tr.date}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
