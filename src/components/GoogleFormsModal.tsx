import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ClipboardList, ExternalLink, RefreshCw, CheckCircle2, 
  Copy, X, Sparkles, Send, BarChart2, Star, MessageSquare, LogIn 
} from 'lucide-react';
import { 
  googleSignIn, 
  getAccessToken, 
  createBettingSurveyForm, 
  getFormDetails, 
  getFormResponses, 
  GoogleFormResponseData, 
  GoogleFormAnswersResponse 
} from '../services/googleAuth';
import { toast } from 'sonner';

interface GoogleFormsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang?: 'th' | 'en';
}

export function GoogleFormsModal({ isOpen, onClose, lang = 'th' }: GoogleFormsModalProps) {
  const [token, setToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [creating, setCreating] = useState(false);
  const [fetchingResponses, setFetchingResponses] = useState(false);
  const [formTitle, setFormTitle] = useState('แบบสำรวจความพึงพอใจและทายผลบอล UFABET 2027');
  const [currentForm, setCurrentForm] = useState<GoogleFormResponseData | null>(() => {
    try {
      const saved = localStorage.getItem('ufabet_google_form');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [responses, setResponses] = useState<GoogleFormAnswersResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'preview' | 'responses'>('overview');

  useEffect(() => {
    if (isOpen) {
      getAccessToken().then(tok => {
        if (tok) setToken(tok);
      });
    }
  }, [isOpen]);

  const handleSignIn = async () => {
    try {
      setIsSigningIn(true);
      const res = await googleSignIn();
      if (res?.accessToken) {
        setToken(res.accessToken);
        toast.success(lang === 'th' ? 'เชื่อมต่อ Google สำเร็จ' : 'Connected to Google');
      }
    } catch (err: any) {
      toast.error(err.message || (lang === 'th' ? 'เชื่อมต่อ Google ไม่สำเร็จ' : 'Failed to connect Google'));
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleCreateForm = async () => {
    if (!token) {
      await handleSignIn();
      return;
    }

    try {
      setCreating(true);
      const newForm = await createBettingSurveyForm(token, formTitle);
      setCurrentForm(newForm);
      try {
        localStorage.setItem('ufabet_google_form', JSON.stringify(newForm));
      } catch (e) {
        console.error(e);
      }
      toast.success(lang === 'th' ? 'สร้าง Google Forms สำเร็จเรียบร้อย!' : 'Google Form created successfully!');
      setActiveTab('preview');
    } catch (err: any) {
      toast.error(err.message || (lang === 'th' ? 'ไม่สามารถสร้าง Google Forms ได้' : 'Failed to create Google Form'));
    } finally {
      setCreating(false);
    }
  };

  const handleFetchResponses = async () => {
    if (!token || !currentForm) return;
    try {
      setFetchingResponses(true);
      const resData = await getFormResponses(token, currentForm.formId);
      setResponses(resData);
      toast.success(lang === 'th' ? `อัปเดตข้อมูล ${resData.totalResponses ?? 0} คำตอบเรียบร้อย` : `Fetched ${resData.totalResponses ?? 0} responses`);
    } catch (err: any) {
      toast.error(err.message || (lang === 'th' ? 'ไม่สามารถดึงข้อมูลคำตอบได้' : 'Failed to load responses'));
    } finally {
      setFetchingResponses(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-blue-500/20 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-blue-600/10 via-sky-500/5 to-transparent">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-md">
              <ClipboardList size={18} />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                Google Forms Survey & Predictions
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300 font-bold">API v1</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'th' ? 'สร้างแบบประเมินและทายผลบอลผ่าน Google Forms API อัตโนมัติ' : 'Create feedback & prediction surveys via Google Forms'}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-2 px-5 py-2.5 bg-slate-50 dark:bg-slate-950/50 border-b border-slate-200/60 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              activeTab === 'overview' 
                ? 'bg-blue-600 text-white shadow-xs' 
                : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
            }`}
          >
            {lang === 'th' ? 'จัดการแบบฟอร์ม' : 'Form Setup'}
          </button>
          {currentForm && (
            <>
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  activeTab === 'preview' 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                {lang === 'th' ? 'พรีวิวฟอร์มสด' : 'Live Preview'}
              </button>
              <button
                onClick={() => {
                  setActiveTab('responses');
                  if (!responses) handleFetchResponses();
                }}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                  activeTab === 'responses' 
                    ? 'bg-blue-600 text-white shadow-xs' 
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                <span>{lang === 'th' ? 'สรุปคำตอบ' : 'Responses'}</span>
                {responses?.totalResponses !== undefined && (
                  <span className="font-mono text-[10px] bg-white/20 dark:bg-slate-700 px-1.5 py-0.2 rounded-full">
                    {responses.totalResponses}
                  </span>
                )}
              </button>
            </>
          )}
        </div>

        {/* Content Body */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {/* Google Auth Status Card */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className={`w-3 h-3 rounded-full ${token ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {token ? (lang === 'th' ? 'เชื่อมต่อ Google Workspace แล้ว' : 'Connected to Google Workspace') : (lang === 'th' ? 'ยังไม่ได้เชื่อมต่อ Google Account' : 'Not Connected to Google')}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {token ? (lang === 'th' ? 'พร้อมสร้างและรับคำตอบผ่าน Google Forms API' : 'Ready to create and read Google Forms') : (lang === 'th' ? 'คลิกปุ่มเพื่อเชื่อมต่อและให้สิทธิ์ Google Forms' : 'Sign in with Google to grant form permissions')}
                    </div>
                  </div>
                </div>
                {!token && (
                  <button
                    onClick={handleSignIn}
                    disabled={isSigningIn}
                    className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-black transition-all flex items-center gap-1.5 shadow-xs"
                  >
                    {isSigningIn ? <RefreshCw size={13} className="animate-spin" /> : <LogIn size={13} />}
                    <span>{lang === 'th' ? 'เชื่อมต่อ Google' : 'Connect Google'}</span>
                  </button>
                )}
              </div>

              {/* Form Creation Box */}
              <div className="p-4 rounded-xl border border-blue-500/20 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-3">
                <label className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Sparkles size={13} className="text-amber-500" />
                  {lang === 'th' ? 'หัวข้อแบบสำรวจ Google Forms:' : 'Survey Title:'}
                </label>
                <input 
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="แบบสำรวจความพึงพอใจและทายผลบอล UFABET 2027"
                  className="w-full px-3 py-2 text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
                  <p className="font-bold text-slate-700 dark:text-slate-300">{lang === 'th' ? 'คำถามที่จะถูกสร้างให้อัตโนมัติ:' : 'Automated questions generated:'}</p>
                  <ul className="list-disc pl-5 space-y-0.5">
                    <li>{lang === 'th' ? 'ระดับความพึงพอใจต่อหน้าตาและราคาบอล (1 - 5 ดาว)' : 'Satisfaction scale rating (1 - 5 stars)'}</li>
                    <li>{lang === 'th' ? 'ประเภทราคาที่ชื่นชอบ (HDP, O/U, ลูกเตะมุม, ใบเหลือง-แดง, มิกพาร์เลย์)' : 'Preferred betting market type (HDP, O/U, Corners, Cards, Parlay)'}</li>
                    <li>{lang === 'th' ? 'ลีกฟุตบอลที่ต้องการให้เปิดราคาไวที่สุด (พรีเมียร์ลีก, ลาลีกา, ไทยลีก ฯลฯ)' : 'Preferred soccer leagues'}</li>
                    <li>{lang === 'th' ? 'ข้อเสนอแนะเพิ่มเติมเพื่อพัฒนาการบริการ' : 'Additional member suggestions and feedback'}</li>
                  </ul>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={handleCreateForm}
                    disabled={creating}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg text-xs font-black shadow-md transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
                  >
                    {creating ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                    <span>{creating ? (lang === 'th' ? 'กำลังสร้าง Google Form...' : 'Creating...') : (lang === 'th' ? 'กดสร้าง Google Form ทันที' : 'Create Google Form Now')}</span>
                  </button>
                </div>
              </div>

              {/* Current Active Form Info */}
              {currentForm && (
                <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="text-emerald-600" />
                      {lang === 'th' ? 'ฟอร์มที่สร้างล่าสุด:' : 'Active Google Form:'}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">ID: {currentForm.formId}</span>
                  </div>

                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{currentForm.info?.title}</p>

                  <div className="flex items-center gap-2 pt-1 flex-wrap">
                    <a 
                      href={currentForm.responderUri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs"
                    >
                      <ExternalLink size={12} />
                      <span>{lang === 'th' ? 'เปิดทำแบบสอบถาม' : 'Open Survey Form'}</span>
                    </a>

                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(currentForm.responderUri);
                        toast.success(lang === 'th' ? 'คัดลอกลิงก์ Google Forms แล้ว' : 'Form link copied');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold hover:bg-slate-50 transition-all"
                    >
                      <Copy size={12} />
                      <span>{lang === 'th' ? 'คัดลอกลิงก์' : 'Copy Link'}</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('preview')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold hover:bg-slate-50 transition-all"
                    >
                      <span>{lang === 'th' ? 'ดูพรีวิวในแอป' : 'View Preview'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'preview' && currentForm && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>{currentForm.info?.title}</span>
                <a 
                  href={currentForm.responderUri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-sky-400 hover:underline flex items-center gap-1"
                >
                  <ExternalLink size={12} />
                  <span>{lang === 'th' ? 'เปิดในแท็บใหม่' : 'Open in new tab'}</span>
                </a>
              </div>
              <div className="w-full h-[450px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner bg-slate-100 dark:bg-slate-950">
                <iframe 
                  src={currentForm.responderUri}
                  title="Google Form Survey"
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          )}

          {activeTab === 'responses' && currentForm && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-slate-900 dark:text-white">
                    {lang === 'th' ? 'สรุปผลการตอบแบบสอบถาม' : 'Survey Submissions'}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    {lang === 'th' ? `พบทั้งหมด ${responses?.totalResponses ?? 0} การตอบกลับ` : `Total ${responses?.totalResponses ?? 0} responses`}
                  </p>
                </div>
                <button
                  onClick={handleFetchResponses}
                  disabled={fetchingResponses}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all"
                >
                  <RefreshCw size={12} className={fetchingResponses ? 'animate-spin' : ''} />
                  <span>{lang === 'th' ? 'รีเฟรชคำตอบ' : 'Refresh'}</span>
                </button>
              </div>

              {(!responses || !responses.responses || responses.responses.length === 0) ? (
                <div className="py-12 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  <MessageSquare size={36} className="mx-auto mb-2 opacity-40 text-blue-500" />
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                    {lang === 'th' ? 'ยังไม่มีผู้ส่งคำตอบแบบฟอร์ม' : 'No responses submitted yet'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {lang === 'th' ? 'แชร์ลิงก์ Google Form ด้านบนให้สมาชิกทำแบบสำรวจ' : 'Share the form link to start collecting survey responses'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {responses.responses.map((resp, i) => (
                    <div key={resp.responseId || i} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-mono font-bold">#{i + 1} - Response ID: {resp.responseId.slice(0, 8)}...</span>
                        <span>{new Date(resp.lastSubmittedTime || resp.createTime).toLocaleString()}</span>
                      </div>
                      <div className="space-y-1.5">
                        {resp.answers && Object.entries(resp.answers).map(([qId, ans]: [string, any]) => (
                          <div key={qId} className="text-xs">
                            <span className="font-bold text-slate-700 dark:text-slate-300">
                              {ans?.textAnswers?.answers?.map((a: any) => a.value).join(', ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 flex items-center justify-between text-[11px] text-slate-500">
          <span>Powered by Google Forms API</span>
          <button 
            onClick={onClose}
            className="px-3.5 py-1 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-800 dark:text-slate-200 rounded-lg font-bold"
          >
            {lang === 'th' ? 'ปิดหน้าต่าง' : 'Close'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
