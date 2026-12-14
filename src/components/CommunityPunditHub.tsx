import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MessageSquare,
  Send,
  ThumbsUp,
  Sparkles,
  RefreshCw,
  Users,
  Radio,
  Star,
  Share2,
  Zap,
  Trophy,
  AlertCircle,
  BarChart2,
  Ticket,
  ChevronRight,
} from 'lucide-react';
import { TeamLogo } from './TeamLogo';

export interface CommunityMessage {
  id: number;
  room_id: string;
  sender_id: number | null;
  sender_name: string;
  sender_role: string;
  message: string;
  match_id: string | null;
  match_label: string | null;
  pick_tag: string | null;
  likes: number;
  created_at: string;
}

export interface DailyTipPick {
  matchId: string;
  pickType: 'home' | 'away' | 'over' | 'under' | 'corner_over' | 'corner_under';
  confidence: number;
  verdict90s: string;
  selectionLabel: string;
  marketLabel: string;
  odds: number;
  match: any;
}

export interface DailyTipsResponse {
  headline: string;
  punditIntro: string;
  parlayNote: string;
  picks: DailyTipPick[];
  generatedAt: string;
  model: string;
  cached?: boolean;
}

interface CommunityPunditHubProps {
  leagues: any[];
  currentUser: { id: number; phone: string; line_id: string | null; role: string } | null;
  lang: 'th' | 'en';
  onBetClick: (match: any, type: any, odds: number, selection: string, market: string) => void;
  isSelected: (matchId: string, type: any) => boolean;
  onOpenStats?: (match: any) => void;
  wsConnected: boolean;
  onlineCount: number;
  lastChatEvent: { type: string; data: any; seq: number } | null;
  initialTab?: 'chat' | 'pundit';
}

const ROOMS = [
  { id: 'general', labelTh: 'วิเคราะห์รวม', labelEn: 'General Talk' },
  { id: 'premier', labelTh: 'พรีเมียร์ลีก', labelEn: 'Premier League' },
  { id: 'thai', labelTh: 'ไทยลีก', labelEn: 'Thai League' },
  { id: 'parlay', labelTh: 'สเต็ป & ราคาไหล', labelEn: 'Parlay & Odds' },
] as const;

const PICK_TAGS = [
  { value: '', labelTh: 'ไม่ระบุแท็ก', labelEn: 'No tag' },
  { value: 'เชียร์ต่อ', labelTh: 'เชียร์ต่อ', labelEn: 'Back Fav' },
  { value: 'รองสวน', labelTh: 'รองสวน', labelEn: 'Underdog' },
  { value: 'สกอร์สูง', labelTh: 'สกอร์สูง', labelEn: 'Over Goals' },
  { value: 'สกอร์ต่ำ', labelTh: 'สกอร์ต่ำ', labelEn: 'Under Goals' },
  { value: 'เตะมุมเด็ด', labelTh: 'เตะมุมเด็ด', labelEn: 'Corners' },
];

