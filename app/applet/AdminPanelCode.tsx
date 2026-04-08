import React, { useState, useEffect } from 'react';
import { Shield, X, LayoutDashboard, Users, DollarSign, Trophy, Receipt, Gift, BarChart3, Settings, LogOut, Search, Activity, Edit, Ban, CheckCircle, Eye } from 'lucide-react';
import { toast } from 'sonner';

export function AdminPanel({ onBack, currentUser }: { onBack: () => void, currentUser: any }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [adminAuth, setAdminAuth] = useState(false);
  const [adminPass, setAdminPass] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search and Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [showUserDetails, setShowUserDetails] = useState(false);

  useEffect(() => {
    if (adminAuth) {
      fetchUsers();
    }
  }, [adminAuth]);

  const fetchUsers = () => {
    setLoading(true);
    fetch('/api/admin/users')
      .then(res => res.json())
      .then(data => {
        setUsers(data.users || []);
        setLoading(false);
      })
      .catch(err => {
        console.error("AdminPanel: Fetch error:", err);
        setLoading(false);
      });
  };

  const handleToggleBan = async (userId: number, currentStatus: string) => {
    const newStatus = currentStatus === 'banned' ? 'active' : 'banned';
    try {
      const res = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        toast.success(`เปลี่ยนสถานะผู้ใช้เรียบร้อยแล้ว`);
        setUsers(users.map(u => u.id === userId ? { ...u, status: newStatus } : u));
        if (selectedUser && selectedUser.id === userId) {
          setSelectedUser({ ...selectedUser, status: newStatus });
        }
      } else {
        toast.error('เกิดข้อผิดพลาดในการเปลี่ยนสถานะ');
      }
    } catch (err) {
      toast.error('ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้');
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.phone.includes(searchQuery) || 
      (user.line_id && user.line_id.includes(searchQuery)) ||
      user.id.toString() === searchQuery;
    
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (!adminAuth) {
    return (
      <div className="max-w-md mx-auto mt-20 p-6 bg-slate-800 rounded-xl border border-slate-700 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Shield className="text-red-500" /> ยืนยันตัวตนแอดมิน
          </h2>
          <button onClick={onBack} className="text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">รหัสผ่านแอดมิน</label>
            <input 
              type="password" 
              value={adminPass}
              onChange={(e) => setAdminPass(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-red-500"
              placeholder="กรอกรหัสผ่าน..."
            />
          </div>
          <button 
            onClick={() => {
              if (adminPass === 'Bankk2599++') {
                setAdminAuth(true);
              } else {
                toast.error('รหัสผ่านไม่ถูกต้อง');
              }
            }}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-lg transition-colors"
          >
            เข้าสู่ระบบจัดการ
          </button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'dashboard', label: 'ภาพรวม', icon: <LayoutDashboard size={18} /> },
    { id: 'members', label: 'จัดการสมาชิก', icon: <Users size={18} /> },
    { id: 'finance', label: 'การเงิน (ฝาก-ถอน)', icon: <DollarSign size={18} /> },
    { id: 'matches', label: 'จัดการแข่งขัน', icon: <Trophy size={18} /> },
    { id: 'bets', label: 'รายการเดิมพัน', icon: <Receipt size={18} /> },
    { id: 'promotions', label: 'โปรโมชั่น', icon: <Gift size={18} /> },
    { id: 'reports', label: 'รายงาน', icon: <BarChart3 size={18} /> },
    { id: 'settings', label: 'ตั้งค่าระบบ', icon: <Settings size={18} /> },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-[80vh] bg-slate-900 border border-slate-800 rounded-xl overflow-hidden mt-4 relative">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-slate-800 flex flex-col border-r border-slate-700">
        <div className="p-4 border-b border-slate-700 flex justify-between items-center">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Shield className="text-red-500" size={20} /> Admin Panel
          </h2>
          <button onClick={onBack} className="text-slate-400 hover:text-white md:hidden">
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${activeTab === tab.id ? 'bg-red-600/20 text-red-500 border-r-2 border-red-500' : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'}`}
            >
              {tab.icon}
              <span className="font-medium text-sm">{tab.label}</span>
            </button>
          ))}
        </div>
        <div className="p-4 border-t border-slate-700 hidden md:block">
          <button onClick={onBack} className="w-full flex items-center justify-center gap-2 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm font-medium">
            <LogOut size={16} /> กลับสู่หน้าหลัก
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 bg-slate-900 overflow-y-auto p-4 md:p-6">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-white">ภาพรวมระบบ (Dashboard)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                <div className="text-slate-400 text-sm mb-1">สมาชิกทั้งหมด</div>
                <div className="text-2xl font-bold text-white">{users.length}</div>
              </div>
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                <div className="text-slate-400 text-sm mb-1">ยอดฝากวันนี้</div>
                <div className="text-2xl font-bold text-green-400">0.00 ฿</div>
              </div>
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                <div className="text-slate-400 text-sm mb-1">ยอดถอนวันนี้</div>
                <div className="text-2xl font-bold text-red-400">0.00 ฿</div>
              </div>
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                <div className="text-slate-400 text-sm mb-1">บิลเดิมพันที่เปิดอยู่</div>
                <div className="text-2xl font-bold text-yellow-400">0</div>
              </div>
            </div>
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 h-64 flex items-center justify-center text-slate-500">
              [พื้นที่สำหรับแสดงกราฟแนวโน้ม]
            </div>
          </div>
        )}

        {activeTab === 'members' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h3 className="text-xl font-bold text-white">จัดการสมาชิก</h3>
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-lg py-1.5 px-3 text-sm text-white focus:outline-none focus:border-red-500"
                >
                  <option value="all">สถานะทั้งหมด</option>
                  <option value="active">ปกติ</option>
                  <option value="banned">ระงับการใช้งาน</option>
                </select>
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input 
                    type="text" 
                    placeholder="ค้นหาเบอร์โทร, LINE ID, ID..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-1.5 pl-9 pr-3 text-sm text-white focus:outline-none focus:border-red-500" 
                  />
                </div>
              </div>
            </div>
            
            <div className="overflow-x-auto bg-slate-800 rounded-xl border border-slate-700">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-900/50 text-slate-400 border-b border-slate-700">
                  <tr>
                    <th className="p-4">ID</th>
                    <th className="p-4">เบอร์โทร</th>
                    <th className="p-4">LINE ID</th>
                    <th className="p-4">ระดับ VIP</th>
                    <th className="p-4">เครดิต</th>
                    <th className="p-4">สถานะ</th>
                    <th className="p-4">วันที่สมัคร</th>
                    <th className="p-4 text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {loading ? (
                    <tr><td colSpan={8} className="p-8 text-center text-slate-500">กำลังโหลดข้อมูล...</td></tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr><td colSpan={8} className="p-8 text-center text-slate-500">ไม่พบข้อมูลสมาชิกที่ค้นหา</td></tr>
                  ) : (
                    filteredUsers.map(user => (
                      <tr key={user.id} className="hover:bg-slate-700/30 transition-colors">
                        <td className="p-4 text-slate-400">#{user.id}</td>
                        <td className="p-4 font-medium text-white">{user.phone}</td>
                        <td className="p-4 text-slate-400">{user.line_id || '-'}</td>
                        <td className="p-4">
                          <span className="px-2 py-1 bg-yellow-900/30 text-yellow-500 rounded text-xs font-bold border border-yellow-700/50">
                            {user.vip_tier || 'ทั่วไป'}
                          </span>
                        </td>
                        <td className="p-4 text-green-400 font-bold">{user.credit?.toLocaleString() || 0} ฿</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${user.status === 'banned' ? 'bg-red-900/50 text-red-400 border border-red-800/50' : 'bg-green-900/50 text-green-400 border border-green-800/50'}`}>
                            {user.status === 'banned' ? 'ระงับการใช้งาน' : 'ปกติ'}
                          </span>
                        </td>
                        <td className="p-4 text-slate-400 text-xs">{new Date(user.created_at || Date.now()).toLocaleString('th-TH')}</td>
                        <td className="p-4 text-right">
                          <button 
                            onClick={() => { setSelectedUser(user); setShowUserDetails(true); }}
                            className="p-1.5 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded mr-2 transition-colors"
                            title="ดูข้อมูล"
                          >
                            <Eye size={16} />
                          </button>
                          <button 
                            onClick={() => handleToggleBan(user.id, user.status)}
                            className={`p-1.5 rounded transition-colors ${user.status === 'banned' ? 'bg-green-600/20 hover:bg-green-600/40 text-green-400' : 'bg-red-600/20 hover:bg-red-600/40 text-red-400'}`}
                            title={user.status === 'banned' ? 'ปลดแบน' : 'ระงับการใช้งาน'}
                          >
                            {user.status === 'banned' ? <CheckCircle size={16} /> : <Ban size={16} />}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'finance' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white">การเงิน (ฝาก-ถอน)</h3>
            <div className="flex gap-4 border-b border-slate-700 pb-2">
              <button className="text-red-500 font-medium border-b-2 border-red-500 pb-2 px-2">รอดำเนินการ (0)</button>
              <button className="text-slate-400 hover:text-slate-200 pb-2 px-2">ประวัติทั้งหมด</button>
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 text-center text-slate-500">
              ไม่มีรายการรอดำเนินการ
            </div>
          </div>
        )}

        {['matches', 'bets', 'promotions', 'reports', 'settings'].includes(activeTab) && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white capitalize">{tabs.find(t => t.id === activeTab)?.label}</h3>
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 text-center text-slate-500">
              <div className="mb-2 flex justify-center"><Activity size={32} className="text-slate-600" /></div>
              <p>ระบบกำลังอยู่ระหว่างการพัฒนาในส่วนนี้</p>
              <p className="text-sm mt-2">จะเปิดให้บริการในเวอร์ชั่นถัดไป</p>
            </div>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {showUserDetails && selectedUser && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl border border-slate-700 w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-900/50">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <User size={20} className="text-blue-500" /> รายละเอียดสมาชิก #{selectedUser.id}
              </h3>
              <button onClick={() => setShowUserDetails(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-slate-400 mb-1">เบอร์โทรศัพท์</div>
                    <div className="text-lg font-medium text-white">{selectedUser.phone}</div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-400 mb-1">LINE ID</div>
                    <div className="text-lg font-medium text-white">{selectedUser.line_id || '-'}</div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-400 mb-1">วันที่สมัคร</div>
                    <div className="text-white">{new Date(selectedUser.created_at || Date.now()).toLocaleString('th-TH')}</div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
                    <div className="text-sm text-slate-400 mb-1">เครดิตคงเหลือ</div>
                    <div className="text-2xl font-bold text-green-400">{selectedUser.credit?.toLocaleString() || 0} ฿</div>
                    <button className="mt-3 w-full py-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm font-medium transition-colors">
                      ปรับปรุงเครดิต
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-900 rounded-lg border border-slate-700">
                    <span className="text-sm text-slate-400">สถานะบัญชี</span>
                    <span className={`px-2 py-1 rounded text-xs font-bold ${selectedUser.status === 'banned' ? 'bg-red-900/50 text-red-400' : 'bg-green-900/50 text-green-400'}`}>
                      {selectedUser.status === 'banned' ? 'ระงับการใช้งาน' : 'ปกติ'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="mt-8">
                <h4 className="text-md font-bold text-white mb-3 border-b border-slate-700 pb-2">ประวัติการเข้าสู่ระบบล่าสุด</h4>
                <div className="text-sm text-slate-400 bg-slate-900/50 p-4 rounded-lg border border-slate-800 text-center">
                  ยังไม่มีข้อมูลประวัติการเข้าสู่ระบบ
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-slate-700 bg-slate-900/50 flex justify-end gap-3">
              <button 
                onClick={() => handleToggleBan(selectedUser.id, selectedUser.status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedUser.status === 'banned' ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-red-600 hover:bg-red-700 text-white'}`}
              >
                {selectedUser.status === 'banned' ? 'ปลดแบนบัญชีนี้' : 'ระงับบัญชีนี้'}
              </button>
              <button onClick={() => setShowUserDetails(false)} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium transition-colors">
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
