'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PieChart, Loader2, RefreshCw, Users, FileText, FileCheck, Wallet, DollarSign, Award, Bell, Settings, LogOut, Menu, X, Sun, Moon, AlertTriangle, BarChart3, TrendingUp, TrendingDown, Calendar, Download, MapPin, Target } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function ReportsPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('month');
  
  const [reportData, setReportData] = useState<any>({
    overview: { totalAffiliates: 0, totalLeads: 0, conversions: 0, revenue: 0 },
    districtPerformance: [],
    topAffiliates: [],
    leadsByStatus: [],
    monthlyTrend: []
  });

  const getToken = () => localStorage.getItem('token');

  const fetchReports = async () => {
    setLoading(true);
    setError('');
    const token = getToken();

    if (!token) {
      router.push('/login');
      return;
    }

    try {
      // Fetch overview
      const dashRes = await fetch(`${API_URL}/api/admin/dashboard`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (dashRes.status === 401 || dashRes.status === 403) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
        return;
      }

      let overview = { totalAffiliates: 0, totalLeads: 0, conversions: 0, revenue: 0 };
      if (dashRes.ok) {
        const dashData = await dashRes.json();
        overview = {
          totalAffiliates: dashData.affiliates?.total || 0,
          totalLeads: dashData.leads?.total || 0,
          conversions: dashData.leads?.converted || 0,
          revenue: dashData.leads?.total_incentives || 0
        };
      }

      // Fetch affiliates for district breakdown
      const affRes = await fetch(`${API_URL}/api/admin/affiliates`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      let districtPerformance: any[] = [];
      let topAffiliates: any[] = [];
      
      if (affRes.ok) {
        const affData = await affRes.json();
        const affList = Array.isArray(affData) ? affData : (affData.affiliates || affData.data || []);
        
        // Group by district
        const districtMap: { [key: string]: { leads: number, conversions: number, affiliates: number } } = {};
        affList.forEach((a: any) => {
          const district = a.district || 'Unknown';
          if (!districtMap[district]) {
            districtMap[district] = { leads: 0, conversions: 0, affiliates: 0 };
          }
          districtMap[district].affiliates += 1;
          districtMap[district].leads += a.total_leads || 0;
          districtMap[district].conversions += a.converted_leads || 0;
        });
        
        districtPerformance = Object.entries(districtMap)
          .map(([district, data]) => ({
            district,
            ...data,
            rate: data.leads > 0 ? ((data.conversions / data.leads) * 100).toFixed(1) : 0
          }))
          .sort((a, b) => b.leads - a.leads)
          .slice(0, 10);

        // Top affiliates
        topAffiliates = affList
          .filter((a: any) => a.status === 'approved')
          .sort((a: any, b: any) => (b.total_earnings || 0) - (a.total_earnings || 0))
          .slice(0, 10);
      }

      // Fetch leads for status breakdown
      const leadsRes = await fetch(`${API_URL}/api/admin/leads`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      let leadsByStatus: any[] = [];
      if (leadsRes.ok) {
        const leadsData = await leadsRes.json();
        const leadsList = Array.isArray(leadsData) ? leadsData : (leadsData.leads || leadsData.data || []);
        
        const statusMap: { [key: string]: number } = {};
        leadsList.forEach((l: any) => {
          const status = l.status || 'unknown';
          statusMap[status] = (statusMap[status] || 0) + 1;
        });
        
        leadsByStatus = Object.entries(statusMap).map(([status, count]) => ({ status, count }));
      }

      setReportData({
        overview,
        districtPerformance,
        topAffiliates,
        leadsByStatus,
        monthlyTrend: []
      });

    } catch (err: any) {
      console.error('Fetch error:', err);
      setError('Failed to load reports');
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
    fetchReports();
  }, [period]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'installed': case 'converted': return 'bg-green-500';
      case 'new': return 'bg-blue-500';
      case 'contacted': case 'in_progress': return 'bg-yellow-500';
      case 'site_visit': case 'quoted': return 'bg-purple-500';
      case 'rejected': case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const menuItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard/admin' },
    { icon: Users, label: 'Affiliates', path: '/dashboard/admin/affiliates' },
    { icon: FileText, label: 'Leads', path: '/dashboard/admin/leads' },
    { icon: FileCheck, label: 'KYC Verification', path: '/dashboard/admin/kyc' },
    { icon: Wallet, label: 'Withdrawals', path: '/dashboard/admin/withdrawals' },
    { icon: DollarSign, label: 'Commissions', path: '/dashboard/admin/commissions' },
    { icon: Award, label: 'Leaderboard', path: '/dashboard/admin/leaderboard' },
    { icon: AlertTriangle, label: 'Risk Management', path: '/dashboard/admin/risk' },
    { icon: Bell, label: 'Notifications', path: '/dashboard/admin/notifications' },
    { icon: PieChart, label: 'Reports', path: '/dashboard/admin/reports', active: true },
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
          <p className={theme.text}>Loading reports...</p>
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
              <h1 className={`text-2xl font-bold ${theme.text}`}>📊 Reports & Analytics</h1>
              <p className={theme.textMuted}>Comprehensive business insights</p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className={`px-4 py-2 rounded-xl border ${theme.input} ${theme.text} focus:outline-none`}
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="quarter">This Quarter</option>
                <option value="year">This Year</option>
                <option value="all">All Time</option>
              </select>
              <button onClick={fetchReports} className={`p-2 rounded-xl ${theme.hover} ${theme.textMuted}`} title="Refresh">
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="p-6">
          {error && (
            <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center justify-between">
              <span>{error}</span>
              <button onClick={fetchReports} className="underline font-medium">Retry</button>
            </div>
          )}

          {/* Overview Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className={`${theme.card} rounded-xl p-5 border ${theme.border}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Total Affiliates</p>
                  <p className={`text-3xl font-bold ${theme.text}`}>{reportData.overview.totalAffiliates}</p>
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
                  <p className={`text-3xl font-bold ${theme.text}`}>{reportData.overview.totalLeads}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>
            <div className={`${theme.card} rounded-xl p-5 border ${theme.border}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Conversions</p>
                  <p className={`text-3xl font-bold ${theme.text}`}>{reportData.overview.conversions}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                  <Target className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>
            <div className={`${theme.card} rounded-xl p-5 border ${theme.border}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Total Revenue</p>
                  <p className={`text-3xl font-bold text-green-600`}>{formatCurrency(reportData.overview.revenue)}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Lead Status Distribution */}
            <div className={`${theme.card} rounded-xl border ${theme.border} p-6`}>
              <h2 className={`text-lg font-bold ${theme.text} mb-4`}>📈 Lead Status Distribution</h2>
              {reportData.leadsByStatus.length > 0 ? (
                <div className="space-y-3">
                  {reportData.leadsByStatus.map((item: any, index: number) => {
                    const total = reportData.leadsByStatus.reduce((sum: number, i: any) => sum + i.count, 0);
                    const percentage = total > 0 ? ((item.count / total) * 100).toFixed(1) : 0;
                    return (
                      <div key={index}>
                        <div className="flex justify-between mb-1">
                          <span className={`text-sm capitalize ${theme.text}`}>{item.status.replace('_', ' ')}</span>
                          <span className={`text-sm ${theme.textMuted}`}>{item.count} ({percentage}%)</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div 
                            className={`h-2.5 rounded-full ${getStatusColor(item.status)}`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className={`text-center py-8 ${theme.textMuted}`}>
                  <PieChart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No lead data available</p>
                </div>
              )}
            </div>

            {/* Top Affiliates */}
            <div className={`${theme.card} rounded-xl border ${theme.border} p-6`}>
              <div className="flex items-center justify-between mb-4">
                <h2 className={`text-lg font-bold ${theme.text}`}>🏆 Top Performers</h2>
                <button 
                  onClick={() => router.push('/dashboard/admin/leaderboard')}
                  className="text-sm text-blue-500 hover:underline"
                >
                  View All
                </button>
              </div>
              {reportData.topAffiliates.length > 0 ? (
                <div className="space-y-3">
                  {reportData.topAffiliates.slice(0, 5).map((affiliate: any, index: number) => (
                    <div key={affiliate.id || index} className={`flex items-center gap-3 p-2 rounded-lg ${theme.hover}`}>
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
                        <p className={`text-xs ${theme.textMuted}`}>{affiliate.converted_leads || 0} sales</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={`text-center py-8 ${theme.textMuted}`}>
                  <Award className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No affiliate data available</p>
                </div>
              )}
            </div>
          </div>

          {/* District Performance */}
          <div className={`${theme.card} rounded-xl border ${theme.border} p-6`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-lg font-bold ${theme.text}`}>📍 District Performance</h2>
            </div>
            {reportData.districtPerformance.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className={`border-b ${theme.border}`}>
                      <th className={`text-left py-3 px-4 font-medium ${theme.textMuted}`}>District</th>
                      <th className={`text-center py-3 px-4 font-medium ${theme.textMuted}`}>Affiliates</th>
                      <th className={`text-center py-3 px-4 font-medium ${theme.textMuted}`}>Leads</th>
                      <th className={`text-center py-3 px-4 font-medium ${theme.textMuted}`}>Conversions</th>
                      <th className={`text-center py-3 px-4 font-medium ${theme.textMuted}`}>Conv. Rate</th>
                      <th className={`text-right py-3 px-4 font-medium ${theme.textMuted}`}>Performance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.districtPerformance.map((district: any, index: number) => (
                      <tr key={index} className={`border-b ${theme.border} ${theme.hover}`}>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <MapPin className={`w-4 h-4 ${theme.textMuted}`} />
                            <span className={`font-medium ${theme.text}`}>{district.district}</span>
                          </div>
                        </td>
                        <td className={`py-3 px-4 text-center ${theme.text}`}>{district.affiliates}</td>
                        <td className={`py-3 px-4 text-center ${theme.text}`}>{district.leads}</td>
                        <td className={`py-3 px-4 text-center ${theme.text}`}>{district.conversions}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            parseFloat(district.rate) >= 25 ? 'bg-green-100 text-green-700' :
                            parseFloat(district.rate) >= 15 ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {district.rate}%
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                              style={{ width: `${Math.min(parseFloat(district.rate) * 3, 100)}%` }}
                            ></div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className={`text-center py-8 ${theme.textMuted}`}>
                <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No district data available</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}