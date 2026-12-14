import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Sparkles, RefreshCw, AlertCircle, ArrowUpRight } from 'lucide-react';

interface UFABETAssistantProps {
  lang?: 'th' | 'en';
  onOpenCommunityHub?: () => void;
}

export function UFABETAssistant({ lang = 'th', onOpenCommunityHub }: UFABETAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'model'; text: string }>>([
    {
      role: 'model',
      text:
        lang === 'th'
          ? 'เฮียเก๋า ยุค 90s รายงานตัวครับ! ถามราคาบอล คู่เด็ดคืนนี้ หรือสเต็ปปากกาแดงได้เลย'
          : 'Hia Kao 90s reporting in! Ask me about tonight’s matches, handicap odds, or daily tips.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (overrideText?: string) => {
    const userText = (overrideText ?? input).trim();
    if (!userText || loading) return;

    const historySnapshot = messages.slice(-8);
    setMessages((prev) => [...prev, { role: 'user', text: userText }]);
    if (!overrideText) setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/pundit-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          history: historySnapshot,
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'ไม่สามารถติดต่อเฮียเก๋า AI ได้');
      }
      setMessages((prev) => [...prev, { role: 'model', text: data.reply }]);
    } catch (e: any) {
      setError(e?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={lang === 'th' ? 'เปิดผู้ช่วยเซียนบอลยุค 90s' : 'Open 90s AI Pundit'}
        className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 h-12 px-4 bg-slate-900 dark:bg-amber-400 text-amber-400 dark:text-slate-950 rounded-full flex items-center gap-2 shadow-lg hover:scale-105 transition-transform z-40 border border-amber-400/40 dark:border-slate-900 font-black text-xs"
      >
        <Sparkles size={16} />
        <span className="hidden sm:inline">{lang === 'th' ? 'เซียน 90s AI' : '90s AI'}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="fixed bottom-36 right-4 lg:bottom-22 lg:right-6 w-[calc(100vw-2rem)] sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col"
            style={{ height: '480px', maxHeight: 'calc(100vh - 170px)' }}
          >
            {/* Header */}
            <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 text-[11px] font-black">
                  90s
                </span>
                <div>
                  <div className="text-xs font-black">
                    {lang === 'th' ? 'เฮียเก๋า เซียนบอลยุค 90s' : 'Hia Kao 90s Pundit'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {lang === 'th' ? 'วิเคราะห์ราคา & ทีเด็ดประจำวัน' : 'Odds & Daily Tips'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            {onOpenCommunityHub && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenCommunityHub();
                }}
                className="w-full px-4 py-2 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-900/60 text-[11px] font-black text-amber-700 dark:text-amber-300 flex items-center justify-between hover:bg-amber-100/70 dark:hover:bg-amber-950/50"
              >
                <span className="flex items-center gap-1.5">
                  <MessageSquare size={13} />
                  {lang === 'th'
                    ? 'เข้าห้องแชทคอมมูนิตี้ & ดูโพยทีเด็ดเต็มจอ'
                    : 'Open Full Community Chat & Daily Tips'}
                </span>
                <ArrowUpRight size={13} />
              </button>
            )}

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 dark:bg-slate-800 rounded-xl px-3.5 py-2 border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <RefreshCw size={12} className="animate-spin text-amber-500" />
                    <span>{lang === 'th' ? 'กำลังส่องโพย...' : 'Analyzing odds...'}</span>
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-lg p-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            {/* Quick Prompt */}
            <div className="px-3 py-1.5 border-t border-slate-100 dark:border-slate-800 flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  sendMessage(lang === 'th' ? 'ขอทีเด็ดคืนนี้ 2 คู่' : "Tonight's top 2 picks?")
                }
                className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 hover:bg-amber-100 dark:hover:bg-slate-700"
              >
                {lang === 'th' ? 'ทีเด็ดคืนนี้ 2 คู่' : 'Top 2 picks'}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  sendMessage(lang === 'th' ? 'ราคา ปป. ดูยังไง' : 'Explain 0.25 handicap')
                }
                className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 hover:bg-amber-100 dark:hover:bg-slate-700"
              >
                {lang === 'th' ? 'ราคา ปป. ดูยังไง' : 'Explain 0.25 HDP'}
              </button>
            </div>

            {/* Input Area */}
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder={lang === 'th' ? 'ถามเฮียเก๋า...' : 'Ask Hia Kao...'}
                  className="flex-1 min-h-[40px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || loading}
                  className="min-h-[40px] w-10 bg-amber-400 hover:bg-amber-500 rounded-lg flex items-center justify-center text-slate-950 disabled:opacity-50"
                >
                  <Send size={15} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
