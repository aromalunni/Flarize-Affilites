'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  BarChart3, Users, FileText, FileCheck, Wallet, DollarSign, Award, 
  Bell, Settings, LogOut, Menu, X, Sun, Moon, AlertTriangle, TrendingUp,
  Clock, CheckCircle, XCircle, RefreshCw, Loader2, ChevronRight, PieChart
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function AdminDashboard() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [stats, setStats] = useState({
    totalAffiliates: 0,
    activeAffiliates: 0,
    pendingApproval: 0,
    pendingKYC: 0,
    highRisk: 0,
    totalLeads: 0,
    newLeads: 0,
    convertedLeads: 0,
    conversionRate: 0,
    totalIncentives: 0,
    pendingWithdrawals: 0,
    pendingWithdrawalAmount: 0,
    totalPaid: 0
  });

  const [recentAffiliates, setRecentAffiliates] = useState<any[]>([]);
  const [recentLeads, setRecentLeads] = useState<any[]>([]);
  const [topAffiliates, setTopAffiliates] = useState<any[]>([]);

  const getToken = () => localStorage.getItem('token');

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    const token = getToken();

    if (!token) {
      router.push('/login');
      return;
    }

    try {
      // Fetch dashboard stats
      const res = await fetch(`${API_URL}/api/admin/dashboard`, {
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
        
        setStats({
          totalAffiliates: data.affiliates?.total || 0,
          activeAffiliates: data.affiliates?.active || 0,
          pendingApproval: data.affiliates?.pending_approval || 0,
          pendingKYC: data.affiliates?.pending_kyc || 0,
          highRisk: data.affiliates?.high_risk || 0,
          totalLeads: data.leads?.total || 0,
          newLeads: data.leads?.new || 0,
          convertedLeads: data.leads?.converted || 0,
          conversionRate: data.leads?.conversion_rate || 0,
          totalIncentives: data.leads?.total_incentives || 0,
          pendingWithdrawals: data.withdrawals?.pending_count || 0,
          pendingWithdrawalAmount: data.withdrawals?.pending_amount || 0,
          totalPaid: data.withdrawals?.total_paid || 0
        });

        setRecentAffiliates(data.recent_affiliates || []);
        setRecentLeads(data.recent_leads || []);
      }

      // Fetch top affiliates
      const topRes = await fetch(`${API_URL}/api/reports/top-affiliates?limit=5`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (topRes.ok) {
        const topData = await topRes.json();
        setTopAffiliates(Array.isArray(topData) ? topData : (topData.items || []));
      }

    } catch (err: any) {
      console.error('Dashboard fetch error:', err);
      setError('Failed to load dashboard data');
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
    
    if (localStorage.getItem('adminDarkMode') === 'true') {
      setDarkMode(true);
    }
    
    fetchDashboardData();
  }, []);

  useEffect(() => {
    localStorage.setItem('adminDarkMode', darkMode.toString());
  }, [darkMode]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 100000) {
      return '₹' + (amount / 100000).toFixed(1) + 'L';
    } else if (amount >= 1000) {
      return '₹' + (amount / 1000).toFixed(0) + 'K';
    }
    return '₹' + amount.toLocaleString();
  };

  const getStatusBadge = (status: string) => {
    const styles: { [key: string]: string } = {
      approved: 'bg-green-100 text-green-700',
      pending: 'bg-yellow-100 text-yellow-700',
      rejected: 'bg-red-100 text-red-700',
      new: 'bg-blue-100 text-blue-700',
      installed: 'bg-green-100 text-green-700',
      contacted: 'bg-purple-100 text-purple-700'
    };
    return styles[status] || 'bg-gray-100 text-gray-700';
  };

  const menuItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard/admin', active: true },
    { icon: Users, label: 'Affiliates', path: '/dashboard/admin/affiliates', badge: stats.pendingApproval },
    { icon: FileText, label: 'Leads', path: '/dashboard/admin/leads', badge: stats.newLeads },
    { icon: FileCheck, label: 'KYC Verification', path: '/dashboard/admin/kyc', badge: stats.pendingKYC },
    { icon: Wallet, label: 'Withdrawals', path: '/dashboard/admin/withdrawals', badge: stats.pendingWithdrawals },
    { icon: DollarSign, label: 'Commissions', path: '/dashboard/admin/commissions' },
    { icon: Award, label: 'Leaderboard', path: '/dashboard/admin/leaderboard' },
    { icon: AlertTriangle, label: 'Risk Management', path: '/dashboard/admin/risk', badge: stats.highRisk },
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
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${theme.bg} flex items-center justify-center`}>
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className={theme.text}>Loading dashboard...</p>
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
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">F</span>
                </div>
                <div>
                  <h1 className={`text-lg font-bold ${theme.text}`}>Flarize</h1>
                  <p className={`text-xs ${theme.textMuted}`}>Admin Panel</p>
                </div>
              </div>
              <button onClick={() => setSidebarOpen(false)} className={theme.textMuted}>
                <X className="w-5 h-5" />
              </button>
            </>
          ) : (
            <button onClick={() => setSidebarOpen(true)} className={theme.textMuted}>
              <Menu className="w-6 h-6" />
            </button>
          )}
        </div>

        {sidebarOpen && (
          <div className={`p-4 border-b ${theme.border}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">A</div>
              <div>
                <p className={`font-semibold text-sm ${theme.text}`}>Super Admin</p>
                <p className={`text-xs ${theme.textMuted}`}>Full Access</p>
              </div>
            </div>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto p-3">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                onClick={() => router.push(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-all text-sm ${
                  item.active 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
                    : `${theme.textMuted} ${theme.hover}`
                } ${!sidebarOpen ? 'justify-center' : ''}`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && (
                  <>
                    <span className="font-medium flex-1 text-left">{item.label}</span>
                    {item.badge && item.badge > 0 && (
                      <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-red-500 text-white">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        <div className={`p-3 border-t ${theme.border}`}>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl ${theme.textMuted} ${theme.hover} ${!sidebarOpen ? 'justify-center' : ''}`}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            {sidebarOpen && <span className="text-sm">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-500/10 ${!sidebarOpen ? 'justify-center' : ''}`}
          >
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
              <h1 className={`text-2xl font-bold ${theme.text}`}>Dashboard</h1>
              <p className={theme.textMuted}>Welcome back! Here's your business overview.</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={fetchDashboardData}
                className={`p-2 rounded-xl ${theme.hover} ${theme.textMuted}`}
                title="Refresh"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="p-6">
          {error && (
            <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center justify-between">
              <span>{error}</span>
              <button onClick={fetchDashboardData} className="underline font-medium">Retry</button>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className={`${theme.card} rounded-xl p-5 border ${theme.border}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Total Affiliates</p>
                  <p className={`text-3xl font-bold ${theme.text}`}>{stats.totalAffiliates}</p>
                  <p className="text-xs text-green-500 mt-1">
                    {stats.activeAffiliates} active
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className={`${theme.card} rounded-xl p-5 border ${theme.border}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Total Leads</p>
                  <p className={`text-3xl font-bold ${theme.text}`}>{stats.totalLeads}</p>
                  <p className="text-xs text-blue-500 mt-1">
                    {stats.newLeads} new today
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>

            <div className={`${theme.card} rounded-xl p-5 border ${theme.border}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Conversion Rate</p>
                  <p className={`text-3xl font-bold ${theme.text}`}>{stats.conversionRate}%</p>
                  <p className="text-xs text-green-500 mt-1">
                    {stats.convertedLeads} converted
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className={`${theme.card} rounded-xl p-5 border ${theme.border}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Total Revenue</p>
                  <p className={`text-3xl font-bold text-green-600`}>{formatCurrency(stats.totalIncentives)}</p>
                  <p className="text-xs text-yellow-500 mt-1">
                    {formatCurrency(stats.pendingWithdrawalAmount)} pending
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Second Row Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className={`${theme.card} rounded-xl p-5 border ${theme.border}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Active Affiliates</p>
                  <p className={`text-3xl font-bold ${theme.text}`}>{stats.activeAffiliates}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className={`${theme.card} rounded-xl p-5 border ${theme.border}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Converted Leads</p>
                  <p className={`text-3xl font-bold ${theme.text}`}>{stats.convertedLeads}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className={`${theme.card} rounded-xl p-5 border ${theme.border}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Pending Payouts</p>
                  <p className={`text-3xl font-bold text-yellow-600`}>{formatCurrency(stats.pendingWithdrawalAmount)}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </div>

            <div className={`${theme.card} rounded-xl p-5 border ${theme.border}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>High Risk Alerts</p>
                  <p className={`text-3xl font-bold text-red-600`}>{stats.highRisk}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Pending Actions */}
          <div className={`${theme.card} rounded-xl border ${theme.border} p-5 mb-6`}>
            <h3 className={`font-semibold ${theme.text} mb-4 flex items-center gap-2`}>
              ⚡ Pending Actions
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                onClick={() => router.push('/dashboard/admin/kyc')}
                className={`p-4 rounded-xl border ${theme.border} ${theme.hover} transition text-left`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <FileCheck className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${theme.text}`}>{stats.pendingKYC}</p>
                    <p className={`text-sm ${theme.textMuted}`}>KYC Verifications</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => router.push('/dashboard/admin/withdrawals')}
                className={`p-4 rounded-xl border ${theme.border} ${theme.hover} transition text-left`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${theme.text}`}>{stats.pendingWithdrawals}</p>
                    <p className={`text-sm ${theme.textMuted}`}>Withdrawal Requests</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => router.push('/dashboard/admin/leads?status=new')}
                className={`p-4 rounded-xl border ${theme.border} ${theme.hover} transition text-left`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${theme.text}`}>{stats.newLeads}</p>
                    <p className={`text-sm ${theme.textMuted}`}>New Leads</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => router.push('/dashboard/admin/risk')}
                className={`p-4 rounded-xl border ${theme.border} ${theme.hover} transition text-left`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${theme.text}`}>{stats.highRisk}</p>
                    <p className={`text-sm ${theme.textMuted}`}>High Risk Alerts</p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Recent Activity & Top Affiliates */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activity */}
            <div className={`${theme.card} rounded-xl border ${theme.border} p-5`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-semibold ${theme.text}`}>📋 Recent Activity</h3>
                <button 
                  onClick={() => router.push('/dashboard/admin/leads')}
                  className="text-sm text-blue-500 hover:underline"
                >
                  View All
                </button>
              </div>
              <div className="space-y-3">
                {recentLeads.length > 0 ? recentLeads.map((lead, index) => (
                  <div key={index} className={`flex items-center gap-3 p-3 rounded-lg ${theme.hover}`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      lead.status === 'installed' ? 'bg-green-100' : 
                      lead.status === 'new' ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                      {lead.status === 'installed' ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : lead.status === 'new' ? (
                        <FileText className="w-5 h-5 text-blue-600" />
                      ) : (
                        <Clock className="w-5 h-5 text-gray-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-medium text-sm ${theme.text} truncate`}>
                        {lead.status === 'new' ? 'New lead' : lead.status === 'installed' ? 'Lead converted' : 'Lead updated'}: {lead.customer}
                      </p>
                      <p className={`text-xs ${theme.textMuted}`}>
                        by {lead.affiliate} • {lead.district}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getStatusBadge(lead.status)}`}>
                      {lead.status}
                    </span>
                  </div>
                )) : (
                  <div className={`text-center py-8 ${theme.textMuted}`}>
                    <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No recent activity</p>
                  </div>
                )}
              </div>
            </div>

            {/* Top Affiliates */}
            <div className={`${theme.card} rounded-xl border ${theme.border} p-5`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-semibold ${theme.text}`}>🏆 Top Affiliates</h3>
                <button 
                  onClick={() => router.push('/dashboard/admin/leaderboard')}
                  className="text-sm text-blue-500 hover:underline"
                >
                  View All
                </button>
              </div>
              <div className="space-y-3">
                {topAffiliates.length > 0 ? topAffiliates.slice(0, 5).map((affiliate, index) => (
                  <div key={index} className={`flex items-center gap-3 p-3 rounded-lg ${theme.hover}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      index === 0 ? 'bg-yellow-100 text-yellow-600' :
                      index === 1 ? 'bg-gray-100 text-gray-600' :
                      index === 2 ? 'bg-amber-100 text-amber-600' :
                      'bg-blue-50 text-blue-600'
                    }`}>
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-medium text-sm ${theme.text} truncate`}>{affiliate.full_name}</p>
                      <p className={`text-xs ${theme.textMuted}`}>{affiliate.district || 'N/A'}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm text-green-600">{formatCurrency(affiliate.total_earnings || 0)}</p>
                      <p className={`text-xs ${theme.textMuted}`}>{affiliate.converted_leads || 0} conversions</p>
                    </div>
                  </div>
                )) : (
                  <div className={`text-center py-8 ${theme.textMuted}`}>
                    <Award className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No affiliate data</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}