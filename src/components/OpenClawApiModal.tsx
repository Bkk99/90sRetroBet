import React, { useState, useEffect } from 'react';
import { Terminal, X, RefreshCw, Check, Copy } from 'lucide-react';

interface OpenClawApiModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang?: 'th' | 'en';
}

export const OpenClawApiModal: React.FC<OpenClawApiModalProps> = ({
  isOpen,
  onClose,
  lang = 'th',
}) => {
  const [openClawData, setOpenClawData] = useState<any>(null);
  const [openClawCategory, setOpenClawCategory] = useState<string>('all');
  const [selectedApiEndpoint, setSelectedApiEndpoint] = useState<any>(null);
  const [apiTestResult, setApiTestResult] = useState<any>(null);
  const [testingApi, setTestingApi] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && !openClawData) {
      fetch('/api/openclaw/directory')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data) {
            setOpenClawData(data);
            if (data.endpoints?.length > 0) {
              setSelectedApiEndpoint(data.endpoints[0]);
            }
          }
        })
        .catch(() => {});
    }
  }, [isOpen, openClawData]);

  const handleTestApi = async (endpoint: any) => {
    if (!endpoint) return;
    setTestingApi(true);
    setApiTestResult(null);
    try {
      let url = endpoint.path;
      if (url.includes(':sportId')) url = url.replace(':sportId', '1');
      if (url.includes(':leagueId')) url = url.replace(':leagueId', '7');
      if (url.includes(':eventId')) url = url.replace(':eventId', '700000');
      if (url.includes(':matchId')) url = url.replace(':matchId', '365_1');
      const method = endpoint.method || 'GET';
      const options: RequestInit = { method };
      if (method === 'POST') {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = JSON.stringify({
          home: 'Arsenal',
          away: 'Chelsea',
          league: 'Premier League',
          mode: 'analyze',
        });
      }
      const res = await fetch(url, options);
      const data = await res.json();
      setApiTestResult({ status: res.status, data });
    } catch (err: any) {
      setApiTestResult({ error: err?.message || 'Request failed' });
    } finally {
      setTestingApi(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[140] flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl text-slate-100">
        <div className="px-5 py-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Terminal size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white truncate">
                  OpenClaw API Directory & Tool Registry
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Backend Admin Only
                </span>
              </div>
              <p className="text-xs text-slate-400 truncate">
                {lang === 'th'
                  ? 'จัดการและทดสอบ Endpoint สำหรับราคาน้ำ สถิติบอลสด และระบบหลังบ้าน'
                  : 'Inspect and test live odds, soccer data, and backend API endpoints.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-2.5 border-b border-slate-800 bg-slate-900/50 flex items-center gap-2 overflow-x-auto scrollbar-hide">
          {[
            { id: 'all', label: lang === 'th' ? 'ทั้งหมด' : 'All' },
            { id: 'odds', label: 'Odds & Books' },
            { id: 'sports', label: '25 Sports' },
            { id: 'soccer', label: 'Football & Live' },
            { id: 'ai', label: 'AI Tactical' },
            { id: 'data', label: '365Scores' },
            { id: 'casino', label: 'Casino & Games' },
            { id: 'system', label: 'Gateway' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setOpenClawCategory(cat.id)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                openClawCategory === cat.id
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-0 divide-y md:divide-y-0 md:divide-x divide-slate-800">
          <div className="md:col-span-5 p-3 overflow-y-auto space-y-2 max-h-[40vh] md:max-h-none">
            {(!openClawData?.endpoints ? [] : openClawData.endpoints)
              .filter((ep: any) => openClawCategory === 'all' || ep.category === openClawCategory)
              .map((ep: any) => {
                const isSelected = selectedApiEndpoint?.id === ep.id;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => {
                      setSelectedApiEndpoint(ep);
                      setApiTestResult(null);
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-slate-800/90 border-emerald-500/60 shadow-md ring-1 ring-emerald-500/30'
                        : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/50 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-black ${
                            ep.method === 'POST'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          }`}
                        >
                          {ep.method}
                        </span>
                        <span className="text-xs font-bold text-white truncate max-w-[200px]">{ep.name}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 uppercase font-mono">{ep.category}</span>
                    </div>
                    <p className="text-[11px] font-mono text-emerald-400/90 truncate">{ep.path}</p>
                    <p className="text-[11px] text-slate-400 line-clamp-1 mt-1">{ep.description}</p>
                  </button>
                );
              })}
          </div>

          <div className="md:col-span-7 p-4 sm:p-5 overflow-y-auto space-y-4">
            {selectedApiEndpoint ? (
              <>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-mono font-black ${
                        selectedApiEndpoint.method === 'POST'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      }`}
                    >
                      {selectedApiEndpoint.method}
                    </span>
                    <h4 className="text-sm font-black text-white">{selectedApiEndpoint.name}</h4>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-300 flex items-center justify-between gap-2">
                    <span className="truncate">{selectedApiEndpoint.path}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(`curl -s "${window.location.origin}${selectedApiEndpoint.path}"`, selectedApiEndpoint.id)}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[10px] font-mono flex items-center gap-1 transition-colors shrink-0"
                    >
                      {copiedId === selectedApiEndpoint.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                      <span>{copiedId === selectedApiEndpoint.id ? 'Copied' : 'curl'}</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-300">{selectedApiEndpoint.description}</p>
                </div>

                <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleTestApi(selectedApiEndpoint)}
                    disabled={testingApi}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <RefreshCw size={13} className={testingApi ? 'animate-spin' : ''} />
                    <span>{lang === 'th' ? 'ทดสอบยิง API ทันที' : 'Execute Live Request'}</span>
                  </button>
                  <span className="text-[10px] text-slate-500 font-mono">OpenClaw Engine v1.0</span>
                </div>

                {apiTestResult && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-300 uppercase tracking-wider">Response Preview:</span>
                      <span className={`font-mono text-[10px] font-bold ${apiTestResult.status === 200 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        HTTP {apiTestResult.status || 'OK'}
                      </span>
                    </div>
                    <pre className="p-3 bg-slate-950 border border-slate-800 rounded-lg font-mono text-[11px] text-emerald-300 max-h-48 overflow-y-auto overflow-x-auto scrollbar-hide">
                      {JSON.stringify(apiTestResult.data || apiTestResult, null, 2)}
                    </pre>
                  </div>
                )}
              </>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs italic">
                {lang === 'th' ? 'เลือก API ทางซ้ายเพื่อดูรายละเอียดและทดสอบ' : 'Select an API from the left panel'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
