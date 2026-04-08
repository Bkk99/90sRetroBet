import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Users, Wallet, Receipt, Trophy, Settings, Bell, Search, ChevronDown, ChevronUp, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import { motion } from 'motion/react';

const AdminDashboard = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const stats = [
    { label: 'สมาชิกทั้งหมด', value: '1,247', change: '+12.5%', icon: '👥', color: 'blue' },
    { label: 'ยอดฝากวันนี้', value: '฿ 285,400', change: '+8.2%', icon: '💰', color: 'green' },
    { label: 'ยอดถอนวันนี้', value: '฿ 124,800', change: '-3.1%', icon: '💸', color: 'red' },
    { label: 'กำไรสุทธิวันนี้', value: '฿ 48,620', change: '+15.7%', icon: '📊', color: 'purple' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-slate-200 font-sans">
      {/* Sidebar (simplified for now) */}
      <nav className="fixed left-0 top-0 bottom-0 w-64 bg-[#111827] border-r border-[#2a3550] z-50">
        <div className="p-6 border-b border-[#2a3550] flex items-center gap-3">
          <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded">90s</span>
          <span className="font-mono text-xl font-bold tracking-widest">RETROBET</span>
        </div>
        <div className="p-4 space-y-1">
          <SidebarItem icon={<LayoutDashboard size={18} />} label="Dashboard" active />
          <SidebarItem icon={<Users size={18} />} label="สมาชิก" badge="1,247" />
          <SidebarItem icon={<Wallet size={18} />} label="ฝาก-ถอน" badge="8" />
          <SidebarItem icon={<Receipt size={18} />} label="บิลเดิมพัน" />
        </div>
      </nav>

      {/* Main Content */}
      <main className="ml-64 p-8">
        {/* Topbar */}
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-sm font-mono tracking-widest text-slate-400">DASHBOARD OVERVIEW</h1>
          <div className="flex items-center gap-4">
            <span className="font-mono text-sm text-slate-500">{time.toLocaleTimeString()}</span>
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center font-bold">A</div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          {stats.map((stat, i) => (
            <div key={i} className="bg-[#1a2236] border border-[#2a3550] rounded-xl p-6 hover:border-blue-500 transition-all">
              <div className="flex justify-between items-start mb-4">
                <span className="text-sm text-slate-400">{stat.label}</span>
                <span className="text-xl">{stat.icon}</span>
              </div>
              <div className="text-3xl font-mono font-bold mb-2">{stat.value}</div>
              <span className={`text-xs font-bold px-2 py-1 rounded ${stat.change.startsWith('+') ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                {stat.change}
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

const SidebarItem = ({ icon, label, active, badge }: any) => (
  <div className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors ${active ? 'bg-blue-900/20 text-blue-400' : 'text-slate-400 hover:bg-[#1f2a42] hover:text-white'}`}>
    {icon}
    <span className="text-sm font-medium">{label}</span>
    {badge && <span className="ml-auto bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full">{badge}</span>}
  </div>
);

export default AdminDashboard;
