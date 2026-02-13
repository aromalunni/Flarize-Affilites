'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Award, Search, Loader2, RefreshCw, Users, FileText, FileCheck, Wallet, DollarSign, Bell, PieChart, Settings, LogOut, Menu, X, Sun, Moon, AlertTriangle, BarChart3, Trophy, Medal, Crown, TrendingUp, Target } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function LeaderboardPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [period, setPeriod] = useState('all');

  const getToken = () => localStorage.getItem('token');

  const fetchLeaderboard = async () => {
    setLoading(true);
    setError('');
    const token = getToken();

    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/reports/top-affiliates?limit=50&period=${period}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
        return;
      }

      if (res.ok) {
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.affiliates || data.data || []);
        setLeaderboard(list);
      } else {
        // Fallback: fetch affiliates and sort by leads/earnings
        const affRes = await fetch(`${API_URL}/api/admin/affiliates`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (affRes.ok) {
          const affData = await affRes.json();
          const affList = Array.isArray(affData) ? affData : (affData.affiliates || affData.data || []);
          // Sort by total_earnings or leads count
          const sorted = affList
            .filter((a: any) => a.status === 'approved')
            .sort((a: any, b: any) => (b.total_earnings || 0) - (a.total_earnings || 0));
          setLeaderboard(sorted);
        } else {
          setError('Failed to load leaderboard');
        }
      }
    } catch (err: any) {
      console.error('Fetch error:', err);
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      if (!userData.is_admin) {
        router.push('/dashboard/affiliate');
        return;
      }
    }
    fetchLeaderboard();
  }, [period]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Medal className="w-6 h-6 text-amber-600" />;
    return <span className={`text-lg font-bold ${theme.textMuted}`}>{rank}</span>;
  };

  const getRankBg = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200';
    if (rank === 2) return 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200';
    if (rank === 3) return 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200';
    return '';
  };

  const menuItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard/admin' },
    { icon: Users, label: 'Affiliates', path: '/dashboard/admin/affiliates' },
    { icon: FileText, label: 'Leads', path: '/dashboard/admin/leads' },
    { icon: FileCheck, label: 'KYC Verification', path: '/dashboard/admin/kyc' },
    { icon: Wallet, label: 'Withdrawals', path: '/dashboard/admin/withdrawals' },
    { icon: DollarSign, label: 'Commissions', path: '/dashboard/admin/commissions' },
    { icon: Award, label: 'Leaderboard', path: '/dashboard/admin/leaderboard', active: true },
    { icon: AlertTriangle, label: 'Risk Management', path: '/dashboard/admin/risk' },
    { icon: Bell, label: 'Notifications', path: '/dashboard/admin/notifications' },
    { icon: PieChart, label: 'Reports', path: '/dashboard/admin/reports' },
    { icon: Settings, label: 'Settings', path: '/dashboard/admin/settings' },
  ];

  const theme = {
    bg: darkMode ? 'bg-slate-900' : 'bg-gray-50',
    sidebar: darkMode ? 'bg-slate-800' : 'bg-white',
    card: darkMode ? 'bg-slate-800' : 'bg-white',
    text: darkMode ? 'text-white' : 'text-gray-800',
    textMuted: darkMode ? 'text-slate-400' : 'text-gray-500',
    border: darkMode ? 'border-slate-700' : 'border-gray-200',
    hover: darkMode ? 'hover:bg-slate-700' : 'hover:bg-gray-50',
    input: darkMode ? 'bg-slate-700 border-slate-600' : 'bg-gray-50 border-gray-200',
  };

  useEffect(() => { if (localStorage.getItem('adminDarkMode') === 'true') setDarkMode(true); }, []);
  useEffect(() => { localStorage.setItem('adminDarkMode', darkMode.toString()); }, [darkMode]);
  
  const handleLogout = () => { 
    localStorage.removeItem('token'); 
    localStorage.removeItem('user'); 
    router.push('/login'); 
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${theme.bg} flex items-center justify-center`}>
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className={theme.text}>Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme.bg}`}>
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 ${sidebarOpen ? 'w-64' : 'w-20'} ${theme.sidebar} shadow-xl transition-all duration-300 border-r ${theme.border} flex flex-col`}>
        <div className={`p-4 border-b ${theme.border} flex items-center ${sidebarOpen ? 'justify-between' : 'justify-center'}`}>
          {sidebarOpen ? (
            <>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center"><span className="text-white font-bold text-lg">F</span></div>
                <div><h1 className={`text-lg font-bold ${theme.text}`}>Flarize</h1><p className={`text-xs ${theme.textMuted}`}>Admin Panel</p></div>
              </div>
              <button onClick={() => setSidebarOpen(false)} className={theme.textMuted}><X className="w-5 h-5" /></button>
            </>
          ) : (<button onClick={() => setSidebarOpen(true)} className={theme.textMuted}><Menu className="w-6 h-6" /></button>)}
        </div>

        {sidebarOpen && (
          <div className={`p-4 border-b ${theme.border}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">A</div>
              <div><p className={`font-semibold text-sm ${theme.text}`}>Super Admin</p><p className={`text-xs ${theme.textMuted}`}>Full Access</p></div>
            </div>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto p-3">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button key={index} onClick={() => router.push(item.path)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-all text-sm ${item.active ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : `${theme.textMuted} ${theme.hover}`} ${!sidebarOpen ? 'justify-center' : ''}`}>
                <Icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && <span className="font-medium flex-1 text-left">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className={`p-3 border-t ${theme.border}`}>
          <button onClick={() => setDarkMode(!darkMode)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl ${theme.textMuted} ${theme.hover} ${!sidebarOpen ? 'justify-center' : ''}`}>
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            {sidebarOpen && <span className="text-sm">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
          <button onClick={handleLogout} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-500/10 ${!sidebarOpen ? 'justify-center' : ''}`}>
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`${sidebarOpen ? 'ml-64' : 'ml-20'} transition-all duration-300`}>
        <header className={`${theme.card} shadow-sm p-4 sticky top-0 z-40 border-b ${theme.border}`}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className={`text-2xl font-bold ${theme.text}`}>🏆 Leaderboard</h1>
              <p className={theme.textMuted}>Top performing affiliates</p>
            </div>
            <div className="flex items-center gap-4">
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className={`px-4 py-2 rounded-xl border ${theme.input} ${theme.text} focus:outline-none`}
              >
                <option value="all">All Time</option>
                <option value="month">This Month</option>
                <option value="week">This Week</option>
              </select>
              <button onClick={fetchLeaderboard} className={`p-2 rounded-xl ${theme.hover} ${theme.textMuted}`} title="Refresh">
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="p-6">
          {error && (
            <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center justify-between">
              <span>{error}</span>
              <button onClick={fetchLeaderboard} className="underline font-medium">Retry</button>
            </div>
          )}

          {/* Top 3 Podium */}
          {leaderboard.length >= 3 && (
            <div className="grid grid-cols-3 gap-4 mb-8">
              {/* 2nd Place */}
              <div className={`${theme.card} rounded-2xl p-6 border ${theme.border} text-center mt-8`}>
                <div className="w-16 h-16 mx-auto bg-gradient-to-br from-gray-300 to-gray-400 rounded-full flex items-center justify-center text-white font-bold text-2xl mb-3">
                  {leaderboard[1]?.full_name?.charAt(0) || '2'}
                </div>
                <Medal className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <h3 className={`font-bold ${theme.text}`}>{leaderboard[1]?.full_name || 'N/A'}</h3>
                <p className={`text-sm ${theme.textMuted}`}>{leaderboard[1]?.district || 'N/A'}</p>
                <p className="text-xl font-bold text-green-600 mt-2">{formatCurrency(leaderboard[1]?.total_earnings || 0)}</p>
                <div className="flex justify-center gap-4 mt-3 text-sm">
                  <div>
                    <p className={theme.textMuted}>Leads</p>
                    <p className={`font-bold ${theme.text}`}>{leaderboard[1]?.total_leads || 0}</p>
                  </div>
                  <div>
                    <p className={theme.textMuted}>Converted</p>
                    <p className={`font-bold ${theme.text}`}>{leaderboard[1]?.converted_leads || 0}</p>
                  </div>
                </div>
              </div>

              {/* 1st Place */}
              <div className={`${theme.card} rounded-2xl p-6 border-2 border-yellow-400 text-center bg-gradient-to-b ${darkMode ? 'from-yellow-900/20 to-slate-800' : 'from-yellow-50 to-white'}`}>
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full flex items-center justify-center text-white font-bold text-3xl mb-3 ring-4 ring-yellow-200">
                  {leaderboard[0]?.full_name?.charAt(0) || '1'}
                </div>
                <Crown className="w-10 h-10 text-yellow-500 mx-auto mb-2" />
                <h3 className={`font-bold text-lg ${theme.text}`}>{leaderboard[0]?.full_name || 'N/A'}</h3>
                <p className={`text-sm ${theme.textMuted}`}>{leaderboard[0]?.district || 'N/A'}</p>
                <p className="text-2xl font-bold text-green-600 mt-2">{formatCurrency(leaderboard[0]?.total_earnings || 0)}</p>
                <div className="flex justify-center gap-4 mt-3 text-sm">
                  <div>
                    <p className={theme.textMuted}>Leads</p>
                    <p className={`font-bold ${theme.text}`}>{leaderboard[0]?.total_leads || 0}</p>
                  </div>
                  <div>
                    <p className={theme.textMuted}>Converted</p>
                    <p className={`font-bold ${theme.text}`}>{leaderboard[0]?.converted_leads || 0}</p>
                  </div>
                </div>
              </div>

              {/* 3rd Place */}
              <div className={`${theme.card} rounded-2xl p-6 border ${theme.border} text-center mt-8`}>
                <div className="w-16 h-16 mx-auto bg-gradient-to-br from-amber-500 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-2xl mb-3">
                  {leaderboard[2]?.full_name?.charAt(0) || '3'}
                </div>
                <Medal className="w-8 h-8 text-amber-600 mx-auto mb-2" />
                <h3 className={`font-bold ${theme.text}`}>{leaderboard[2]?.full_name || 'N/A'}</h3>
                <p className={`text-sm ${theme.textMuted}`}>{leaderboard[2]?.district || 'N/A'}</p>
                <p className="text-xl font-bold text-green-600 mt-2">{formatCurrency(leaderboard[2]?.total_earnings || 0)}</p>
                <div className="flex justify-center gap-4 mt-3 text-sm">
                  <div>
                    <p className={theme.textMuted}>Leads</p>
                    <p className={`font-bold ${theme.text}`}>{leaderboard[2]?.total_leads || 0}</p>
                  </div>
                  <div>
                    <p className={theme.textMuted}>Converted</p>
                    <p className={`font-bold ${theme.text}`}>{leaderboard[2]?.converted_leads || 0}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Full Leaderboard Table */}
          <div className={`${theme.card} rounded-xl border ${theme.border} overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={`${darkMode ? 'bg-slate-700' : 'bg-gray-50'}`}>
                  <tr>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Rank</th>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Affiliate</th>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>District</th>
                    <th className={`text-center py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Leads</th>
                    <th className={`text-center py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Conversions</th>
                    <th className={`text-center py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Rate</th>
                    <th className={`text-right py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Earnings</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.length > 0 ? leaderboard.map((affiliate, index) => (
                    <tr key={affiliate.id || index} className={`border-t ${theme.border} ${getRankBg(index + 1)} ${theme.hover}`}>
                      <td className="py-3 px-4">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center">
                          {getRankIcon(index + 1)}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                            index === 0 ? 'bg-gradient-to-br from-yellow-400 to-amber-500' :
                            index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400' :
                            index === 2 ? 'bg-gradient-to-br from-amber-500 to-orange-500' :
                            'bg-gradient-to-br from-blue-500 to-purple-500'
                          }`}>
                            {affiliate.full_name?.charAt(0) || 'A'}
                          </div>
                          <div>
                            <p className={`font-medium ${theme.text}`}>{affiliate.full_name}</p>
                            <p className={`text-xs ${theme.textMuted}`}>{affiliate.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className={`py-3 px-4 ${theme.text}`}>{affiliate.district || 'N/A'}</td>
                      <td className={`py-3 px-4 text-center ${theme.text}`}>
                        <div className="flex items-center justify-center gap-1">
                          <Target className="w-4 h-4 text-blue-500" />
                          {affiliate.total_leads || 0}
                        </div>
                      </td>
                      <td className={`py-3 px-4 text-center ${theme.text}`}>
                        <div className="flex items-center justify-center gap-1">
                          <TrendingUp className="w-4 h-4 text-green-500" />
                          {affiliate.converted_leads || 0}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          (affiliate.conversion_rate || 0) >= 25 ? 'bg-green-100 text-green-700' :
                          (affiliate.conversion_rate || 0) >= 15 ? 'bg-yellow-100 text-yellow-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {(affiliate.conversion_rate || 0).toFixed(1)}%
                        </span>
                      </td>
                      <td className={`py-3 px-4 text-right`}>
                        <p className="font-bold text-green-600">{formatCurrency(affiliate.total_earnings || 0)}</p>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={7} className="py-12 text-center">
                        <Trophy className={`w-12 h-12 mx-auto mb-2 ${theme.textMuted} opacity-50`} />
                        <p className={theme.textMuted}>No affiliates found</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}