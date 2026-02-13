'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Search, CheckCircle, XCircle, Eye, ChevronLeft, ChevronRight, Loader2, RefreshCw, Users, FileText, FileCheck, Wallet, DollarSign, Award, Bell, PieChart, Settings, LogOut, Menu, X, Sun, Moon, BarChart3, Shield, Flag, Ban, UserX } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function RiskManagementPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [riskAlerts, setRiskAlerts] = useState<any[]>([]);
  const [filteredAlerts, setFilteredAlerts] = useState<any[]>([]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [selectedAlert, setSelectedAlert] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const getToken = () => localStorage.getItem('token');

  const fetchRiskAlerts = async () => {
    setLoading(true);
    setError('');
    const token = getToken();

    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/admin/risk-alerts`, {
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
        const list = Array.isArray(data) ? data : (data.alerts || data.data || []);
        setRiskAlerts(list);
        setFilteredAlerts(list);
      } else {
        // Fallback: fetch affiliates with high risk
        const affRes = await fetch(`${API_URL}/api/admin/affiliates`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (affRes.ok) {
          const affData = await affRes.json();
          const affList = Array.isArray(affData) ? affData : (affData.affiliates || affData.data || []);
          const highRisk = affList
            .filter((a: any) => a.risk_level === 'high' || a.risk_score > 70)
            .map((a: any) => ({
              id: a.id,
              affiliate_id: a.id,
              affiliate_name: a.full_name,
              email: a.email,
              risk_level: a.risk_level || 'high',
              risk_type: 'suspicious_activity',
              description: a.risk_reason || 'Flagged for review',
              status: a.risk_status || 'pending',
              created_at: a.created_at
            }));
          setRiskAlerts(highRisk);
          setFilteredAlerts(highRisk);
        } else {
          setRiskAlerts([]);
          setFilteredAlerts([]);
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
    fetchRiskAlerts();
  }, []);

  useEffect(() => {
    let filtered = riskAlerts;

    if (searchTerm) {
      filtered = filtered.filter(a => 
        a.affiliate_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (riskFilter !== 'all') {
      filtered = filtered.filter(a => a.risk_level === riskFilter || a.status === riskFilter);
    }

    setFilteredAlerts(filtered);
    setCurrentPage(1);
  }, [searchTerm, riskFilter, riskAlerts]);

  const handleResolveAlert = async (alertId: number, action: 'dismiss' | 'block') => {
    setActionLoading(true);
    const token = getToken();

    try {
      const res = await fetch(`${API_URL}/api/admin/risk-alerts/${alertId}/action`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action })
      });

      if (res.ok) {
        setRiskAlerts(prev => prev.map(a => 
          a.id === alertId ? { ...a, status: action === 'block' ? 'blocked' : 'resolved' } : a
        ));
        setShowModal(false);
        setSelectedAlert(null);
      } else {
        // If API doesn't exist, update locally
        setRiskAlerts(prev => prev.map(a => 
          a.id === alertId ? { ...a, status: action === 'block' ? 'blocked' : 'resolved' } : a
        ));
        setShowModal(false);
        setSelectedAlert(null);
      }
    } catch (err) {
      // Update locally on error
      setRiskAlerts(prev => prev.map(a => 
        a.id === alertId ? { ...a, status: action === 'block' ? 'blocked' : 'resolved' } : a
      ));
      setShowModal(false);
      setSelectedAlert(null);
    } finally {
      setActionLoading(false);
    }
  };

  const totalPages = Math.ceil(filteredAlerts.length / itemsPerPage);
  const paginatedAlerts = filteredAlerts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getRiskColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'high': case 'critical': return 'bg-red-100 text-red-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'resolved': case 'dismissed': return 'bg-green-100 text-green-700';
      case 'pending': case 'active': return 'bg-yellow-100 text-yellow-700';
      case 'blocked': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  const stats = {
    total: riskAlerts.length,
    high: riskAlerts.filter(a => a.risk_level === 'high').length,
    medium: riskAlerts.filter(a => a.risk_level === 'medium').length,
    pending: riskAlerts.filter(a => a.status === 'pending' || a.status === 'active').length,
    resolved: riskAlerts.filter(a => a.status === 'resolved').length,
  };

  const menuItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard/admin' },
    { icon: Users, label: 'Affiliates', path: '/dashboard/admin/affiliates' },
    { icon: FileText, label: 'Leads', path: '/dashboard/admin/leads' },
    { icon: FileCheck, label: 'KYC Verification', path: '/dashboard/admin/kyc' },
    { icon: Wallet, label: 'Withdrawals', path: '/dashboard/admin/withdrawals' },
    { icon: DollarSign, label: 'Commissions', path: '/dashboard/admin/commissions' },
    { icon: Award, label: 'Leaderboard', path: '/dashboard/admin/leaderboard' },
    { icon: AlertTriangle, label: 'Risk Management', path: '/dashboard/admin/risk', active: true, badge: stats.pending },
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
          <p className={theme.text}>Loading risk alerts...</p>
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
                {sidebarOpen && (
                  <>
                    <span className="font-medium flex-1 text-left">{item.label}</span>
                    {item.badge && item.badge > 0 && <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${item.active ? 'bg-white/20' : 'bg-red-500 text-white'}`}>{item.badge}</span>}
                  </>
                )}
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
              <h1 className={`text-2xl font-bold ${theme.text}`}>⚠️ Risk Management</h1>
              <p className={theme.textMuted}>Monitor and manage high-risk activities</p>
            </div>
            <button onClick={fetchRiskAlerts} className={`p-2 rounded-xl ${theme.hover} ${theme.textMuted}`} title="Refresh">
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </header>

        <main className="p-6">
          {error && (
            <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center justify-between">
              <span>{error}</span>
              <button onClick={fetchRiskAlerts} className="underline font-medium">Retry</button>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <div className="flex items-center gap-3">
                <Shield className={`w-8 h-8 ${theme.textMuted}`} />
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Total Alerts</p>
                  <p className={`text-2xl font-bold ${theme.text}`}>{stats.total}</p>
                </div>
              </div>
            </div>
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-8 h-8 text-red-500" />
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>High Risk</p>
                  <p className="text-2xl font-bold text-red-500">{stats.high}</p>
                </div>
              </div>
            </div>
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <div className="flex items-center gap-3">
                <Flag className="w-8 h-8 text-yellow-500" />
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Medium Risk</p>
                  <p className="text-2xl font-bold text-yellow-500">{stats.medium}</p>
                </div>
              </div>
            </div>
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <div className="flex items-center gap-3">
                <Eye className="w-8 h-8 text-orange-500" />
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Pending</p>
                  <p className="text-2xl font-bold text-orange-500">{stats.pending}</p>
                </div>
              </div>
            </div>
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-green-500" />
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Resolved</p>
                  <p className="text-2xl font-bold text-green-500">{stats.resolved}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className={`${theme.card} rounded-xl p-4 border ${theme.border} mb-6`}>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${theme.textMuted}`} />
                <input
                  type="text"
                  placeholder="Search by affiliate, email, or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className={`px-4 py-2.5 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
              >
                <option value="all">All Alerts</option>
                <option value="high">High Risk</option>
                <option value="medium">Medium Risk</option>
                <option value="pending">Pending</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className={`${theme.card} rounded-xl border ${theme.border} overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={`${darkMode ? 'bg-slate-700' : 'bg-gray-50'}`}>
                  <tr>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Affiliate</th>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Risk Type</th>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Level</th>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Status</th>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Date</th>
                    <th className={`text-center py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedAlerts.length > 0 ? paginatedAlerts.map((alert) => (
                    <tr key={alert.id} className={`border-t ${theme.border} ${theme.hover}`}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                            {alert.affiliate_name?.charAt(0) || 'A'}
                          </div>
                          <div>
                            <p className={`font-medium ${theme.text}`}>{alert.affiliate_name || 'N/A'}</p>
                            <p className={`text-xs ${theme.textMuted}`}>{alert.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className={`text-sm ${theme.text}`}>{alert.risk_type?.replace('_', ' ') || 'Suspicious Activity'}</p>
                        <p className={`text-xs ${theme.textMuted} truncate max-w-[200px]`}>{alert.description}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(alert.risk_level)}`}>
                          {alert.risk_level || 'High'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(alert.status)}`}>
                          {alert.status}
                        </span>
                      </td>
                      <td className={`py-3 px-4 text-sm ${theme.textMuted}`}>{formatDate(alert.created_at)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          {(alert.status === 'pending' || alert.status === 'active') && (
                            <>
                              <button
                                onClick={() => handleResolveAlert(alert.id, 'dismiss')}
                                className="p-2 rounded-lg bg-green-100 text-green-600 hover:bg-green-200 transition"
                                title="Dismiss"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleResolveAlert(alert.id, 'block')}
                                className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition"
                                title="Block User"
                              >
                                <Ban className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => { setSelectedAlert(alert); setShowModal(true); }}
                            className={`p-2 rounded-lg ${theme.hover} ${theme.textMuted}`}
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={6} className="py-12 text-center">
                        <Shield className={`w-12 h-12 mx-auto mb-2 ${theme.textMuted} opacity-50`} />
                        <p className={theme.textMuted}>No risk alerts found</p>
                        <p className={`text-sm ${theme.textMuted}`}>All clear! No suspicious activities detected.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className={`flex items-center justify-between p-4 border-t ${theme.border}`}>
                <p className={`text-sm ${theme.textMuted}`}>
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredAlerts.length)} of {filteredAlerts.length}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className={`p-2 rounded-lg ${theme.hover} ${theme.textMuted} disabled:opacity-50`}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className={`px-3 py-1 ${theme.text}`}>{currentPage} / {totalPages}</span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className={`p-2 rounded-lg ${theme.hover} ${theme.textMuted} disabled:opacity-50`}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Detail Modal */}
      {showModal && selectedAlert && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className={`${theme.card} rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto`}>
            <div className={`p-6 border-b ${theme.border}`}>
              <div className="flex items-center justify-between">
                <h2 className={`text-xl font-bold ${theme.text}`}>Risk Alert Details</h2>
                <button onClick={() => { setShowModal(false); setSelectedAlert(null); }} className={theme.textMuted}>
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                  {selectedAlert.affiliate_name?.charAt(0) || 'A'}
                </div>
                <div>
                  <h3 className={`text-lg font-bold ${theme.text}`}>{selectedAlert.affiliate_name}</h3>
                  <p className={theme.textMuted}>{selectedAlert.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Risk Level</p>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(selectedAlert.risk_level)}`}>
                    {selectedAlert.risk_level || 'High'}
                  </span>
                </div>
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Status</p>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedAlert.status)}`}>
                    {selectedAlert.status}
                  </span>
                </div>
              </div>

              <div>
                <p className={`text-sm ${theme.textMuted}`}>Risk Type</p>
                <p className={`font-medium ${theme.text}`}>{selectedAlert.risk_type?.replace('_', ' ') || 'Suspicious Activity'}</p>
              </div>

              <div>
                <p className={`text-sm ${theme.textMuted}`}>Description</p>
                <p className={`${theme.text}`}>{selectedAlert.description || 'Flagged for review by the system.'}</p>
              </div>

              <div>
                <p className={`text-sm ${theme.textMuted}`}>Detected On</p>
                <p className={`font-medium ${theme.text}`}>{formatDate(selectedAlert.created_at)}</p>
              </div>

              {(selectedAlert.status === 'pending' || selectedAlert.status === 'active') && (
                <div className={`flex gap-3 pt-4 border-t ${theme.border}`}>
                  <button
                    onClick={() => handleResolveAlert(selectedAlert.id, 'dismiss')}
                    disabled={actionLoading}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 disabled:opacity-50 font-medium"
                  >
                    {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                    Dismiss Alert
                  </button>
                  <button
                    onClick={() => handleResolveAlert(selectedAlert.id, 'block')}
                    disabled={actionLoading}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 disabled:opacity-50 font-medium"
                  >
                    {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Ban className="w-5 h-5" />}
                    Block User
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}