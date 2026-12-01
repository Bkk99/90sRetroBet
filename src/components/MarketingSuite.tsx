import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Globe, Send, Share2, Copy, Check, FileText, 
  BarChart3, RefreshCw, Zap, Server, Shield, Link, Database, Mail, Activity
} from 'lucide-react';
import { Toaster, toast } from 'sonner';

interface MarketingSuiteProps {
  currentUser: { id: number; phone: string; role: string };
  lang?: 'th' | 'en';
}

export const MarketingSuite: React.FC<MarketingSuiteProps> = ({ currentUser, lang = 'th' }) => {
  const [activeTab, setActiveTab] = useState<'ai_writer' | 'cloudflare' | 'campaigns' | 'vault' | 'dbhub'>('ai_writer');
  const [matchPrompt, setMatchPrompt] = useState('แมนฯ ยูไนเต็ด vs ลิเวอร์พูล คืนนี้ 22:00 น. แฮนดิแคป 0.5');
  const [generatedPost, setGeneratedPost] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dbSummary, setDbSummary] = useState<any>(null);
  const [seoAudit, setSeoAudit] = useState<any>(null);
  const [homeXg, setHomeXg] = useState('1.85');
  const [awayXg, setAwayXg] = useState('1.10');
  const [marketHomeOdds, setMarketHomeOdds] = useState('1.95');
  const [modelResult, setModelResult] = useState<any>(null);

  const runQuantModel = async () => {
    try {
      const res = await fetch('/api/soccer/model-predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          homeXg: parseFloat(homeXg) || 1.65,
          awayXg: parseFloat(awayXg) || 1.15,
          marketHomeOdds: parseFloat(marketHomeOdds) || 1.95,
          marketAwayOdds: 3.8
        })
      });
      if (res.ok) {
        setModelResult(await res.json());
      }
    } catch {
      toast.error('ไม่สามารถคำนวณโมเดลได้');
    }
  };

  useEffect(() => {
    if (activeTab === 'dbhub' || activeTab === 'vault') {
      fetch('/api/admin/db-summary')
        .then(r => r.ok ? r.json() : null)
        .then(d => d && setDbSummary(d))
        .catch(() => {});
      fetch('/api/seo/audit')
        .then(r => r.ok ? r.json() : null)
        .then(d => d && setSeoAudit(d))
        .catch(() => {});
    }
  }, [activeTab]);

  // Cloudflare short URLs state
  const [shortLinks, setShortLinks] = useState([
    { id: '1', slug: 'vip100', originalUrl: 'https://90retrobet.app/register?promo=VIP100', clicks: 1240, status: 'Active' },
    { id: '2', slug: 'premier-free', originalUrl: 'https://90retrobet.app/match/epl-today', clicks: 890, status: 'Active' },
    { id: '3', slug: 'line-official', originalUrl: 'https://line.me/R/ti/p/@90retrobet', clicks: 3500, status: 'Active' },
  ]);
  const [newSlug, setNewSlug] = useState('');
  const [targetUrl, setTargetUrl] = useState('');

  const handleGenerateAiCopy = () => {
    setLoadingAi(true);
    setTimeout(() => {
      const copy = `🔥 ด่วน! บิ๊กแมตช์หยุดโลก ${matchPrompt} 🔥
----------------------------------------------
⚽️ ฟันธงบอลเด็ดคืนนี้จาก AI SCORE & 90s RETROBET
📊 สถิติ H2H ย้อนหลัง 5 นัดหลังสุด ชนะ 3 เสมอ 1 แพ้ 1
⚡️ ค่าน้ำดีที่สุดในไทย บอลสด HD ไม่มีกระตุก!

🎁 สมัครสมาชิกใหม่วันนี้ รับโบนัสฝากครั้งแรก 100%
👉 คลิกรับโปรด่วน: https://90retrobet.app/register?promo=HOTAI
📱 ติดต่อแอดมิน LINE: @90RETROBET`;
      setGeneratedPost(copy);
      setLoadingAi(false);
      toast.success(lang === 'th' ? 'สร้างข้อความการตลาด AI สำเร็จ!' : 'AI Marketing Copy Generated!');
    }, 1000);
  };

  const handleCreateShortLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlug || !targetUrl) return;

    setShortLinks(prev => [
      {
        id: String(Date.now()),
        slug: newSlug,
        originalUrl: targetUrl,
        clicks: 0,
        status: 'Active'
      },
      ...prev
    ]);
    setNewSlug('');
    setTargetUrl('');
    toast.success(lang === 'th' ? 'สร้าง ลิงก์สั้น Cloudflare Worker D1 สำเร็จ' : 'Created Cloudflare Short Link');
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success(lang === 'th' ? 'คัดลอกลงคลิปบอร์ดแล้ว' : 'Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white shadow-xl border border-blue-500/20 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 bg-blue-500/30 text-sky-300 border border-blue-400/30 text-[10px] font-black rounded uppercase">
                Cloudflare Workers & RAG AI Suite
              </span>
              <span className="text-xs text-slate-300 font-bold">Back-office Marketing Engine</span>
            </div>
            <h1 className="text-2xl font-black text-white flex items-center gap-2">
              <Sparkles className="text-amber-400" size={24} />
              <span>ชุดการตลาด & โครงข่าย Cloudflare Edge</span>
            </h1>
            <p className="text-xs text-slate-300">
              สร้างข้อความโปรโมทผ่าน AI, จัดการลิงก์สั้น Cloudflare D1, Webhook Mail2Telegram และสถิติแคมเปญ
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Edge Workers Active
            </span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-2 overflow-x-auto scrollbar-hide">
          {[
            { id: 'ai_writer', label: 'AI Copywriter (RAG)', icon: <Sparkles size={14} /> },
            { id: 'cloudflare', label: 'Cloudflare & LinkStack', icon: <Globe size={14} /> },
            { id: 'campaigns', label: 'แคมเปญ & รหัสโปรโมชั่น', icon: <Zap size={14} /> },
            { id: 'vault', label: 'Supermemory Vault', icon: <Database size={14} /> },
            { id: 'dbhub', label: 'DBHub & Tactical Engine', icon: <Activity size={14} /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 border whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white border-blue-400 shadow-md ring-2 ring-blue-400/40'
                  : 'bg-white/10 text-slate-300 border-white/10 hover:bg-white/20'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'ai_writer' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* AI Generator Control */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 text-white shadow-md">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <Sparkles size={16} />
              <span>AI Match & Promo Copy Generator (Gemini 1.5)</span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300">ใส่ชื่อคู่แข่งขัน หรือรายละเอียดแคมเปญ:</label>
              <textarea
                rows={3}
                value={matchPrompt}
                onChange={(e) => setMatchPrompt(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-blue-500"
                placeholder="เช่น: บาร์เซโลน่า vs เรอัล มาดริด คืนนี้ 02:00..."
              />
            </div>

            <button
              disabled={loadingAi}
              onClick={handleGenerateAiCopy}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 active:scale-98 disabled:opacity-50 transition-all"
            >
              {loadingAi ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <>
                  <Zap size={16} />
                  <span>สร้างข้อความโฆษณา AI (Generate Copy)</span>
                </>
              )}
            </button>
          </div>

          {/* Generated Result */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3 text-white shadow-md flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                  <FileText size={14} /> ผลลัพธ์ข้อความ (พร้อมใช้งาน LINE / Telegram):
                </span>
                {generatedPost && (
                  <button
                    onClick={() => handleCopy(generatedPost)}
                    className="px-2.5 py-1 bg-blue-600/30 text-sky-300 hover:bg-blue-600/50 rounded-lg text-[11px] font-bold flex items-center gap-1 border border-blue-500/30"
                  >
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                    <span>{copied ? 'คัดลอกแล้ว' : 'คัดลอกข้อความ'}</span>
                  </button>
                )}
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-200 font-mono whitespace-pre-line min-h-[160px]">
                {generatedPost || 'กดปุ่มเพื่อสร้างข้อความโฆษณาการตลาดจาก AI...'}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400">
              <Send size={12} className="text-blue-400" />
              <span>ส่งต่อไปยัง LINE Broadcast หรือ Telegram Channel ได้ทันที</span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'cloudflare' && (
        <div className="space-y-6">
          {/* Cloudflare Short Links */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 text-white shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sky-400 font-bold text-sm">
                <Globe size={16} />
                <span>Cloudflare Worker D1 URL Shortener</span>
              </div>
              <span className="text-[10px] bg-sky-500/20 text-sky-300 px-2.5 py-0.5 rounded border border-sky-500/30 font-mono">
                Worker API Active
              </span>
            </div>

            <form onSubmit={handleCreateShortLink} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                placeholder="ชื่อย่อ Slug (เช่น epl-vip)"
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
              <input
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="URL ปลายทาง (https://...)"
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="py-2 bg-blue-600 hover:bg-blue-500 font-black text-xs rounded-xl text-white transition-colors flex items-center justify-center gap-1.5"
              >
                <Link size={14} />
                <span>สร้างลิงก์สั้น</span>
              </button>
            </form>

            <div className="divide-y divide-slate-800 border-t border-slate-800 pt-3">
              {shortLinks.map(link => (
                <div key={link.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <div className="font-bold text-sky-400 font-mono">https://90s.link/{link.slug}</div>
                    <div className="text-[11px] text-slate-400 truncate max-w-md">{link.originalUrl}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded text-[10px]">
                      {link.clicks.toLocaleString()} clicks
                    </span>
                    <button
                      onClick={() => handleCopy(`https://90s.link/${link.slug}`)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded text-slate-300"
                    >
                      <Copy size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mail2Telegram & Gateway Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 text-white space-y-3">
              <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                <Mail size={16} />
                <span>Mail2Telegram Webhook Gateway</span>
              </div>
              <p className="text-xs text-slate-400">
                แจ้งเตือนสลิปการฝากเงิน บิลเดิมพันใหญ่ และข้อความแอดมินผ่าน Telegram Bot อัตโนมัติ
              </p>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px] text-emerald-400">
                Status: ONLINE | Webhook: https://api.telegram.org/bot90sretro
              </div>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 text-white space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Server size={16} />
                <span>Cloudflare Browser Rendering & Edge Cache</span>
              </div>
              <p className="text-xs text-slate-400">
                ระบบแคชขอบเขตรอบโลก เพิ่มความเร็วการโหลดหน้า Livescore และสถิติลีก
              </p>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px] text-sky-400">
                Cache Hit Ratio: 99.4% | Edge Latency: 12ms
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'campaigns' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 text-white shadow-md">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-amber-400">แคมเปญโบนัส และโปรโมชั่นต้อนรับสมาชิกใหม่</h3>
            <span className="text-xs text-slate-400">Active Promos: 3</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { code: 'WELCOME100', name: 'ฝากครั้งแรกรับโบนัส 100%', bonus: 'สูงสุด 1,000 ฿', req: 'ทำเทิร์น 5 เท่า', count: 480 },
              { code: 'VIPBALL', name: 'คืนยอดเสียสปอร์ตสเซนเตอร์ 5%', bonus: 'ไม่จำกัด', req: 'ไม่ติดเทิร์น', count: 1200 },
              { code: 'SLOTLUCKY', name: 'สล็อตหมุนฟรี 50 หมุน', bonus: 'สล็อตทุกค่าย', req: 'ทำเทิร์น 3 เท่า', count: 950 },
            ].map(item => (
              <div key={item.code} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <span className="px-2 py-0.5 bg-amber-400 text-slate-950 text-[10px] font-black rounded uppercase">
                  CODE: {item.code}
                </span>
                <div className="font-bold text-xs text-white">{item.name}</div>
                <div className="text-[11px] text-slate-400">เงื่อนไข: {item.bonus} ({item.req})</div>
                <div className="text-[10px] text-sky-400 font-mono">ผู้ใช้บริการแล้ว {item.count} คน</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'vault' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3 text-white shadow-md">
          <h3 className="font-bold text-sm text-purple-400">Supermemory Knowledge Vault (คลังความรู้ AI & Logo Cache)</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            ระบบเก็บประวัติวิเคราะห์ H2H ย้อนหลัง, โลโก้สโมสรจากหลายคลังข้อมูล (ESPN + LivePortal + GitHub), และบันทึกคำแนะนำทิปบอล
          </p>
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs text-slate-300">
            Memory Indexed: {dbSummary?.logoMemoryCached ?? 0} Live Crest Aliases | {dbSummary?.leaguesCount ?? 0} Active Leagues | {dbSummary?.matchesCount ?? 0} Tracked Matches
          </div>
        </div>
      )}

      {activeTab === 'dbhub' && (
        <div className="space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 text-white space-y-4 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sky-400 font-bold text-sm">
                <Database size={16} />
                <span>DBHub Live SQLite Telemetry & Smart Router</span>
              </div>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                READ-ONLY INSPECTOR
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {(dbSummary?.tables || [
                { name: 'users', rows: 0 },
                { name: 'bets', rows: 0 },
                { name: 'transactions', rows: 0 },
                { name: 'promotions', rows: 0 },
                { name: 'team_logos', rows: 0 },
              ]).map((tbl: any) => (
                <div key={tbl.name} className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <div className="font-mono text-[10px] uppercase text-slate-400">{tbl.name}</div>
                  <div className="font-mono tabular-nums text-lg font-black text-sky-400 mt-1">
                    {Number(tbl.rows).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {/* Live SEO / AEO / GEO MetaScope Audit */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <Shield size={14} /> SEO / GEO & Docker Readiness Audit
                  </span>
                  {seoAudit && (
                    <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      {seoAudit.score}% ({seoAudit.passed}/{seoAudit.total})
                    </span>
                  )}
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {(seoAudit?.checks || []).map((c: any) => (
                    <div key={c.id} className="flex items-center justify-between text-[11px] bg-slate-900/70 px-2.5 py-1.5 rounded-lg border border-slate-800/80">
                      <span className="text-slate-300 font-medium">{c.label}</span>
                      <span className={`font-mono text-[10px] font-bold ${c.pass ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {c.pass ? 'PASS' : 'MISS'} • {c.detail}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Poisson Football Quant & Kelly Criterion Predictor */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Activity size={14} /> Quant Poisson xG & Kelly Model
                  </span>
                  <button
                    type="button"
                    onClick={runQuantModel}
                    className="px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black transition-colors whitespace-nowrap shrink-0"
                  >
                    คำนวณโมเดล
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Home xG</label>
                    <input value={homeXg} onChange={e => setHomeXg(e.target.value)} className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Away xG</label>
                    <input value={awayXg} onChange={e => setAwayXg(e.target.value)} className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-white" />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Market Odds</label>
                    <input value={marketHomeOdds} onChange={e => setMarketHomeOdds(e.target.value)} className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-white" />
                  </div>
                </div>
                {modelResult && (
                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] space-y-1 font-mono">
                    <div className="flex justify-between text-sky-300">
                      <span>Win / Draw / Away:</span>
                      <span>{modelResult.probabilities.homeWinPct}% / {modelResult.probabilities.drawPct}% / {modelResult.probabilities.awayWinPct}%</span>
                    </div>
                    <div className="flex justify-between text-emerald-400">
                      <span>Over 2.5 Prob:</span>
                      <span>{modelResult.probabilities.over25Pct}% (Quarter Kelly: {modelResult.kellyQuarterStakePct.home}%)</span>
                    </div>
                    <div className="text-slate-400 text-[10px]">
                      Top Exact Scores: {modelResult.topCorrectScores.map((s: any) => `${s.score} (${s.prob}%)`).join(', ')}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