export const CommunityPunditHub: React.FC<CommunityPunditHubProps> = ({
  leagues,
  currentUser,
  lang,
  onBetClick,
  isSelected,
  onOpenStats,
  wsConnected,
  onlineCount,
  lastChatEvent,
  initialTab = 'chat',
}) => {
  const [mobileSection, setMobileSection] = useState<'chat' | 'pundit'>(initialTab);
  const [activeRoom, setActiveRoom] = useState<string>('general');
  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState<boolean>(true);
  const [chatError, setChatError] = useState<string | null>(null);
  const [sendingChat, setSendingChat] = useState<boolean>(false);

  const [nickname, setNickname] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('community_nickname_v1');
      if (saved) return saved;
    } catch {
      // ignore storage errors
    }
    return '';
  });
  const [chatInput, setChatInput] = useState<string>('');
  const [attachedMatchId, setAttachedMatchId] = useState<string>('');
  const [pickTag, setPickTag] = useState<string>('');
  const [likedIds, setLikedIds] = useState<Set<number>>(() => new Set());

  // 90s AI Pundit state
  const [punditTab, setPunditTab] = useState<'ask' | 'tips'>('ask');
  const [focusMatchId, setFocusMatchId] = useState<string>('');
  const [aiHistory, setAiHistory] = useState<Array<{ role: 'user' | 'model'; text: string }>>([
    {
      role: 'model',
      text:
        lang === 'th'
          ? 'สวัสดีครับวัยรุ่นยุค 90s! เฮียเก๋าเองครับ วันนี้ถือปากกาแดงมาพร้อมโพยบอลสดครบทุกลีก อยากเช็กตัวไหน ถามราคา ปป./ครึ่งลูก หรือขอทีเด็ดประจำวัน พิมพ์คุยกับเฮียได้เลย!'
          : "Hey 90s football fans! Hia Kao here with my classic red pen. Ask me about today's live board, Asian Handicap lines, or daily value picks!",
    },
  ]);
  const [aiInput, setAiInput] = useState<string>('');
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Daily Tips state
  const [dailyTips, setDailyTips] = useState<DailyTipsResponse | null>(null);
  const [loadingTips, setLoadingTips] = useState<boolean>(false);
  const [tipsError, setTipsError] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const aiEndRef = useRef<HTMLDivElement>(null);

  const flatMatches = useMemo(() => {
    const out: any[] = [];
    for (const l of leagues || []) {
      for (const m of l?.matches || []) {
        out.push({ ...m, leagueName: l.name || m.leagueName });
      }
    }
    return out;
  }, [leagues]);

  const matchLookup = useMemo(() => {
    const map = new Map<string, any>();
    for (const m of flatMatches) {
      map.set(String(m.id), m);
    }
    return map;
  }, [flatMatches]);

  const effectiveSenderName = useMemo(() => {
    const clean = nickname.trim();
    if (clean) return clean.slice(0, 32);
    if (currentUser?.phone) {
      const tail = currentUser.phone.slice(-4);
      return currentUser.role === 'admin' || currentUser.role === 'super_admin'
        ? `แอดมิน ${tail}`
        : `เซียน ${tail}`;
    }
    return lang === 'th' ? 'คอบอลยุค 90s' : '90s Supporter';
  }, [nickname, currentUser, lang]);

  useEffect(() => {
    try {
      if (nickname.trim()) {
        localStorage.setItem('community_nickname_v1', nickname.trim());
      }
    } catch {
      // ignore
    }
  }, [nickname]);

  // Load room history
  useEffect(() => {
    let cancelled = false;
    const loadRoom = async () => {
      setLoadingMessages(true);
      setChatError(null);
      try {
        const res = await fetch(`/api/community/messages?room=${encodeURIComponent(activeRoom)}&limit=80`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'ไม่สามารถโหลดห้องแชทได้');
        }
        if (!cancelled) {
          setMessages(Array.isArray(data.messages) ? data.messages : []);
        }
      } catch (err: any) {
        if (!cancelled) {
          setChatError(err?.message || 'เกิดข้อผิดพลาดในการโหลดข้อความ');
        }
      } finally {
        if (!cancelled) setLoadingMessages(false);
      }
    };
    loadRoom();
    return () => {
      cancelled = true;
    };
  }, [activeRoom]);

  // Sync real-time WebSocket chat events idempotently
  useEffect(() => {
    if (!lastChatEvent) return;
    if (lastChatEvent.type === 'chat:message' && lastChatEvent.data) {
      const incoming = lastChatEvent.data as CommunityMessage;
      if (incoming.room_id === activeRoom) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === incoming.id)) return prev;
          return [...prev, incoming];
        });
      }
    } else if (lastChatEvent.type === 'chat:like' && lastChatEvent.data) {
      const { id, likes } = lastChatEvent.data;
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, likes } : m)));
    }
  }, [lastChatEvent, activeRoom]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, activeRoom]);

  useEffect(() => {
    aiEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [aiHistory.length, aiLoading]);

  const handleSendCommunityMessage = async (
    overrideText?: string,
    overrideRole?: string,
    overrideSender?: string
  ) => {
    const textToSend = (overrideText ?? chatInput).trim();
    if (!textToSend || sendingChat) return;

    const selectedMatch = attachedMatchId ? matchLookup.get(attachedMatchId) : null;
    const matchLabel = selectedMatch
      ? `${selectedMatch.home} vs ${selectedMatch.away} (HDP ${selectedMatch.hdp || '0.5'})`
      : null;

    setSendingChat(true);
    setChatError(null);
    try {
      const res = await fetch('/api/community/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomId: activeRoom,
          senderId: currentUser?.id ?? null,
          senderName: overrideSender || effectiveSenderName,
          senderRole: overrideRole || currentUser?.role || 'member',
          message: textToSend,
          matchId: selectedMatch ? String(selectedMatch.id) : null,
          matchLabel,
          pickTag: pickTag || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'ส่งข้อความไม่สำเร็จ');
      }
      if (data?.message) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === data.message.id)) return prev;
          return [...prev, data.message];
        });
      }
      if (!overrideText) {
        setChatInput('');
      }
    } catch (err: any) {
      setChatError(err?.message || 'ไม่สามารถส่งข้อความได้');
    } finally {
      setSendingChat(false);
    }
  };

  const handleLikeMessage = async (msgId: number) => {
    if (likedIds.has(msgId)) return;
    setLikedIds((prev) => {
      const next = new Set(prev);
      next.add(msgId);
      return next;
    });
    try {
      const res = await fetch(`/api/community/messages/${msgId}/like`, { method: 'POST' });
      if (res.ok) {
        const updated = await res.json();
        setMessages((prev) => prev.map((m) => (m.id === updated.id ? { ...m, likes: updated.likes } : m)));
      }
    } catch {
      // keep silent
    }
  };

  const handleAskPundit = async (promptOverride?: string) => {
    const query = (promptOverride ?? aiInput).trim();
    if (!query || aiLoading) return;

    const historySnapshot = aiHistory.slice(-10);
    setAiHistory((prev) => [...prev, { role: 'user', text: query }]);
    if (!promptOverride) setAiInput('');
    setAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch('/api/ai/pundit-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: historySnapshot,
          matchId: focusMatchId || undefined,
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'ไม่สามารถติดต่อเฮียเก๋า AI ได้');
      }
      setAiHistory((prev) => [...prev, { role: 'model', text: data.reply }]);
    } catch (err: any) {
      setAiError(err?.message || 'เกิดข้อผิดพลาดในการวิเคราะห์กับ AI');
    } finally {
      setAiLoading(false);
    }
  };

  const fetchDailyTips = async (refresh = false) => {
    setLoadingTips(true);
    setTipsError(null);
    try {
      const url = `/api/ai/daily-tips?lang=${lang}${refresh ? '&refresh=1' : ''}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'ไม่สามารถโหลดทีเด็ดประจำวันได้');
      }
      setDailyTips(data);
    } catch (err: any) {
      setTipsError(err?.message || 'ไม่สามารถโหลดทีเด็ดประจำวันได้');
    } finally {
      setLoadingTips(false);
    }
  };

  useEffect(() => {
    if (punditTab === 'tips' && !dailyTips && !loadingTips && !tipsError) {
      fetchDailyTips(false);
    }
  }, [punditTab]);

  const formatTime = (iso: string) => {
    try {
      const d = new Date(iso.includes('T') ? iso : iso.replace(' ', 'T') + 'Z');
      return d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '--:--';
    }
  };

  const quickPrompts =
    lang === 'th'
      ? [
          'คืนนี้มีคู่ไหนน่าจัดทีเด็ดบ้างเฮีย?',
          'ขอสเต็ป 3 คู่ ปากกาแดงเน้นๆ',
          'อธิบายราคา ปป. กับ ครึ่งควบลูก ให้หน่อย',
          'คู่ไหนแนวโน้มสกอร์สูงหรือเตะมุมเยอะ?',
        ]
      : [
          'What are your top value picks tonight?',
          'Build a 3-leg 90s style parlay from live odds',
          'Explain Asian Handicap 0.25 vs 0.75 simply',
          'Which matches look good for Corners Over?',
        ];

  return (
    <div className="space-y-4">
      {/* Masthead */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <span>90s Football Club & Red-Pen Desk</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-0.5">
              {lang === 'th'
                ? 'ห้องแชทวิเคราะห์บอล & เฮียเก๋า เซียนบอลยุค 90s'
                : 'Community Match Chat & Hia Kao 90s AI Pundit'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {lang === 'th'
                ? 'แลกเปลี่ยนทรรศนะสดกับคอบอลตัวจริง พร้อมถามราคาบอล-ทีเด็ดประจำวันจาก AI เซียนบอลยุค 90s'
                : 'Discuss live fixtures in real time and consult our 90s AI pundit for Asian Handicap & daily picks.'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs font-bold text-slate-700 dark:text-slate-200">
              <span
                className={`w-2 h-2 rounded-full ${
                  wsConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              <Users size={14} className="text-blue-600 dark:text-sky-400" />
              <span className="font-mono tabular-nums">
                {onlineCount > 0 ? onlineCount : 1} {lang === 'th' ? 'ออนไลน์' : 'Online'}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Section Switcher */}
        <div className="grid grid-cols-2 gap-2 mt-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileSection('chat')}
            className={`min-h-[44px] px-3 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 border transition-colors ${
              mobileSection === 'chat'
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <MessageSquare size={15} />
            <span>{lang === 'th' ? 'ห้องแชทคอมมูนิตี้' : 'Community Chat'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileSection('pundit')}
            className={`min-h-[44px] px-3 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 border transition-colors ${
              mobileSection === 'pundit'
                ? 'bg-amber-500 border-amber-500 text-slate-950'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Sparkles size={15} />
            <span>{lang === 'th' ? 'เซียน 90s & ทีเด็ด' : '90s AI & Tips'}</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT: Real-Time Community Match Chat Room */}
        <section
          className={`lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col ${
            mobileSection === 'chat' ? 'flex' : 'hidden lg:flex'
          }`}
          style={{ height: '650px', maxHeight: 'calc(100vh - 180px)' }}
        >
          {/* Room Tabs & Nickname Bar */}
          <div className="border-b border-slate-200 dark:border-slate-800 p-3 space-y-2.5 bg-slate-50/70 dark:bg-slate-900">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {ROOMS.map((room) => {
                const active = activeRoom === room.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setActiveRoom(room.id)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-black whitespace-nowrap shrink-0 transition-colors border ${
                      active
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {lang === 'th' ? room.labelTh : room.labelEn}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400 font-bold">
                  {lang === 'th' ? 'นามปากกา:' : 'Handle:'}
                </span>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={effectiveSenderName}
                  maxLength={32}
                  className="h-8 px-2.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 w-40"
                />
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <Radio size={13} className={wsConnected ? 'text-emerald-500' : 'text-amber-500'} />
                <span>
                  {wsConnected
                    ? lang === 'th'
                      ? 'ซิงก์เรียลไทม์'
                      : 'Live Sync'
                    : lang === 'th'
                    ? 'กำลังเชื่อมต่อใหม่...'
                    : 'Reconnecting...'}
                </span>
              </div>
            </div>
          </div>

          {/* Error Banner */}
          {chatError && (
            <div className="mx-3 mt-2 px-3 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
              <AlertCircle size={14} className="shrink-0" />
              <span>{chatError}</span>
            </div>
          )}

          {/* Message Feed */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
            {loadingMessages ? (
              <div className="space-y-3">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className="h-16 rounded-lg bg-slate-100 dark:bg-slate-800/70 animate-pulse"
                  />
                ))}
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8">
                <MessageSquare size={32} className="text-slate-300 dark:text-slate-600 mb-2" />
                <div className="text-sm font-black text-slate-800 dark:text-slate-200">
                  {lang === 'th' ? 'ยังไม่มีข้อความในห้องนี้' : 'No messages in this room yet'}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
                  {lang === 'th'
                    ? 'เปิดประเด็นคู่บอลที่เล็งไว้ด้านล่าง หรือส่งบทวิเคราะห์จากเฮียเก๋า AI มาแชร์กับเพื่อนๆ ได้เลย'
                    : 'Select a match below to tag your analysis, or share a tip from Hia Kao 90s AI.'}
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const linkedMatch = msg.match_id ? matchLookup.get(String(msg.match_id)) : null;
                const isPunditShare = msg.sender_role === 'pundit_share';
                const isAdmin = msg.sender_role === 'admin' || msg.sender_role === 'super_admin';

                return (
                  <div
                    key={msg.id}
                    className={`rounded-lg p-3 border transition-colors ${
                      isPunditShare
                        ? 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/60'
                        : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-black text-slate-900 dark:text-white truncate">
                          {msg.sender_name}
                        </span>
                        {isAdmin && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-blue-600 text-white">
                            ADMIN
                          </span>
                        )}
                        {isPunditShare && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-amber-500 text-slate-950">
                            90s AI
                          </span>
                        )}
                        {msg.pick_tag && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                            {msg.pick_tag}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                        {formatTime(msg.created_at)}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed break-words">
                      {msg.message}
                    </p>

                    {msg.match_label && (
                      <div className="mt-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-blue-600 dark:text-sky-400">
                          {msg.match_label}
                        </span>
                        {linkedMatch && (
                          <div className="flex items-center gap-1.5">
                            {onOpenStats && (
                              <button
                                type="button"
                                onClick={() => onOpenStats(linkedMatch)}
                                className="px-2 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-blue-500 flex items-center gap-1"
                              >
                                <BarChart2 size={12} />
                                <span>{lang === 'th' ? 'สถิติ' : 'Stats'}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                onBetClick(
                                  linkedMatch,
                                  'home',
                                  linkedMatch.homeOdds,
                                  linkedMatch.home,
                                  `HDP ${linkedMatch.hdp}`
                                )
                              }
                              className={`px-2 py-1 rounded text-[11px] font-black flex items-center gap-1 ${
                                isSelected(linkedMatch.id, 'home')
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-sky-300 border border-blue-200 dark:border-blue-800'
                              }`}
                            >
                              <Ticket size={12} />
                              <span>
                                {linkedMatch.home} @ {linkedMatch.homeOdds}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="mt-2 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => handleLikeMessage(msg.id)}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-bold transition-colors ${
                          likedIds.has(msg.id)
                            ? 'text-blue-600 dark:text-sky-400 bg-blue-50 dark:bg-blue-950/40'
                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-700/60'
                        }`}
                      >
                        <ThumbsUp size={12} />
                        <span className="font-mono tabular-nums">{msg.likes || 0}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Composer */}
          <div className="border-t border-slate-200 dark:border-slate-800 p-3 bg-slate-50/70 dark:bg-slate-900 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={attachedMatchId}
                onChange={(e) => setAttachedMatchId(e.target.value)}
                className="h-9 px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500"
              >
                <option value="">
                  {lang === 'th' ? '-- แนบคู่บอลจากบอร์ด (ไม่บังคับ) --' : '-- Tag a match (optional) --'}
                </option>
                {flatMatches.slice(0, 40).map((m) => (
                  <option key={m.id} value={String(m.id)}>
                    {m.isLive ? '[LIVE] ' : ''}
                    {m.home} vs {m.away} ({m.hdp})
                  </option>
                ))}
              </select>

              <select
                value={pickTag}
                onChange={(e) => setPickTag(e.target.value)}
                className="h-9 px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500"
              >
                {PICK_TAGS.map((tag) => (
                  <option key={tag.value} value={tag.value}>
                    {lang === 'th' ? tag.labelTh : tag.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendCommunityMessage();
                  }
                }}
                maxLength={500}
                placeholder={
                  lang === 'th'
                    ? 'พิมพ์วิเคราะห์บอล แชร์ทรรศนะหรือราคาไหล...'
                    : 'Share your match analysis or odds take...'
                }
                className="flex-1 min-h-[44px] px-3.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => handleSendCommunityMessage()}
                disabled={!chatInput.trim() || sendingChat}
                className="min-h-[44px] px-4 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-black flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <Send size={15} />
                <span>{lang === 'th' ? 'ส่ง' : 'Send'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT: 90s Football Pundit AI ("เฮียเก๋า ยุค 90s") */}
        <section
          className={`lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col ${
            mobileSection === 'pundit' ? 'flex' : 'hidden lg:flex'
          }`}
          style={{ height: '650px', maxHeight: 'calc(100vh - 180px)' }}
        >
          {/* Pundit Header */}
          <div className="border-b border-slate-200 dark:border-slate-800 p-3.5 bg-slate-900 text-white">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-amber-400 text-slate-950 font-black flex items-center justify-center shrink-0 text-sm">
                  90s
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-black truncate">
                    {lang === 'th' ? 'เฮียเก๋า เซียนบอลยุค 90s' : 'Hia Kao · 90s AI Pundit'}
                  </div>
                  <div className="text-[11px] text-amber-300/90 truncate">
                    {lang === 'th'
                      ? 'วิเคราะห์ราคาบอลเอเชีย & ทีเด็ดปากกาแดง'
                      : 'Live Board Handicap & Daily Tips Desk'}
                  </div>
                </div>
              </div>
            </div>

            {/* Sub-tabs */}
            <div className="grid grid-cols-2 gap-1.5 mt-3">
              <button
                type="button"
                onClick={() => setPunditTab('ask')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-black transition-colors ${
                  punditTab === 'ask'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {lang === 'th' ? 'คุยกับเฮียเก๋า (AI)' : 'Ask Hia Kao'}
              </button>
              <button
                type="button"
                onClick={() => setPunditTab('tips')}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-black flex items-center justify-center gap-1 transition-colors ${
                  punditTab === 'tips'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Zap size={13} />
                <span>{lang === 'th' ? 'ทีเด็ดประจำวัน' : 'Daily Tips'}</span>
              </button>
            </div>
          </div>

          {punditTab === 'ask' ? (
            <>
              {/* Match Context Selector & Quick Prompts */}
              <div className="border-b border-slate-200 dark:border-slate-800 p-2.5 bg-slate-50 dark:bg-slate-900/80 space-y-2">
                <select
                  value={focusMatchId}
                  onChange={(e) => setFocusMatchId(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="">
                    {lang === 'th'
                      ? 'โฟกัสทุกคู่บนบอร์ดวันนี้ (อัตโนมัติ)'
                      : 'Focus: Entire Live Board (Auto)'}
                  </option>
                  {flatMatches.slice(0, 40).map((m) => (
                    <option key={m.id} value={String(m.id)}>
                      {m.home} vs {m.away} (HDP {m.hdp} | O/U {m.ou})
                    </option>
                  ))}
                </select>

                <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {quickPrompts.map((qp, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={aiLoading}
                      onClick={() => handleAskPundit(qp)}
                      className="px-2.5 py-1.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-amber-500 text-[11px] font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 transition-colors"
                    >
                      {qp}
                    </button>
                  ))}
                </div>
              </div>

              {/* AI Chat Messages */}
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
                {aiHistory.map((turn, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${turn.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed ${
                        turn.role === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {turn.text}
                    </div>
                    {turn.role === 'model' && idx > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          handleSendCommunityMessage(
                            turn.text.slice(0, 480),
                            'pundit_share',
                            'เฮียเก๋า ยุค 90s (AI)'
                          );
                          setMobileSection('chat');
                        }}
                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline px-1"
                      >
                        <Share2 size={11} />
                        <span>
                          {lang === 'th' ? 'แชร์คำแนะนำนี้เข้าห้องแชท' : 'Share to Community Chat'}
                        </span>
                      </button>
                    )}
                  </div>
                ))}

                {aiLoading && (
                  <div className="flex items-start">
                    <div className="rounded-xl px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-2">
                      <RefreshCw size={13} className="animate-spin text-amber-500" />
                      <span>
                        {lang === 'th' ? 'เฮียกำลังกางโพยคำนวณราคาน้ำ...' : 'Checking live odds...'}
                      </span>
                    </div>
                  </div>
                )}

                {aiError && (
                  <div className="rounded-lg p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-start gap-2">
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div>{aiError}</div>
                    </div>
                  </div>
                )}

                <div ref={aiEndRef} />
              </div>

              {/* AI Input */}
              <div className="border-t border-slate-200 dark:border-slate-800 p-3 bg-slate-50/70 dark:bg-slate-900">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleAskPundit();
                      }
                    }}
                    placeholder={
                      lang === 'th'
                        ? 'ถามราคาบอล ทีเด็ด หรือคู่ที่สนใจ...'
                        : 'Ask Hia Kao about matches or odds...'
                    }
                    className="flex-1 min-h-[44px] px-3.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleAskPundit()}
                    disabled={!aiInput.trim() || aiLoading}
                    className="min-h-[44px] px-4 rounded-lg bg-amber-400 hover:bg-amber-500 disabled:opacity-50 text-slate-950 text-xs font-black flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <Send size={15} />
                    <span>{lang === 'th' ? 'ถามเฮีย' : 'Ask'}</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Daily Tips Tab */
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {dailyTips?.generatedAt
                    ? `${lang === 'th' ? 'อัปเดตล่าสุด:' : 'Updated:'} ${formatTime(dailyTips.generatedAt)}`
                    : lang === 'th'
                    ? 'คัดเฉพาะคู่ที่มีราคาจริงบนบอร์ด'
                    : 'Grounded in live board odds'}
                </div>
                <button
                  type="button"
                  onClick={() => fetchDailyTips(true)}
                  disabled={loadingTips}
                  className="min-h-[36px] px-3 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-800 dark:text-slate-200 hover:border-amber-500 flex items-center gap-1.5"
                >
                  <RefreshCw size={13} className={loadingTips ? 'animate-spin' : ''} />
                  <span>{lang === 'th' ? 'ขอโพยใหม่' : 'Refresh'}</span>
                </button>
              </div>

              {loadingTips ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-28 rounded-xl bg-slate-100 dark:bg-slate-800/70 animate-pulse"
                    />
                  ))}
                </div>
              ) : tipsError ? (
                <div className="rounded-xl p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold space-y-2">
                  <div className="flex items-center gap-2 font-black">
                    <AlertCircle size={15} />
                    <span>{lang === 'th' ? 'ไม่สามารถสร้างทีเด็ดประจำวันได้' : 'Unable to generate tips'}</span>
                  </div>
                  <p>{tipsError}</p>
                  <button
                    type="button"
                    onClick={() => fetchDailyTips(true)}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-black"
                  >
                    {lang === 'th' ? 'ลองใหม่อีกครั้ง' : 'Retry'}
                  </button>
                </div>
              ) : dailyTips ? (
                <>
                  <div className="rounded-xl p-3.5 bg-amber-50/80 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/60 space-y-1">
                    <div className="text-sm font-black text-slate-900 dark:text-amber-300 flex items-center gap-1.5">
                      <Trophy size={15} className="text-amber-500 shrink-0" />
                      <span>{dailyTips.headline}</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {dailyTips.punditIntro}
                    </p>
                  </div>

                  {dailyTips.picks.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'th'
                        ? 'ยังไม่พบคู่ที่ตรงกับบอร์ดในรอบนี้ ลองกด "ขอโพยใหม่"'
                        : 'No matching board picks found. Try refreshing.'}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {dailyTips.picks.map((pick, idx) => {
                        const selected = isSelected(pick.match.id, pick.pickType);
                        return (
                          <div
                            key={`${pick.matchId}-${idx}`}
                            className="rounded-xl p-3 border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-bold">
                              <span className="truncate">{pick.match.leagueName}</span>
                              <div className="flex items-center gap-0.5 text-amber-500 shrink-0">
                                {Array.from({ length: pick.confidence }).map((_, s) => (
                                  <Star key={s} size={11} className="fill-amber-400 text-amber-400" />
                                ))}
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <TeamLogo
                                  teamName={pick.match.home}
                                  logoUrl={pick.match.homeLogo}
                                  className="w-5 h-5 shrink-0"
                                />
                                <span className="text-xs font-black text-slate-900 dark:text-white truncate">
                                  {pick.match.home} vs {pick.match.away}
                                </span>
                                <TeamLogo
                                  teamName={pick.match.away}
                                  logoUrl={pick.match.awayLogo}
                                  className="w-5 h-5 shrink-0"
                                />
                              </div>
                              <span className="text-[11px] font-mono tabular-nums font-bold text-slate-500 dark:text-slate-400 shrink-0">
                                {pick.match.isLive
                                  ? `${pick.match.score || '0-0'} (${pick.match.minute || 0}')`
                                  : pick.match.time}
                              </span>
                            </div>

                            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                              {pick.verdict90s}
                            </p>

                            <div className="flex items-center justify-between gap-2 pt-1">
                              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                                {pick.marketLabel}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onBetClick(
                                    pick.match,
                                    pick.pickType,
                                    pick.odds,
                                    pick.selectionLabel,
                                    pick.marketLabel
                                  )
                                }
                                className={`min-h-[36px] px-3 rounded-lg text-xs font-black flex items-center gap-1.5 transition-colors ${
                                  selected
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-amber-400 hover:bg-amber-500 text-slate-950'
                                }`}
                              >
                                <Ticket size={13} />
                                <span>
                                  {pick.selectionLabel} @{' '}
                                  <span className="font-mono tabular-nums">
                                    {Number(pick.odds).toFixed(2)}
                                  </span>
                                </span>
                                <ChevronRight size={13} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {dailyTips.parlayNote && (
                    <div className="rounded-lg p-3 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300">
                      <span className="font-black text-amber-600 dark:text-amber-400">
                        {lang === 'th' ? 'โพยสเต็ปเฮียเก๋า: ' : '90s Parlay Note: '}
                      </span>
                      {dailyTips.parlayNote}
                    </div>
                  )}
                </>
              ) : null}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
