import React, { useEffect, useState } from 'react';
import { Newspaper, Search, RefreshCw, Sparkles, ChevronRight, X, Calendar, Trophy, ArrowUpRight, Video } from 'lucide-react';
import { getSoccerAnalysis, getSoccerAnalysisDetail } from '../services/sportService';
import { matchesTeamKeyword } from '../services/footballLogos';

export interface AnalysisArticle {
  id: string;
  title: string;
  league?: string;
  teams?: string;
  date?: string;
  path: string;
  summary?: string;
  pick?: string;
  confidence?: string;
}

interface AnalysisHubViewProps {
  lang?: 'th' | 'en';
  leagues?: any[];
  onQuickSearchTeam?: (team: string) => void;
  onSelectMatchForStats?: (match: any) => void;
}

export const AnalysisHubView: React.FC<AnalysisHubViewProps> = ({
  lang = 'th',
  leagues = [],
  onQuickSearchTeam,
  onSelectMatchForStats,
}) => {
  const [articles, setArticles] = useState<AnalysisArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [leagueFilter, setLeagueFilter] = useState('all');
  const [selectedArticle, setSelectedArticle] = useState<AnalysisArticle | null>(null);
  const [detailContent, setDetailContent] = useState<{ paragraphs: string[]; verdict?: string } | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string | null>(null);
  const [loadingAiAnalysis, setLoadingAiAnalysis] = useState(false);
  const [videos, setVideos] = useState<any[]>([]);
  const [espnNews, setEspnNews] = useState<any[]>([]);
  const [espnTopic, setEspnTopic] = useState<{ sport: string; league: string; label: string }>({
    sport: 'soccer',
    league: 'eng.1',
    label: 'Premier League',
  });
  const [loadingEspnNews, setLoadingEspnNews] = useState<boolean>(false);

  const loadEspnNews = async (sport = espnTopic.sport, league = espnTopic.league) => {
    setLoadingEspnNews(true);
    try {
      const r = await fetch(`/api/espn/news?sport=${encodeURIComponent(sport)}&league=${encodeURIComponent(league)}`);
      if (r.ok) {
        const d = await r.json();
        setEspnNews(Array.isArray(d?.articles) ? d.articles : []);
      }
    } catch {
      setEspnNews([]);
    } finally {
      setLoadingEspnNews(false);
    }
  };

  const loadAnalysis = async () => {
    setLoading(true);
    try {
      const [data, vidRes] = await Promise.all([
        getSoccerAnalysis(),
        fetch('/api/soccer/videos').then(r => r.ok ? r.json() : null).catch(() => null)
      ]);
      if (data?.articles && Array.isArray(data.articles)) {
        setArticles(data.articles);
      }
      if (vidRes?.videos && Array.isArray(vidRes.videos)) {
        setVideos(vidRes.videos);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalysis();
  }, []);

  useEffect(() => {
    loadEspnNews(espnTopic.sport, espnTopic.league);
  }, [espnTopic]);

  const handleOpenArticle = async (article: AnalysisArticle) => {
    setSelectedArticle(article);
    setDetailContent(null);
    setAiAnalysisResult(null);
    if (!article.path || article.path.startsWith('local:')) return;

    setLoadingDetail(true);
    try {
      const res = await getSoccerAnalysisDetail(article.path);
      if (res && Array.isArray(res.paragraphs)) {
        setDetailContent({ paragraphs: res.paragraphs, verdict: res.verdict });
      }
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleRunSmartAnalysis = async (article: AnalysisArticle, mode: 'analyze' | 'rewrite') => {
    setLoadingAiAnalysis(true);
    try {
      const parts = (article.teams || article.title).split(/vs|VS/i);
      const home = (parts[0] || article.title).trim();
      const away = (parts[1] || 'Opponent').trim();
      const res = await fetch('/api/ai/analyze-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          home,
          away,
          league: article.league || 'Football',
          summary: article.summary || article.title,
          mode,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        setAiAnalysisResult(d.analysis || null);
      }
    } finally {
      setLoadingAiAnalysis(false);
    }
  };

  // Merge live fetched articles + live match Smart Tip previews when user searches
  const liveMatchCards: AnalysisArticle[] = React.useMemo(() => {
    const out: AnalysisArticle[] = [];
    leagues.forEach((l) => {
      (l.matches || []).slice(0, 6).forEach((m: any) => {
        if (!m.home || !m.away) return;
        out.push({
          id: `live-tip-${m.id}`,
          title: `วิเคราะห์บอล ${l.name || 'ฟุตบอลวันนี้'}: ${m.home} VS ${m.away}`,
          league: l.name || '',
          teams: `${m.home} vs ${m.away}`,
          date: m.time || 'วันนี้',
          path: `local:${m.id}`,
          summary: m.prediction
            ? `AI Smart Tip: ${m.prediction} | ราคาต่อรอง ${m.hdp || 'เสมอ'} | สูง/ต่ำ ${m.ou || '2.5'}`
            : `สถิติล่าสุดและราคาต่อรอง HDP ${m.hdp || 'เสมอ'} (เจ้าบ้าน ${m.homeOdds} / ทีมเยือน ${m.awayOdds})`,
          pick: m.prediction || (m.isHomeFavorite ? `ต่อ ${m.home}` : `ต่อ ${m.away}`),
          confidence: m.prediction?.match(/\d+%/)?.[0] || '86%',
        });
      });
    });
    return out;
  }, [leagues]);

  const combined = React.useMemo(() => {
    const seen = new Set<string>();
    const merged: AnalysisArticle[] = [];
    [...articles, ...liveMatchCards].forEach((a) => {
      const key = a.title.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(a);
      }
    });
    return merged;
  }, [articles, liveMatchCards]);

  const filtered = React.useMemo(() => {
    return combined.filter((item) => {
      const matchesLeague =
        leagueFilter === 'all' ||
        (item.league || item.title).toLowerCase().includes(leagueFilter.toLowerCase());
      if (!matchesLeague) return false;
      if (!query.trim()) return true;
      return (
        matchesTeamKeyword(item.title, query) ||
        matchesTeamKeyword(item.teams || '', query) ||
        matchesTeamKeyword(item.summary || '', query)
      );
    });
  }, [combined, query, leagueFilter]);

  const findMatchingLiveMatch = (article: AnalysisArticle) => {
    const allMatches = leagues.flatMap((l) => l.matches || []);
    return allMatches.find(
      (m: any) =>
        (m.home && article.title.toLowerCase().includes(m.home.toLowerCase())) ||
        (m.away && article.title.toLowerCase().includes(m.away.toLowerCase())) ||
        (m.home && matchesTeamKeyword(article.title, m.home))
    );
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-blue-500/30 rounded-2xl p-5 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-mono text-[10px] font-black uppercase">
                2026/27 MATCH ANALYSIS
              </span>
              <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                <Sparkles size={12} /> {lang === 'th' ? 'อัปเดตบทวิเคราะห์และทีเด็ดรายวัน' : 'Daily Match Previews & Tips'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
              <Newspaper className="text-sky-400" size={24} />
              {lang === 'th' ? 'วิเคราะห์บอล ทรรศนะเซียน & Match Centre' : 'Match Analysis & Previews Hub'}
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              {lang === 'th'
                ? 'ค้นหาคู่บอลไทยลีกและลีกดังทั่วโลกได้ทั้งภาษาไทยและอังกฤษ (เช่น กรุงเทพ, ประจวบ, บุรีรัมย์, อาร์เซน่อล)'
                : 'Search Thai League & top European previews in Thai or English.'}
            </p>
          </div>
          <button
            type="button"
            onClick={loadAnalysis}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black transition-all shadow-md whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>{loading ? (lang === 'th' ? 'กำลังโหลด...' : 'Loading...') : (lang === 'th' ? 'รีเฟรชบทวิเคราะห์' : 'Refresh')}</span>
          </button>
        </div>

        {/* Search + League Filter */}
        <div className="mt-4 flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'th' ? 'ค้นหาบทวิเคราะห์ทีม... เช่น กรุงเทพ, ประจวบ, บุรีรัมย์, ลิเวอร์พูล' : 'Search team analysis... e.g. Buriram, Bangkok, Arsenal'}
              className="w-full bg-slate-950/70 border border-blue-500/30 rounded-xl pl-9 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-1 sm:pb-0">
            {[
              { id: 'all', label: lang === 'th' ? 'ทั้งหมด' : 'All' },
              { id: 'ไทยลีก', label: '🇹🇭 ไทยลีก' },
              { id: 'พรีเมียร์', label: '🏴󠁧󠁢󠁥󠁮󠁧󠁿 พรีเมียร์ลีก' },
              { id: 'ลาลีกา', label: '🇪🇸 ลาลีกา' },
              { id: 'กัลโช่', label: '🇮🇹 เซเรียอา' },
              { id: 'บุนเดส', label: '🇩🇪 บุนเดสลีกา' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLeagueFilter(tab.id)}
                className={`px-3 py-2 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition-all border ${
                  leagueFilter === tab.id
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Articles Grid */}
      {loading && filtered.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-36 rounded-2xl bg-white/60 dark:bg-slate-900 animate-pulse border border-blue-500/10" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white/80 dark:bg-slate-900 rounded-2xl border border-blue-500/15 p-10 text-center">
          <Newspaper size={40} className="mx-auto text-slate-400 mb-3 opacity-60" />
          <p className="font-bold text-slate-700 dark:text-slate-200">
            {lang === 'th' ? 'ไม่พบบทวิเคราะห์ที่ตรงกับคำค้น' : 'No analysis articles matched'}
          </p>
          <button
            type="button"
            onClick={() => { setQuery(''); setLeagueFilter('all'); }}
            className="mt-3 px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold"
          >
            {lang === 'th' ? 'แสดงทั้งหมด' : 'Reset Filters'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const matchedLive = findMatchingLiveMatch(item);
            return (
              <article
                key={item.id}
                className="bg-white/85 dark:bg-slate-900 border border-blue-500/20 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:shadow-md hover:border-blue-400 transition-all flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-400 border border-blue-200 dark:border-blue-800/50 truncate max-w-[70%]">
                      <Trophy size={10} /> {item.league || 'Match Preview'}
                    </span>
                    {item.date && (
                      <span className="font-mono text-[10px] font-bold text-slate-400 flex items-center gap-1 shrink-0">
                        <Calendar size={10} /> {item.date}
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-snug">
                    {item.title}
                  </h3>

                  {item.summary && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                      {item.summary}
                    </p>
                  )}

                  {item.pick && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-[11px] font-black text-amber-700 dark:text-amber-400">
                      <Sparkles size={11} />
                      <span>{item.pick}</span>
                      {item.confidence && (
                        <span className="font-mono text-[10px] bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-1.5 rounded">
                          {item.confidence}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenArticle(item)}
                    className="inline-flex items-center gap-1 text-xs font-black text-blue-600 dark:text-sky-400 hover:underline"
                  >
                    <span>{lang === 'th' ? 'อ่านบทวิเคราะห์เต็ม' : 'Read Full Preview'}</span>
                    <ChevronRight size={14} />
                  </button>

                  {matchedLive && onSelectMatchForStats ? (
                    <button
                      type="button"
                      onClick={() => onSelectMatchForStats(matchedLive)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-black transition-colors"
                    >
                      <span>{lang === 'th' ? 'ดูสถิติ & แทงบอล' : 'Stats & Odds'}</span>
                      <ArrowUpRight size={12} />
                    </button>
                  ) : onQuickSearchTeam && item.teams ? (
                    <button
                      type="button"
                      onClick={() => onQuickSearchTeam(item.teams!.split(/vs|VS/i)[0].trim())}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white text-slate-700 dark:text-slate-200 text-[11px] font-bold transition-colors"
                    >
                      <span>{lang === 'th' ? 'ค้นหาคู่นี้' : 'Find Match'}</span>
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Recent Football Highlights Strip (ScoreBat / Public Football Videos API) */}
      {videos.length > 0 && (
        <div className="bg-white/80 dark:bg-slate-900 border border-blue-500/15 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Video size={16} className="text-red-500" />
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                {lang === 'th' ? 'ไฮไลท์ฟุตบอล & คลิปทำประตูล่าสุด' : 'Latest Football Highlights'}
              </h3>
            </div>
            <span className="font-mono text-[10px] font-bold text-slate-400">{videos.length} CLIPS</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
            {videos.slice(0, 8).map((v: any, idx: number) => (
              <a
                key={idx}
                href={v.matchviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-56 shrink-0 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden hover:border-blue-500 transition-all group"
              >
                {v.thumbnail && (
                  <img
                    src={v.thumbnail}
                    alt={v.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-28 object-cover group-hover:scale-105 transition-transform"
                  />
                )}
                <div className="p-2.5 space-y-1">
                  <div className="text-[10px] font-bold text-blue-600 dark:text-sky-400 truncate">
                    {v.competition}
                  </div>
                  <div className="text-xs font-black text-slate-900 dark:text-white line-clamp-1">
                    {v.title}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* ESPN Breaking Sports News Feed */}
      <div className="bg-white/85 dark:bg-slate-900 border border-blue-500/15 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Newspaper size={16} className="text-blue-600 dark:text-sky-400" />
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {lang === 'th' ? 'ข่าวกีฬา ESPN ล่าสุด (ESPN Live News)' : 'ESPN Breaking Sports News'}
            </h3>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
            {[
              { sport: 'soccer', league: 'eng.1', label: 'Premier League' },
              { sport: 'soccer', league: 'esp.1', label: 'La Liga' },
              { sport: 'soccer', league: 'uefa.champions', label: 'UCL' },
              { sport: 'basketball', league: 'nba', label: 'NBA' },
              { sport: 'mma', league: 'ufc', label: 'UFC' },
              { sport: 'racing', league: 'f1', label: 'F1' },
            ].map((topic) => {
              const isSel = espnTopic.league === topic.league;
              return (
                <button
                  key={topic.league}
                  type="button"
                  onClick={() => setEspnTopic(topic)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 border ${
                    isSel
                      ? 'bg-blue-600 text-white border-blue-500'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {topic.label}
                </button>
              );
            })}
          </div>
        </div>

        {loadingEspnNews ? (
          <div className="py-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <RefreshCw size={14} className="animate-spin text-blue-500" />
            <span>{lang === 'th' ? 'กำลังดึงข่าวล่าสุดจาก ESPN...' : 'Loading ESPN news...'}</span>
          </div>
        ) : espnNews.length === 0 ? (
          <div className="py-4 text-center text-xs text-slate-500">
            {lang === 'th' ? 'ยังไม่มีข่าวอัปเดตในหมวดนี้ขณะนี้' : 'No news items available'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {espnNews.slice(0, 8).map((item: any) => (
              <a
                key={item.id}
                href={item.link || '#'}
                target={item.link ? '_blank' : undefined}
                rel={item.link ? 'noopener noreferrer' : undefined}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden hover:border-blue-500 transition-all flex flex-col justify-between group"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.headline}
                    referrerPolicy="no-referrer"
                    className="w-full h-28 object-cover group-hover:scale-105 transition-transform"
                  />
                )}
                <div className="p-3 space-y-1.5 flex-1 flex flex-col justify-between">
                  <div className="text-xs font-black text-slate-900 dark:text-white line-clamp-2 leading-snug">
                    {item.headline}
                  </div>
                  {item.description && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                  <div className="pt-1 flex items-center justify-between text-[10px] font-bold text-blue-600 dark:text-sky-400">
                    <span>ESPN · {espnTopic.label}</span>
                    <ArrowUpRight size={12} />
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Full Article Detail Modal */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 border border-blue-500/25 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl"
          >
            <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-700 to-indigo-800 text-white flex items-start justify-between gap-3">
              <div>
                <div className="text-[10px] font-mono font-black uppercase tracking-wider text-amber-300 mb-1">
                  {selectedArticle.league || 'MATCH ANALYSIS'} {selectedArticle.date ? `• ${selectedArticle.date}` : ''}
                </div>
                <h3 className="text-base sm:text-lg font-black leading-snug">{selectedArticle.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-sm text-slate-700 dark:text-slate-200">
              {loadingDetail ? (
                <div className="py-10 flex flex-col items-center gap-3 text-slate-400">
                  <div className="w-7 h-7 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs font-bold">{lang === 'th' ? 'กำลังดึงบทวิเคราะห์ฉบับเต็ม...' : 'Loading analysis...'}</span>
                </div>
              ) : detailContent && detailContent.paragraphs.length > 0 ? (
                <>
                  {detailContent.verdict && (
                    <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700/50 text-amber-900 dark:text-amber-200 font-bold text-xs sm:text-sm">
                      🎯 {detailContent.verdict}
                    </div>
                  )}
                  <div className="space-y-3 leading-relaxed text-xs sm:text-sm">
                    {detailContent.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <p className="font-semibold">{selectedArticle.summary}</p>
                  {selectedArticle.pick && (
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                      ⭐ ทรรศนะแนะนำ: {selectedArticle.pick}
                    </div>
                  )}
                </div>
              )}

              {/* Tactical Breakdown & Summary Rewrite Actions */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={loadingAiAnalysis}
                    onClick={() => handleRunSmartAnalysis(selectedArticle, 'analyze')}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Sparkles size={13} />
                    <span>{loadingAiAnalysis ? 'กำลังวิเคราะห์...' : 'วิเคราะห์เจาะลึกเพิ่มเติม'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={loadingAiAnalysis}
                    onClick={() => handleRunSmartAnalysis(selectedArticle, 'rewrite')}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold disabled:opacity-50"
                  >
                    เรียบเรียงสรุปกระชับ
                  </button>
                </div>
                {aiAnalysisResult && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-blue-200 dark:border-slate-700 text-xs whitespace-pre-line leading-relaxed text-slate-800 dark:text-slate-200">
                    {aiAnalysisResult}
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
