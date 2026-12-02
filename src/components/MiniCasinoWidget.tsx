import React, { useState, useEffect } from 'react';
import { RefreshCw, Maximize2, Minimize2, Globe, ExternalLink, Gamepad2, Lock, CheckCircle2 } from 'lucide-react';

export interface MiniGameConfig {
  id: string;
  title: string;
  thTitle: string;
  enable: boolean;
  defaultLink: string;
  badge: string;
  miniSize: { width: number; height: number };
  microSize: { width: number; height: number };
}

export const MINI_GAMES_CATALOG: MiniGameConfig[] = [
  {
    id: 'baccarat-mini',
    title: 'Baccarat Mini',
    thTitle: 'บาคาร่า มินิ',
    enable: true,
    defaultLink: 'https://cdn-1.kingdomhall729.com/prod/baccarat-mini/2023-12-13-04-46-15/index.html',
    badge: 'LIVE CDN',
    miniSize: { width: 432, height: 380 },
    microSize: { width: 368, height: 112 },
  },
  {
    id: 'thai-hi-lo-mini',
    title: 'Thai Hi-Lo Mini',
    thTitle: 'ไฮโลไทย มินิ',
    enable: true,
    defaultLink: 'https://cdn-1.kingdomhall729.com/qat/thai-hi-lo-mini/2023-12-11-11-24-30/index.html',
    badge: 'THAI HIT',
    miniSize: { width: 432, height: 380 },
    microSize: { width: 368, height: 112 },
  },
  {
    id: 'penalty-shoot-mini',
    title: 'Penalty Shoot Mini',
    thTitle: 'ยิงจุดโทษ มินิ',
    enable: true,
    defaultLink: 'https://cdn-1.kingdomhall729.com/prod/penalty-shoot-mini/2023-12-13-04-47-30/index.html',
    badge: 'FOOTBALL',
    miniSize: { width: 432, height: 380 },
    microSize: { width: 368, height: 112 },
  },
  {
    id: 'thai-fish-prawn-crab-mini',
    title: 'Thai Fish Prawn Crab',
    thTitle: 'น้ำเต้าปูปลา มินิ',
    enable: true,
    defaultLink: 'https://cdn-1.kingdomhall729.com/prod/thai-fish-prawn-crab-mini/2023-12-13-04-46-47/index.html',
    badge: 'POPULAR',
    miniSize: { width: 432, height: 380 },
    microSize: { width: 368, height: 112 },
  },
  {
    id: 'dragon-tiger-mini',
    title: 'Dragon Tiger Mini',
    thTitle: 'เสือมังกร มินิ',
    enable: true,
    defaultLink: 'https://cdn-1.kingdomhall729.com/qat/dragon-tiger-mini/2024-02-20-10-08-01/index.html',
    badge: 'FAST DEAL',
    miniSize: { width: 432, height: 388 },
    microSize: { width: 372, height: 116 },
  },
  // Disabled / Maintenance games from config.js
  {
    id: 'seven-up-down-mini',
    title: 'Seven Up Down',
    thTitle: 'เซเว่น อัพ ดาวน์',
    enable: false,
    defaultLink: '',
    badge: 'MAINTENANCE',
    miniSize: { width: 432, height: 380 },
    microSize: { width: 368, height: 112 },
  },
  {
    id: 'color-game-mini',
    title: 'Color Game',
    thTitle: 'เกมทายสี',
    enable: false,
    defaultLink: '',
    badge: 'MAINTENANCE',
    miniSize: { width: 432, height: 380 },
    microSize: { width: 368, height: 112 },
  },
  {
    id: 'tai-xiu-mini',
    title: 'Tai Xiu',
    thTitle: 'ไท่ซิว (สูง-ต่ำ)',
    enable: false,
    defaultLink: '',
    badge: 'MAINTENANCE',
    miniSize: { width: 432, height: 380 },
    microSize: { width: 368, height: 112 },
  },
  {
    id: 'cash-rocket-mini',
    title: 'Cash Rocket',
    thTitle: 'แคช ร็อคเก็ต',
    enable: false,
    defaultLink: '',
    badge: 'MAINTENANCE',
    miniSize: { width: 432, height: 380 },
    microSize: { width: 368, height: 112 },
  },
  {
    id: 'xoc-dia-mini',
    title: 'Xoc Dia',
    thTitle: 'ซ็อกเดีย',
    enable: false,
    defaultLink: '',
    badge: 'MAINTENANCE',
    miniSize: { width: 432, height: 380 },
    microSize: { width: 368, height: 112 },
  },
];

