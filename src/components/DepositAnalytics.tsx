import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { DollarSign, Clock, CheckCircle2, XCircle, TrendingUp } from 'lucide-react';

interface DepositAnalyticsProps {
  transactions: any[];
}

export function DepositAnalytics({ transactions }: DepositAnalyticsProps) {
  const depositList = transactions.filter(t => t.type === 'deposit');

  const pendingDeposits = depositList.filter(t => t.status === 'pending');
  const completedDeposits = depositList.filter(t => t.status === 'completed');
  const rejectedDeposits = depositList.filter(t => t.status === 'rejected');

  const pendingVolume = pendingDeposits.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
  const completedVolume = completedDeposits.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
  const rejectedVolume = rejectedDeposits.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
  const totalDepositVolume = pendingVolume + completedVolume + rejectedVolume;

  const chartData = [
    {
      name: 'Completed (สำเร็จ)',
      value: completedVolume,
      count: completedDeposits.length,
      color: '#22c55e'
    },
    {
      name: 'Pending (รอดำเนินการ)',
      value: pendingVolume,
      count: pendingDeposits.length,
      color: '#eab308'
    },
    {
      name: 'Rejected (ปฏิเสธ)',
      value: rejectedVolume,
      count: rejectedDeposits.length,
      color: '#ef4444'
    }
  ].filter(d => d.value > 0 || d.count > 0);

  // If no transactions yet, show placeholder
  const displayData = chartData.length > 0 ? chartData : [
    { name: 'Completed (ตัวอย่าง)', value: 85000, count: 12, color: '#22c55e' },
    { name: 'Pending (ตัวอย่าง)', value: 15000, count: 3, color: '#eab308' }
  ];

  return (
    <div className="bg-white/80 dark:bg-slate-900 rounded-2xl p-6 border border-blue-500/20 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              Deposit Analytics & Volume Breakdown
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            สัดส่วนปริมาณเงินฝาก (Completed vs Pending) เพื่อการตรวจสอบสภาพคล่องทางการเงินแบบเรียลไทม์
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-black px-3 py-1.5 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-sky-400 border border-blue-500/20">
          <TrendingUp size={14} />
          <span>ยอดฝากรวม: {totalDepositVolume > 0 ? totalDepositVolume.toLocaleString() : '100,000'} ฿</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Recharts Pie Chart */}
        <div className="lg:col-span-7 h-[260px] w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={displayData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={4}
                dataKey="value"
              >
                {displayData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <RechartsTooltip
                formatter={(val: any, name: any, item: any) => [
                  `${Number(val).toLocaleString()} ฿ (${item.payload.count} รายการ)`,
                  name
                ]}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconType="circle"
                wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Quick Stat Cards */}
        <div className="lg:col-span-5 space-y-3">
          {/* Completed Card */}
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">ฝากสำเร็จ (Completed)</span>
                <span className="text-[11px] text-slate-500">{completedDeposits.length} รายการ</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                +{completedVolume.toLocaleString()} ฿
              </span>
            </div>
          </div>

          {/* Pending Card */}
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Clock size={18} />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">รอตรวจสอบ (Pending)</span>
                <span className="text-[11px] text-slate-500">{pendingDeposits.length} รายการ</span>
              </div>
            </div>
            <div className="text-right">
              <span className={`text-sm font-black ${pendingDeposits.length > 0 ? 'text-amber-500 animate-pulse' : 'text-slate-400'}`}>
                {pendingVolume.toLocaleString()} ฿
              </span>
            </div>
          </div>

          {/* Rejected Card */}
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <XCircle size={18} />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">ปฏิเสธ (Rejected)</span>
                <span className="text-[11px] text-slate-500">{rejectedDeposits.length} รายการ</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-sm font-black text-rose-600 dark:text-rose-400">
                {rejectedVolume.toLocaleString()} ฿
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
