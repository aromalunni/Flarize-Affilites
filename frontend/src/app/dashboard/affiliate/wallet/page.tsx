'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  BarChart3, FileText, Wallet as WalletIcon, DollarSign, Clock, Bell, User, 
  HelpCircle, LogOut, Menu, X, Plus, Link2, GraduationCap, Trophy,
  Sun, Moon, TrendingUp, ArrowLeft, CheckCircle, XCircle, Loader2
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function WalletPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [userName, setUserName] = useState('Affiliate');
  const [loading, setLoading] = useState(true);
  
  const [walletBalance, setWalletBalance] = useState(0);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [totalWithdrawn, setTotalWithdrawn] = useState(0);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawLoading, setWithdrawLoading] = useState(false);
  const [withdrawError, setWithdrawError] = useState('');
  const [withdrawSuccess, setWithdrawSuccess] = useState(false);

  const getToken = () => localStorage.getItem('token');

  const fetchWalletData = async () => {
    setLoading(true);
    const token = getToken();

    if (!token) {
      router.push('/');
      return;
    }

    try {
      // Get balance from profile
      const profileRes = await fetch(`${API_URL}/api/affiliates/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (profileRes.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/');
        return;
      }

      if (profileRes.ok) {
        const profile = await profileRes.json();
        setWalletBalance(profile.wallet_balance || 0);
        setTotalEarnings(profile.total_earnings || 0);
        setTotalWithdrawn(profile.total_withdrawn || 0);
      }

      // Get withdrawals
      const wdRes = await fetch(`${API_URL}/api/withdrawals/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (wdRes.ok) {
        const wdData = await wdRes.json();
        setWithdrawals(wdData.items || []);
      }

    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUserName(userData.full_name || userData.email || 'Affiliate');
    if (userData.is_admin) {
      router.push('/dashboard/admin');
      return;
    }
    if (localStorage.getItem('darkMode') === 'true') setDarkMode(true);
    fetchWalletData();
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode.toString());
  }, [darkMode]);

  const handleWithdrawRequest = async () => {
    setWithdrawError('');
    setWithdrawLoading(true);

    const amount = parseFloat(withdrawAmount);
    const token = getToken();

    if (!amount || amount < 1000) {
      setWithdrawError('Minimum withdrawal is ₹1,000');
      setWithdrawLoading(false);
      return;
    }

    if (amount > walletBalance) {
      setWithdrawError('Insufficient balance');
      setWithdrawLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/withdrawals/request?amount=${amount}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        setWithdrawSuccess(true);
        setWithdrawAmount('');
        setTimeout(() => {
          setShowWithdrawModal(false);
          setWithdrawSuccess(false);
          fetchWalletData();
        }, 2000);
      } else {
        const data = await res.json();
        setWithdrawError(data.detail || 'Failed to submit withdrawal');
      }
    } catch (err) {
      setWithdrawError('Network error');
    } finally {
      setWithdrawLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-blue-100 text-blue-800',
      paid: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const menuItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard/affiliate' },
    { icon: Plus, label: 'Submit Lead', path: '/dashboard/affiliate/submit-lead' },
    { icon: FileText, label: 'My Leads', path: '/dashboard/affiliate/my-leads' },
    { icon: Clock, label: 'Follow-ups', path: '/dashboard/affiliate/follow-ups' },
    { icon: WalletIcon, label: 'Wallet', path: '/dashboard/affiliate/wallet', active: true },
    { icon: Link2, label: 'Referral Center', path: '/dashboard/affiliate/referral' },
    { icon: DollarSign, label: 'Incentives', path: '/dashboard/affiliate/incentives' },
    { icon: GraduationCap, label: 'Training', path: '/dashboard/affiliate/training' },
    { icon: Trophy, label: 'Leaderboard', path: '/dashboard/affiliate/leaderboard' },
    { icon: Bell, label: 'Notifications', path: '/dashboard/affiliate/notifications' },
    { icon: User, label: 'Profile', path: '/dashboard/affiliate/profile' },
    { icon: HelpCircle, label: 'Help & Support', path: '/dashboard/affiliate/help' },
  ];

  const theme = {
    bg: darkMode ? 'bg-[#0f172a]' : 'bg-[#FFFDF7]',
    sidebar: darkMode ? 'bg-[#1e293b]' : 'bg-white',
    card: darkMode ? 'bg-[#1e293b]' : 'bg-white',
    text: darkMode ? 'text-white' : 'text-gray-800',
    textMuted: darkMode ? 'text-gray-400' : 'text-gray-500',
    border: darkMode ? 'border-gray-700' : 'border-gray-200',
    hover: darkMode ? 'hover:bg-gray-700' : 'hover:bg-[#FFF8E7]',
    input: darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800',
    menuActive: 'bg-[#EFAC35] text-white',
    menuInactive: darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-[#FFF8E7]',
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${theme.bg} flex items-center justify-center`}>
        <Loader2 className="w-8 h-8 animate-spin text-[#EFAC35]" />
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme.bg}`}>
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 ${theme.sidebar} shadow-xl transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#EFAC35] rounded-xl flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <span className={`text-xl font-bold ${theme.text}`}>Flarize</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <X className={`w-6 h-6 ${theme.text}`} />
          </button>
        </div>

        <nav className="p-4 space-y-1">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={() => router.push(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition ${
                item.active ? theme.menuActive : theme.menuInactive
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="absolute bottom-4 left-4 right-4 space-y-2">
          <button onClick={() => setDarkMode(!darkMode)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl ${theme.menuInactive}`}>
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            <span className="font-medium">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-50">
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:ml-64">
        <header className={`${theme.card} shadow-sm p-4 sticky top-0 z-40 flex items-center justify-between`}>
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden">
              <Menu className={`w-6 h-6 ${theme.text}`} />
            </button>
            <button onClick={() => router.push('/dashboard/affiliate')} className={`flex items-center gap-2 ${theme.textMuted} hover:${theme.text}`}>
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
          </div>
          <h1 className={`text-xl font-bold ${theme.text}`}>Wallet</h1>
          <div className="w-20"></div>
        </header>

        <main className="p-4 lg:p-6">
          {/* Balance Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-gradient-to-br from-[#EFAC35] to-orange-500 rounded-2xl p-6 text-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <WalletIcon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-white/80 text-sm">Available Balance</p>
                  <p className="text-3xl font-bold">₹{walletBalance.toLocaleString()}</p>
                </div>
              </div>
              <button 
                onClick={() => setShowWithdrawModal(true)}
                className="w-full py-3 bg-white/20 rounded-xl font-semibold hover:bg-white/30 transition"
              >
                Withdraw Funds
              </button>
            </div>

            <div className={`${theme.card} rounded-2xl p-6 border ${theme.border}`}>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className={`${theme.textMuted} text-sm`}>Total Earnings</p>
                  <p className={`text-2xl font-bold text-green-600`}>₹{totalEarnings.toLocaleString()}</p>
                </div>
              </div>
            </div>

            <div className={`${theme.card} rounded-2xl p-6 border ${theme.border}`}>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className={`${theme.textMuted} text-sm`}>Total Withdrawn</p>
                  <p className={`text-2xl font-bold text-blue-600`}>₹{totalWithdrawn.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Withdrawals History */}
          <div className={`${theme.card} rounded-2xl border ${theme.border} p-6`}>
            <h2 className={`text-lg font-bold ${theme.text} mb-4`}>Withdrawal History</h2>
            
            {withdrawals.length > 0 ? (
              <div className="space-y-3">
                {withdrawals.map((wd, index) => (
                  <div key={index} className={`flex items-center justify-between p-4 rounded-xl ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${wd.status === 'paid' ? 'bg-green-100' : wd.status === 'pending' ? 'bg-yellow-100' : 'bg-red-100'}`}>
                        {wd.status === 'paid' ? <CheckCircle className="w-5 h-5 text-green-600" /> : 
                         wd.status === 'pending' ? <Clock className="w-5 h-5 text-yellow-600" /> :
                         <XCircle className="w-5 h-5 text-red-600" />}
                      </div>
                      <div>
                        <p className={`font-semibold ${theme.text}`}>₹{wd.amount?.toLocaleString()}</p>
                        <p className={`text-sm ${theme.textMuted}`}>{wd.withdrawal_id} • {new Date(wd.requested_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(wd.status)}`}>
                      {wd.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className={`text-center py-12 ${theme.textMuted}`}>
                <WalletIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">No withdrawals yet</p>
                <p className="text-sm mt-1">Your withdrawal history will appear here</p>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className={`${theme.card} rounded-2xl p-6 max-w-md w-full border ${theme.border}`}>
            {withdrawSuccess ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h3 className={`text-xl font-bold ${theme.text} mb-2`}>Request Submitted!</h3>
                <p className={theme.textMuted}>Your withdrawal request is being processed.</p>
              </div>
            ) : (
              <>
                <h3 className={`text-xl font-bold ${theme.text} mb-4`}>Withdraw Funds</h3>
                <p className={`${theme.textMuted} mb-4`}>Available: ₹{walletBalance.toLocaleString()}</p>
                
                {withdrawError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                    {withdrawError}
                  </div>
                )}

                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="Enter amount (min ₹1,000)"
                  className={`w-full p-3 rounded-xl border ${theme.input} mb-4 focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                />

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowWithdrawModal(false)}
                    className={`flex-1 py-3 rounded-xl border ${theme.border} ${theme.text} font-medium`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleWithdrawRequest}
                    disabled={withdrawLoading}
                    className="flex-1 py-3 bg-[#EFAC35] text-white rounded-xl font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {withdrawLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                    {withdrawLoading ? 'Processing...' : 'Withdraw'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
    </div>
  );
}
