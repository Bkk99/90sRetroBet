import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  History, ArrowUpRight, ArrowDownLeft, Clock, CheckCircle2, XCircle, 
  AlertCircle, RefreshCw, X, Filter, DollarSign, Wallet, ShieldCheck, ChevronRight
} from 'lucide-react';

export interface UserTransaction {
  id: number;
  user_id: number;
  type: 'deposit' | 'withdrawal';
  amount: number;
  status: 'pending' | 'completed' | 'rejected';
  method?: string;
  bank_details?: string;
  created_at: string;
  updated_at?: string;
}

interface DepositHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: number;
  lang?: 'th' | 'en';
  onOpenDeposit?: () => void;
}

export function DepositHistoryModal({
  isOpen,
  onClose,
  userId,
  lang = 'th',
  onOpenDeposit
}: DepositHistoryModalProps) {
  const [transactions, setTransactions] = useState<UserTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'deposit' | 'withdrawal'>('deposit');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending' | 'rejected'>('all');

  const fetchTransactions = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/user/transactions/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions || []);
      }
    } catch (err) {
      console.error('Failed to load user transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && userId) {
      fetchTransactions();
    }
  }, [isOpen, userId]);

  if (!isOpen) return null;

  const filteredList = transactions.filter(tx => {
    if (filterType !== 'all' && tx.type !== filterType) return false;
    if (statusFilter !== 'all' && tx.status !== statusFilter) return false;
    return true;
  });

  const totalDeposited = transactions
    .filter(tx => tx.type === 'deposit' && tx.status === 'completed')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const pendingCount = transactions.filter(tx => tx.status === 'pending').length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 size={12} />
            {lang === 'th' ? 'สำเร็จ' : 'Completed'}
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 animate-pulse">
            <Clock size={12} />
            {lang === 'th' ? 'กำลังดำเนินการ' : 'Processing'}
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
            <XCircle size={12} />
            {lang === 'th' ? 'ไม่สำเร็จ / ปฏิเสธ' : 'Rejected'}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-500/10 text-slate-500">
            {status}
          </span>
        );
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleString(lang === 'th' ? 'th-TH' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[88vh]"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-blue-900/20 via-slate-900/10 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 flex items-center justify-center text-blue-600 dark:text-sky-400">
              <History size={20} />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                {lang === 'th' ? 'ประวัติการฝากเงินและธุรกรรม' : 'Deposit & Transaction History'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'th' ? 'ตรวจสอบรายการฝากเงิน และสถานะการตรวจสอบเครดิต' : 'View all previous deposit requests and real-time processing statuses'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Quick Stats Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
          <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              {lang === 'th' ? 'ยอดฝากสำเร็จสะสม' : 'Total Deposited'}
            </span>
            <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
              +{totalDeposited.toLocaleString()} ฿
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              {lang === 'th' ? 'รายการรอดำเนินการ' : 'Pending Requests'}
            </span>
            <div className={`text-lg font-black mt-0.5 ${pendingCount > 0 ? 'text-amber-500 animate-pulse' : 'text-slate-400'}`}>
              {pendingCount} {lang === 'th' ? 'รายการ' : 'item(s)'}
            </div>
          </div>
          <div className="hidden sm:flex flex-col justify-center bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
            {onOpenDeposit && (
              <button
                onClick={() => {
                  onClose();
                  onOpenDeposit();
                }}
                className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-xs"
              >
                <Wallet size={14} />
                <span>{lang === 'th' ? 'เติมเงินเพิ่ม' : 'Deposit More'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setFilterType('deposit')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                filterType === 'deposit'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {lang === 'th' ? 'เฉพาะฝากเงิน' : 'Deposits Only'}
            </button>
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                filterType === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {lang === 'th' ? 'ทั้งหมด (ฝาก/ถอน)' : 'All (Dep/With)'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="text-xs font-bold bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              <option value="all">{lang === 'th' ? 'ทุกสถานะ' : 'All Statuses'}</option>
              <option value="completed">{lang === 'th' ? 'สำเร็จ' : 'Completed'}</option>
              <option value="pending">{lang === 'th' ? 'กำลังดำเนินการ' : 'Pending'}</option>
              <option value="rejected">{lang === 'th' ? 'ปฏิเสธ' : 'Rejected'}</option>
            </select>

            <button
              onClick={fetchTransactions}
              disabled={loading}
              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={lang === 'th' ? 'รีเฟรชข้อมูล' : 'Refresh'}
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Transactions List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 scrollbar-hide">
          {loading && transactions.length === 0 ? (
            <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
              <RefreshCw size={24} className="animate-spin text-blue-500" />
              <span className="text-xs font-bold">{lang === 'th' ? 'กำลังโหลดรายการธุรกรรม...' : 'Loading transactions...'}</span>
            </div>
          ) : filteredList.length === 0 ? (
            <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
              <History size={36} className="text-slate-300 dark:text-slate-700" />
              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                {lang === 'th' ? 'ไม่พบรายการประวัติการฝากเงิน' : 'No deposit transaction records found'}
              </p>
              <p className="text-xs text-slate-400">
                {lang === 'th' ? 'คุณสามารถกดเติมเงินเพื่อสร้างรายการใหม่ได้ทันที' : 'Deposit funds to begin placing bets and see records here'}
              </p>
              {onOpenDeposit && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenDeposit();
                  }}
                  className="mt-3 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black shadow-md transition-all"
                >
                  {lang === 'th' ? 'เติมเงินตอนนี้' : 'Make Deposit Now'}
                </button>
              )}
            </div>
          ) : (
            filteredList.map((tx) => {
              const isDeposit = tx.type === 'deposit';
              return (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between gap-3 hover:border-blue-400/40 transition-all shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      isDeposit 
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
                        : 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400'
                    }`}>
                      {isDeposit ? <ArrowUpRight size={20} /> : <ArrowDownLeft size={20} />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-slate-900 dark:text-white">
                          {isDeposit 
                            ? (lang === 'th' ? 'ฝากเงินเข้าระบบ' : 'Deposit Funds') 
                            : (lang === 'th' ? 'ถอนเงิน' : 'Withdrawal')}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">#{tx.id}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        <Clock size={11} />
                        <span>{formatDate(tx.created_at)}</span>
                        {tx.method && (
                          <>
                            <span>•</span>
                            <span className="uppercase font-bold text-[10px] bg-slate-200 dark:bg-slate-700 px-1.5 py-0.2 rounded">
                              {tx.method}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className={`text-base font-black ${
                      isDeposit 
                        ? 'text-emerald-600 dark:text-emerald-400' 
                        : 'text-blue-600 dark:text-blue-400'
                    }`}>
                      {isDeposit ? '+' : '-'}{tx.amount.toLocaleString()} ฿
                    </div>
                    <div className="mt-1">
                      {getStatusBadge(tx.status)}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5 text-[11px]">
            <ShieldCheck size={14} className="text-blue-500" />
            <span>{lang === 'th' ? 'ระบบบันทึกความปลอดภัย SQLite Database' : 'Secured SQLite Transaction Log'}</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold transition-colors"
          >
            {lang === 'th' ? 'ปิดหน้าต่าง' : 'Close'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
