import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, BellOff, X, Check, ShieldAlert, Sparkles, Activity, Trophy } from 'lucide-react';

export interface MatchAlertPreferences {
  goals: boolean;
  redCards: boolean;
  finalResult: boolean;
  oddsFluctuation: boolean;
}

export const DEFAULT_ALERT_PREFS: MatchAlertPreferences = {
  goals: true,
  redCards: true,
  finalResult: true,
  oddsFluctuation: false,
};

interface MatchSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  match: {
    id: string;
    home: string;
    away: string;
    leagueName?: string;
    score?: string;
    isLive?: boolean;
    time?: string;
  } | null;
  isSubscribed: boolean;
  currentConfig?: MatchAlertPreferences;
  onSaveConfig: (matchId: string, config: MatchAlertPreferences, isSubscribed: boolean) => void;
  lang?: 'th' | 'en';
}

export function MatchSubscriptionModal({
  isOpen,
  onClose,
  match,
  isSubscribed,
  currentConfig = DEFAULT_ALERT_PREFS,
  onSaveConfig,
  lang = 'th'
}: MatchSubscriptionModalProps) {
  const [config, setConfig] = useState<MatchAlertPreferences>(currentConfig);
  const [subscribed, setSubscribed] = useState<boolean>(isSubscribed);

  useEffect(() => {
    if (isOpen) {
      setConfig(currentConfig || DEFAULT_ALERT_PREFS);
      setSubscribed(isSubscribed);
    }
  }, [isOpen, currentConfig, isSubscribed]);

  if (!isOpen || !match) return null;

  const handleToggleEvent = (key: keyof MatchAlertPreferences) => {
    setConfig(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
    // If selecting any option, make sure subscribed is true
    setSubscribed(true);
  };

  const handleSelectAll = () => {
    setConfig({
      goals: true,
      redCards: true,
      finalResult: true,
      oddsFluctuation: true,
    });
    setSubscribed(true);
  };

  const handleSave = () => {
    // If none selected, unsubscribe
    const hasAny = Object.values(config).some(Boolean);
    const finalSubscribed = hasAny ? subscribed : false;
    onSaveConfig(match.id, config, finalSubscribed);
    onClose();
  };

  const handleUnsubscribe = () => {
    onSaveConfig(match.id, config, false);
    onClose();
  };

  const isThai = lang === 'th';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-10 text-slate-900 dark:text-slate-100"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 p-4 text-white flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-white/15 backdrop-blur-md rounded-xl">
                <Bell size={20} className="text-white animate-bounce" />
              </div>
              <div>
                <h3 className="font-black text-sm tracking-wide">
                  {isThai ? 'ตั้งค่าการแจ้งเตือนสด (Live Alerts)' : 'Match Notification Settings'}
                </h3>
                <p className="text-[11px] text-blue-100/90 font-medium">
                  {match.leagueName || 'Football Match'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Match Snapshot Card */}
          <div className="p-4 space-y-4">
            <div className="bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
              <div className="flex-1 text-center font-bold text-xs truncate text-slate-900 dark:text-white">
                {match.home}
              </div>
              <div className="px-3 text-center shrink-0">
                {match.isLive ? (
                  <span className="inline-block bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full animate-pulse">
                    LIVE {match.score || '0-0'}
                  </span>
                ) : (
                  <span className="text-xs font-black text-blue-600 dark:text-sky-400">
                    VS
                  </span>
                )}
              </div>
              <div className="flex-1 text-center font-bold text-xs truncate text-slate-900 dark:text-white">
                {match.away}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center justify-between text-xs px-1">
              <span className="font-black text-slate-700 dark:text-slate-300">
                {isThai ? 'เลือกเหตุการณ์ที่ต้องการรับการแจ้งเตือน:' : 'Choose specific events to track:'}
              </span>
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-[11px] font-bold text-blue-600 dark:text-sky-400 hover:underline flex items-center gap-1"
              >
                <Sparkles size={12} />
                {isThai ? 'เลือกทั้งหมด' : 'Select All'}
              </button>
            </div>

            {/* Event Checkboxes */}
            <div className="space-y-2">
              {/* Only Goals */}
              <label
                onClick={() => handleToggleEvent('goals')}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer select-none ${
                  config.goals
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-500/50 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/60 opacity-75'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">⚽</span>
                  <div>
                    <div className="text-xs font-black text-slate-900 dark:text-slate-100">
                      {isThai ? 'เฉพาะลูกยิงเข้าประตู (Only Goals)' : 'Only Goals'}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {isThai ? 'แจ้งเตือนทันทีเมื่อมีประตูเกิดขึ้นในแมตช์นี้' : 'Instant alert when either team scores'}
                    </div>
                  </div>
                </div>
                <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                  config.goals 
                    ? 'bg-emerald-600 border-emerald-600 text-white' 
                    : 'border-slate-400 dark:border-slate-600'
                }`}>
                  {config.goals && <Check size={14} strokeWidth={3} />}
                </div>
              </label>

              {/* Red Cards */}
              <label
                onClick={() => handleToggleEvent('redCards')}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer select-none ${
                  config.redCards
                    ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-500/50 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/60 opacity-75'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">🟥</span>
                  <div>
                    <div className="text-xs font-black text-slate-900 dark:text-slate-100">
                      {isThai ? 'ใบแดง (Red Cards)' : 'Red Cards'}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {isThai ? 'แจ้งเตือนเมื่อมีผู้เล่นโดนไล่ออกจากสนาม' : 'Alert on red card dismissals'}
                    </div>
                  </div>
                </div>
                <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                  config.redCards 
                    ? 'bg-rose-600 border-rose-600 text-white' 
                    : 'border-slate-400 dark:border-slate-600'
                }`}>
                  {config.redCards && <Check size={14} strokeWidth={3} />}
                </div>
              </label>

              {/* Final Result / HT */}
              <label
                onClick={() => handleToggleEvent('finalResult')}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer select-none ${
                  config.finalResult
                    ? 'bg-blue-50/80 dark:bg-blue-950/30 border-blue-500/50 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/60 opacity-75'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">⏱️</span>
                  <div>
                    <div className="text-xs font-black text-slate-900 dark:text-slate-100">
                      {isThai ? 'ผลจบการแข่งขัน / ครึ่งแรก (Final & HT Result)' : 'Final & Half-time Result'}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {isThai ? 'แจ้งสรุปสกอร์เมื่อพักครึ่งและจบ 90 นาที' : 'Alert on half-time & full-time whistle'}
                    </div>
                  </div>
                </div>
                <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                  config.finalResult 
                    ? 'bg-blue-600 border-blue-600 text-white' 
                    : 'border-slate-400 dark:border-slate-600'
                }`}>
                  {config.finalResult && <Check size={14} strokeWidth={3} />}
                </div>
              </label>

              {/* Odds Fluctuation */}
              <label
                onClick={() => handleToggleEvent('oddsFluctuation')}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer select-none ${
                  config.oddsFluctuation
                    ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-500/50 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/60 opacity-75'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">⚡</span>
                  <div>
                    <div className="text-xs font-black text-slate-900 dark:text-slate-100">
                      {isThai ? 'การเปลี่ยนแปลงราคาต่อรอง (Odds Fluctuations)' : 'Odds Movement'}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {isThai ? 'แจ้งเตือนเมื่อค่าน้ำหรือราคาต่อรองขยับ' : 'Alert when odds change significantly'}
                    </div>
                  </div>
                </div>
                <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                  config.oddsFluctuation 
                    ? 'bg-amber-600 border-amber-600 text-white' 
                    : 'border-slate-400 dark:border-slate-600'
                }`}>
                  {config.oddsFluctuation && <Check size={14} strokeWidth={3} />}
                </div>
              </label>
            </div>

            {/* Bottom Actions */}
            <div className="pt-2 flex items-center gap-2">
              {isSubscribed && (
                <button
                  type="button"
                  onClick={handleUnsubscribe}
                  className="flex-1 py-2.5 px-3 rounded-xl border border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-black transition-all flex items-center justify-center gap-1.5"
                >
                  <BellOff size={14} />
                  {isThai ? 'ยกเลิกการติดตาม' : 'Unsubscribe'}
                </button>
              )}
              <button
                type="button"
                onClick={handleSave}
                className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-1.5"
              >
                <Check size={14} strokeWidth={3} />
                {isThai ? 'บันทึกการตั้งค่า' : 'Save Preferences'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