interface MiniCasinoWidgetProps {
  lang?: 'th' | 'en';
}

export const MiniCasinoWidget: React.FC<MiniCasinoWidgetProps> = ({ lang = 'th' }) => {
  const [selectedId, setSelectedId] = useState<string>('baccarat-mini');
  const [uiMode, setUiMode] = useState<'mini' | 'micro'>('mini');
  const [gameLang, setGameLang] = useState<'th' | 'en' | 'vn'>(lang === 'en' ? 'en' : 'th');
  const [statusMap, setStatusMap] = useState<Record<string, boolean>>({});
  const [statusSource, setStatusSource] = useState<string>('checking');
  const [checkingStatus, setCheckingStatus] = useState<boolean>(false);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  const checkMiniGamesStatus = async () => {
    setCheckingStatus(true);
    try {
      const res = await fetch('/api/mini-games/status');
      if (res.ok) {
        const json = await res.json();
        setStatusSource(json.source || 'verified');
        const nextMap: Record<string, boolean> = {};
        if (json.games) {
          Object.entries(json.games).forEach(([k, v]: [string, any]) => {
            nextMap[k] = Boolean(v?.enable);
          });
        } else if (json.data && typeof json.data === 'object') {
          Object.entries(json.data).forEach(([k, v]: [string, any]) => {
            if (typeof v === 'boolean') nextMap[k] = v;
            else if (v && typeof v === 'object' && 'enable' in v) nextMap[k] = Boolean((v as any).enable);
          });
        }
        if (Object.keys(nextMap).length > 0) {
          setStatusMap(nextMap);
        }
      }
    } catch {
      setStatusSource('offline_config');
    } finally {
      setCheckingStatus(false);
    }
  };

  useEffect(() => {
    checkMiniGamesStatus();
  }, []);

  const games = MINI_GAMES_CATALOG.map((g) => ({
    ...g,
    isEnabled: statusMap[g.id] !== undefined ? statusMap[g.id] : g.enable,
  }));

  const activeGame = games.find((g) => g.id === selectedId) || games[0];
  const dims = uiMode === 'mini' ? activeGame.miniSize : activeGame.microSize;
  const iframeSrc = activeGame.defaultLink
    ? `${activeGame.defaultLink}?lang=${gameLang}&mode=${uiMode}&v=${reloadNonce}`
    : '';

  return (
    <div className="bg-slate-950 text-white rounded-2xl border border-indigo-500/30 shadow-xl overflow-hidden">
      {/* Header Toolbar */}
      <div className="px-4 py-3 bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-slate-950 shadow-sm shrink-0">
            <Gamepad2 size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-black tracking-wide text-white">
                {lang === 'th' ? 'มินิคาสิโนเล่นเร็ว (Mini Casino)' : 'Quick Mini Casino'}
              </h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <CheckCircle2 size={10} />
                {statusSource === 'kingmidas_live' || statusSource === 'verified'
                  ? (lang === 'th' ? 'พร้อมเล่น' : 'READY')
                  : (lang === 'th' ? 'ออนไลน์' : 'ONLINE')}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {lang === 'th'
                ? 'บาคาร่า ไฮโลไทย ยิงจุดโทษ น้ำเต้าปูปลา เสือมังกร — เข้าเล่นได้ทันทีในหน้าเดียว'
                : 'Instant Baccarat, Thai Hi-Lo, Penalty Shoot, Fish Prawn Crab & Dragon Tiger'}
            </p>
          </div>
        </div>

        {/* Player Controls: Language, Display Size, Refresh */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-black/40 p-0.5 rounded-lg border border-white/10">
            <Globe size={12} className="text-slate-400 mx-1.5" />
            {(['th', 'en', 'vn'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setGameLang(l)}
                className={`px-2 py-1 rounded text-[10px] font-mono font-black uppercase transition-colors ${
                  gameLang === l ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <div className="flex items-center bg-black/40 p-0.5 rounded-lg border border-white/10">
            <button
              type="button"
              onClick={() => setUiMode('mini')}
              className={`px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1 transition-colors whitespace-nowrap ${
                uiMode === 'mini' ? 'bg-amber-400 text-slate-950 font-black' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Maximize2 size={10} />
              <span>{lang === 'th' ? 'จอมาตรฐาน' : 'Standard'}</span>
            </button>
            <button
              type="button"
              onClick={() => setUiMode('micro')}
              className={`px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1 transition-colors whitespace-nowrap ${
                uiMode === 'micro' ? 'bg-amber-400 text-slate-950 font-black' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Minimize2 size={10} />
              <span>{lang === 'th' ? 'จอจิ๋ว' : 'Compact'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              checkMiniGamesStatus();
              setReloadNonce((n) => n + 1);
            }}
            className="h-7 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RefreshCw size={12} className={checkingStatus ? 'animate-spin text-amber-300' : ''} />
            <span>{lang === 'th' ? 'รีเฟรชเกม' : 'Reload'}</span>
          </button>
        </div>
      </div>

      {/* Main Content: Game Menu + Embedded Game Screen */}
      <div className="p-4 grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-5 space-y-3">
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-emerald-400 mb-2">
              {lang === 'th' ? 'เลือกเกมที่เปิดให้เล่น' : 'PLAYABLE GAMES'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-1.5">
              {games
                .filter((g) => g.isEnabled)
                .map((g) => {
                  const active = g.id === activeGame.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setSelectedId(g.id)}
                      className={`px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                        active
                          ? 'bg-indigo-600/30 border-amber-400 text-white shadow-sm'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-indigo-500/50 hover:bg-slate-800/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-black truncate">{lang === 'th' ? g.thTitle : g.title}</div>
                        <div className="text-[10px] text-slate-400 truncate">{g.title}</div>
                      </div>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                        {lang === 'th' ? 'เข้าเล่น' : 'PLAY'}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
              {lang === 'th' ? 'เกมที่ปิดปรับปรุงชั่วคราว' : 'COMING SOON / MAINTENANCE'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {games
                .filter((g) => !g.isEnabled)
                .map((g) => (
                  <div
                    key={g.id}
                    className="px-2.5 py-1 rounded-lg bg-slate-900/70 border border-slate-800 text-slate-500 text-[10px] font-bold flex items-center gap-1"
                  >
                    <Lock size={10} />
                    <span>{lang === 'th' ? g.thTitle : g.title}</span>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Game Screen */}
        <div className="xl:col-span-7 flex flex-col items-center justify-center bg-slate-900/60 border border-slate-800 rounded-xl p-4 min-h-[430px]">
          <div className="w-full flex items-center justify-between text-[11px] text-slate-400 mb-3">
            <span className="font-bold text-white truncate">
              {lang === 'th' ? activeGame.thTitle : activeGame.title}
            </span>
            {iframeSrc && (
              <a
                href={iframeSrc}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-400 hover:text-sky-300 font-bold inline-flex items-center gap-1 shrink-0"
              >
                <span>{lang === 'th' ? 'เปิดเต็มจอ' : 'Fullscreen'}</span>
                <ExternalLink size={11} />
              </a>
            )}
          </div>

          {iframeSrc ? (
            <div
              className="rounded-xl overflow-hidden border-2 border-amber-400/50 shadow-2xl bg-black transition-all duration-200 max-w-full"
              style={{
                width: `${dims.width}px`,
                height: `${dims.height}px`,
              }}
            >
              <iframe
                key={`${activeGame.id}-${uiMode}-${gameLang}-${reloadNonce}`}
                src={iframeSrc}
                title={activeGame.title}
                width={dims.width}
                height={dims.height}
                className="w-full h-full border-0"
                allow="autoplay; fullscreen"
              />
            </div>
          ) : (
            <div className="text-xs text-slate-500">เกมนี้ปิดให้บริการชั่วคราว</div>
          )}
        </div>
      </div>
    </div>
  );
};
