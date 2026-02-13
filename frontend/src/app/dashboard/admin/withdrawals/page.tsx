'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Wallet, Search, CheckCircle, XCircle, Eye, ChevronLeft, ChevronRight, Loader2, RefreshCw, Users, FileText, FileCheck, DollarSign, Award, Bell, PieChart, Settings, LogOut, Menu, X, Sun, Moon, AlertTriangle, BarChart3, CreditCard, Building, Calendar } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function WithdrawalsPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [filteredWithdrawals, setFilteredWithdrawals] = useState<any[]>([]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [selectedWithdrawal, setSelectedWithdrawal] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [transactionId, setTransactionId] = useState('');

  const getToken = () => localStorage.getItem('token');

  const fetchWithdrawals = async () => {
    setLoading(true);
    setError('');
    const token = getToken();

    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/admin/withdrawals`, {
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
        const list = Array.isArray(data) ? data : (data.withdrawals || data.data || []);
        setWithdrawals(list);
        setFilteredWithdrawals(list);
      } else {
        const errData = await res.json();
        setError(errData.detail || 'Failed to load withdrawals');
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
    fetchWithdrawals();
  }, []);

  useEffect(() => {
    let filtered = withdrawals;

    if (searchTerm) {
      filtered = filtered.filter(w => 
        w.affiliate_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.bank_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.account_number?.includes(searchTerm)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(w => w.status === statusFilter);
    }

    setFilteredWithdrawals(filtered);
    setCurrentPage(1);
  }, [searchTerm, statusFilter, withdrawals]);

  const handleWithdrawalAction = async (withdrawalId: number, action: 'approve' | 'reject') => {
    setActionLoading(true);
    const token = getToken();

    try {
      const res = await fetch(`${API_URL}/api/admin/withdrawals/${withdrawalId}/action`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          action: action,
          transaction_id: action === 'approve' ? transactionId : null,
          reason: action === 'reject' ? rejectReason : null
        })
      });

      if (res.ok) {
        setWithdrawals(prev => prev.map(w => 
          (w.id === withdrawalId || w.withdrawal_id === withdrawalId) 
            ? { ...w, status: action === 'approve' ? 'paid' : 'rejected' } 
            : w
        ));
        setShowModal(false);
        setSelectedWithdrawal(null);
        setRejectReason('');
        setTransactionId('');
      } else {
        const errData = await res.json();
        alert(errData.detail || 'Failed to process withdrawal');
      }
    } catch (err) {
      console.error('Withdrawal action error:', err);
      alert('Failed to process withdrawal');
    } finally {
      setActionLoading(false);
    }
  };

  const totalPages = Math.ceil(filteredWithdrawals.length / itemsPerPage);
  const paginatedWithdrawals = filteredWithdrawals.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'paid': case 'completed': case 'approved': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'processing': return 'bg-blue-100 text-blue-700';
      case 'rejected': case 'failed': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const stats = {
    total: withdrawals.length,
    pending: withdrawals.filter(w => w.status === 'pending').length,
    paid: withdrawals.filter(w => w.status === 'paid').length,
    rejected: withdrawals.filter(w => w.status === 'rejected').length,
    pendingAmount: withdrawals.filter(w => w.status === 'pending').reduce((sum, w) => sum + (w.amount || 0), 0),
    paidAmount: withdrawals.filter(w => w.status === 'paid').reduce((sum, w) => sum + (w.amount || 0), 0),
  };

  const menuItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard/admin' },
    { icon: Users, label: 'Affiliates', path: '/dashboard/admin/affiliates' },
    { icon: FileText, label: 'Leads', path: '/dashboard/admin/leads' },
    { icon: FileCheck, label: 'KYC Verification', path: '/dashboard/admin/kyc' },
    { icon: Wallet, label: 'Withdrawals', path: '/dashboard/admin/withdrawals', active: true, badge: stats.pending },
    { icon: DollarSign, label: 'Commissions', path: '/dashboard/admin/commissions' },
    { icon: Award, label: 'Leaderboard', path: '/dashboard/admin/leaderboard' },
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
          <p className={theme.text}>Loading withdrawals...</p>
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
              <h1 className={`text-2xl font-bold ${theme.text}`}>Withdrawals</h1>
              <p className={theme.textMuted}>Process affiliate payout requests</p>
            </div>
            <button onClick={fetchWithdrawals} className={`p-2 rounded-xl ${theme.hover} ${theme.textMuted}`} title="Refresh">
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </header>

        <main className="p-6">
          {error && (
            <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center justify-between">
              <span>{error}</span>
              <button onClick={fetchWithdrawals} className="underline font-medium">Retry</button>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <p className={`text-sm ${theme.textMuted}`}>Pending Requests</p>
              <p className="text-2xl font-bold text-yellow-500">{stats.pending}</p>
              <p className={`text-sm ${theme.textMuted} mt-1`}>{formatCurrency(stats.pendingAmount)}</p>
            </div>
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <p className={`text-sm ${theme.textMuted}`}>Paid</p>
              <p className="text-2xl font-bold text-green-500">{stats.paid}</p>
              <p className={`text-sm ${theme.textMuted} mt-1`}>{formatCurrency(stats.paidAmount)}</p>
            </div>
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <p className={`text-sm ${theme.textMuted}`}>Rejected</p>
              <p className="text-2xl font-bold text-red-500">{stats.rejected}</p>
            </div>
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <p className={`text-sm ${theme.textMuted}`}>Total Requests</p>
              <p className={`text-2xl font-bold ${theme.text}`}>{stats.total}</p>
            </div>
          </div>

          {/* Filters */}
          <div className={`${theme.card} rounded-xl p-4 border ${theme.border} mb-6`}>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${theme.textMuted}`} />
                <input
                  type="text"
                  placeholder="Search by name, email, bank..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`px-4 py-2.5 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="rejected">Rejected</option>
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
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Amount</th>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Bank Details</th>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Status</th>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Requested</th>
                    <th className={`text-center py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedWithdrawals.length > 0 ? paginatedWithdrawals.map((withdrawal) => (
                    <tr key={withdrawal.id || withdrawal.withdrawal_id} className={`border-t ${theme.border} ${theme.hover}`}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                            {(withdrawal.affiliate_name || withdrawal.full_name)?.charAt(0) || 'A'}
                          </div>
                          <div>
                            <p className={`font-medium ${theme.text}`}>{withdrawal.affiliate_name || withdrawal.full_name}</p>
                            <p className={`text-xs ${theme.textMuted}`}>{withdrawal.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className={`font-bold ${theme.text}`}>{formatCurrency(withdrawal.amount)}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className={`text-sm ${theme.text}`}>{withdrawal.bank_name || 'N/A'}</p>
                        <p className={`text-xs ${theme.textMuted}`}>A/C: {withdrawal.account_number?.slice(-4) ? `****${withdrawal.account_number.slice(-4)}` : 'N/A'}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(withdrawal.status)}`}>
                          {withdrawal.status}
                        </span>
                      </td>
                      <td className={`py-3 px-4 text-sm ${theme.textMuted}`}>{formatDate(withdrawal.created_at)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          {withdrawal.status === 'pending' && (
                            <>
                              <button
                                onClick={() => { setSelectedWithdrawal(withdrawal); setShowModal(true); }}
                                className="p-2 rounded-lg bg-green-100 text-green-600 hover:bg-green-200 transition"
                                title="Process"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => { setSelectedWithdrawal(withdrawal); setShowModal(true); }}
                                className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition"
                                title="Reject"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => { setSelectedWithdrawal(withdrawal); setShowModal(true); }}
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
                        <Wallet className={`w-12 h-12 mx-auto mb-2 ${theme.textMuted} opacity-50`} />
                        <p className={theme.textMuted}>No withdrawal requests found</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className={`flex items-center justify-between p-4 border-t ${theme.border}`}>
                <p className={`text-sm ${theme.textMuted}`}>
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredWithdrawals.length)} of {filteredWithdrawals.length}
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

      {/* Detail/Action Modal */}
      {showModal && selectedWithdrawal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className={`${theme.card} rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto`}>
            <div className={`p-6 border-b ${theme.border}`}>
              <div className="flex items-center justify-between">
                <h2 className={`text-xl font-bold ${theme.text}`}>Withdrawal Details</h2>
                <button onClick={() => { setShowModal(false); setSelectedWithdrawal(null); setRejectReason(''); setTransactionId(''); }} className={theme.textMuted}>
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Amount */}
              <div className={`p-4 rounded-xl ${darkMode ? 'bg-slate-700' : 'bg-green-50'} text-center`}>
                <p className={`text-sm ${theme.textMuted}`}>Withdrawal Amount</p>
                <p className="text-3xl font-bold text-green-600">{formatCurrency(selectedWithdrawal.amount)}</p>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedWithdrawal.status)} mt-2 inline-block`}>
                  {selectedWithdrawal.status}
                </span>
              </div>

              {/* Affiliate Info */}
              <div>
                <p className={`text-sm font-medium ${theme.textMuted} mb-2`}>Affiliate Details</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                    {(selectedWithdrawal.affiliate_name || selectedWithdrawal.full_name)?.charAt(0) || 'A'}
                  </div>
                  <div>
                    <p className={`font-medium ${theme.text}`}>{selectedWithdrawal.affiliate_name || selectedWithdrawal.full_name}</p>
                    <p className={`text-sm ${theme.textMuted}`}>{selectedWithdrawal.email}</p>
                  </div>
                </div>
              </div>

              {/* Bank Details */}
              <div>
                <p className={`text-sm font-medium ${theme.textMuted} mb-3`}>Bank Details</p>
                <div className={`p-4 rounded-xl border ${theme.border} space-y-3`}>
                  <div className="flex items-center gap-3">
                    <Building className={`w-5 h-5 ${theme.textMuted}`} />
                    <div>
                      <p className={`text-xs ${theme.textMuted}`}>Bank Name</p>
                      <p className={`font-medium ${theme.text}`}>{selectedWithdrawal.bank_name || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <CreditCard className={`w-5 h-5 ${theme.textMuted}`} />
                    <div>
                      <p className={`text-xs ${theme.textMuted}`}>Account Number</p>
                      <p className={`font-medium ${theme.text}`}>{selectedWithdrawal.account_number || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <FileText className={`w-5 h-5 ${theme.textMuted}`} />
                    <div>
                      <p className={`text-xs ${theme.textMuted}`}>IFSC Code</p>
                      <p className={`font-medium ${theme.text}`}>{selectedWithdrawal.ifsc_code || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className={`w-5 h-5 ${theme.textMuted}`} />
                    <div>
                      <p className={`text-xs ${theme.textMuted}`}>Account Holder</p>
                      <p className={`font-medium ${theme.text}`}>{selectedWithdrawal.account_holder || selectedWithdrawal.full_name || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Date Info */}
              <div className="flex items-center gap-3">
                <Calendar className={`w-5 h-5 ${theme.textMuted}`} />
                <div>
                  <p className={`text-xs ${theme.textMuted}`}>Requested On</p>
                  <p className={`font-medium ${theme.text}`}>{formatDate(selectedWithdrawal.created_at)}</p>
                </div>
              </div>

              {/* Action Fields */}
              {selectedWithdrawal.status === 'pending' && (
                <>
                  <div>
                    <p className={`text-sm font-medium ${theme.textMuted} mb-2`}>Transaction ID (for approval)</p>
                    <input
                      type="text"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="Enter bank transaction ID..."
                      className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                  </div>

                  <div>
                    <p className={`text-sm font-medium ${theme.textMuted} mb-2`}>Rejection Reason (if rejecting)</p>
                    <textarea
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Enter reason for rejection..."
                      className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
                      rows={2}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className={`flex gap-3 pt-4 border-t ${theme.border}`}>
                    <button
                      onClick={() => handleWithdrawalAction(selectedWithdrawal.id || selectedWithdrawal.withdrawal_id, 'approve')}
                      disabled={actionLoading}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 disabled:opacity-50 font-medium"
                    >
                      {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                      Mark as Paid
                    </button>
                    <button
                      onClick={() => handleWithdrawalAction(selectedWithdrawal.id || selectedWithdrawal.withdrawal_id, 'reject')}
                      disabled={actionLoading || !rejectReason.trim()}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 disabled:opacity-50 font-medium"
                    >
                      {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <XCircle className="w-5 h-5" />}
                      Reject
                    </button>
                  </div>
                </>
              )}

              {/* Transaction ID for completed */}
              {selectedWithdrawal.status === 'paid' && selectedWithdrawal.transaction_id && (
                <div className={`p-4 rounded-xl ${darkMode ? 'bg-slate-700' : 'bg-gray-50'}`}>
                  <p className={`text-sm ${theme.textMuted}`}>Transaction ID</p>
                  <p className={`font-medium ${theme.text}`}>{selectedWithdrawal.transaction_id}</p>
                </div>
              )}

              {/* Rejection reason */}
              {selectedWithdrawal.status === 'rejected' && selectedWithdrawal.rejection_reason && (
                <div className={`p-4 rounded-xl bg-red-50 border border-red-200`}>
                  <p className="text-sm text-red-600 font-medium">Rejection Reason</p>
                  <p className="text-red-700">{selectedWithdrawal.rejection_reason}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}