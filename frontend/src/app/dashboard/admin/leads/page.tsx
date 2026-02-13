'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Search, CheckCircle, XCircle, Clock, Eye, ChevronLeft, ChevronRight, Loader2, RefreshCw, Users, Wallet, FileCheck, DollarSign, Award, Bell, PieChart, Settings, LogOut, Menu, X, Sun, Moon, AlertTriangle, BarChart3, Phone, MapPin, Calendar, Zap } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function LeadsPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [leads, setLeads] = useState<any[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<any[]>([]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const getToken = () => localStorage.getItem('token');

  const fetchLeads = async () => {
    setLoading(true);
    setError('');
    const token = getToken();

    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/admin/leads`, {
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
        const leadList = Array.isArray(data) ? data : (data.leads || data.data || []);
        setLeads(leadList);
        setFilteredLeads(leadList);
      } else {
        const errData = await res.json();
        setError(errData.detail || 'Failed to load leads');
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
    fetchLeads();
  }, []);

  useEffect(() => {
    let filtered = leads;

    if (searchTerm) {
      filtered = filtered.filter(l => 
        l.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.customer_phone?.includes(searchTerm) ||
        l.district?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.affiliate_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(l => l.status === statusFilter);
    }

    setFilteredLeads(filtered);
    setCurrentPage(1);
  }, [searchTerm, statusFilter, leads]);

  const handleStatusChange = async (leadId: number, newStatus: string) => {
    setActionLoading(true);
    const token = getToken();

    try {
      const res = await fetch(`${API_URL}/api/admin/leads/${leadId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        setLeads(prev => prev.map(l => 
          l.id === leadId || l.lead_id === leadId ? { ...l, status: newStatus } : l
        ));
        setShowModal(false);
        setSelectedLead(null);
      } else {
        const errData = await res.json();
        alert(errData.detail || 'Failed to update status');
      }
    } catch (err) {
      console.error('Status update error:', err);
      alert('Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage);
  const paginatedLeads = filteredLeads.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'installed': case 'converted': case 'completed': return 'bg-green-100 text-green-700';
      case 'new': case 'pending': return 'bg-blue-100 text-blue-700';
      case 'contacted': case 'in_progress': return 'bg-yellow-100 text-yellow-700';
      case 'site_visit': case 'quoted': return 'bg-purple-100 text-purple-700';
      case 'rejected': case 'cancelled': case 'lost': return 'bg-red-100 text-red-700';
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
    total: leads.length,
    new: leads.filter(l => l.status === 'new').length,
    contacted: leads.filter(l => l.status === 'contacted').length,
    installed: leads.filter(l => l.status === 'installed').length,
    rejected: leads.filter(l => l.status === 'rejected' || l.status === 'cancelled').length,
  };

  const menuItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard/admin' },
    { icon: Users, label: 'Affiliates', path: '/dashboard/admin/affiliates' },
    { icon: FileText, label: 'Leads', path: '/dashboard/admin/leads', active: true, badge: stats.new },
    { icon: FileCheck, label: 'KYC Verification', path: '/dashboard/admin/kyc' },
    { icon: Wallet, label: 'Withdrawals', path: '/dashboard/admin/withdrawals' },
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
          <p className={theme.text}>Loading leads...</p>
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
              <h1 className={`text-2xl font-bold ${theme.text}`}>Leads</h1>
              <p className={theme.textMuted}>Manage and track all leads</p>
            </div>
            <button onClick={fetchLeads} className={`p-2 rounded-xl ${theme.hover} ${theme.textMuted}`} title="Refresh">
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </header>

        <main className="p-6">
          {error && (
            <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center justify-between">
              <span>{error}</span>
              <button onClick={fetchLeads} className="underline font-medium">Retry</button>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <p className={`text-sm ${theme.textMuted}`}>Total</p>
              <p className={`text-2xl font-bold ${theme.text}`}>{stats.total}</p>
            </div>
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <p className={`text-sm ${theme.textMuted}`}>New</p>
              <p className="text-2xl font-bold text-blue-500">{stats.new}</p>
            </div>
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <p className={`text-sm ${theme.textMuted}`}>Contacted</p>
              <p className="text-2xl font-bold text-yellow-500">{stats.contacted}</p>
            </div>
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <p className={`text-sm ${theme.textMuted}`}>Installed</p>
              <p className="text-2xl font-bold text-green-500">{stats.installed}</p>
            </div>
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <p className={`text-sm ${theme.textMuted}`}>Lost/Rejected</p>
              <p className="text-2xl font-bold text-red-500">{stats.rejected}</p>
            </div>
          </div>

          {/* Filters */}
          <div className={`${theme.card} rounded-xl p-4 border ${theme.border} mb-6`}>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${theme.textMuted}`} />
                <input
                  type="text"
                  placeholder="Search by customer, phone, district, affiliate..."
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
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="site_visit">Site Visit</option>
                <option value="quoted">Quoted</option>
                <option value="installed">Installed</option>
                <option value="rejected">Rejected</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className={`${theme.card} rounded-xl border ${theme.border} overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={`${darkMode ? 'bg-slate-700' : 'bg-gray-50'}`}>
                  <tr>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Customer</th>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Contact</th>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Affiliate</th>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Status</th>
                    <th className={`text-left py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Date</th>
                    <th className={`text-center py-3 px-4 font-medium ${theme.textMuted} text-sm`}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedLeads.length > 0 ? paginatedLeads.map((lead) => (
                    <tr key={lead.id || lead.lead_id} className={`border-t ${theme.border} ${theme.hover}`}>
                      <td className="py-3 px-4">
                        <div>
                          <p className={`font-medium ${theme.text}`}>{lead.customer_name}</p>
                          <p className={`text-xs ${theme.textMuted}`}>{lead.district}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className={`text-sm ${theme.text}`}>{lead.customer_phone}</p>
                        <p className={`text-xs ${theme.textMuted}`}>{lead.customer_email || 'N/A'}</p>
                      </td>
                      <td className={`py-3 px-4 ${theme.text} text-sm`}>{lead.affiliate_name || 'N/A'}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(lead.status)}`}>
                          {lead.status}
                        </span>
                      </td>
                      <td className={`py-3 px-4 text-sm ${theme.textMuted}`}>{formatDate(lead.created_at)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => { setSelectedLead(lead); setShowModal(true); }}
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
                        <FileText className={`w-12 h-12 mx-auto mb-2 ${theme.textMuted} opacity-50`} />
                        <p className={theme.textMuted}>No leads found</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className={`flex items-center justify-between p-4 border-t ${theme.border}`}>
                <p className={`text-sm ${theme.textMuted}`}>
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredLeads.length)} of {filteredLeads.length}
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
      {showModal && selectedLead && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className={`${theme.card} rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto`}>
            <div className={`p-6 border-b ${theme.border}`}>
              <div className="flex items-center justify-between">
                <h2 className={`text-xl font-bold ${theme.text}`}>Lead Details</h2>
                <button onClick={() => { setShowModal(false); setSelectedLead(null); }} className={theme.textMuted}>
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className={`text-lg font-bold ${theme.text}`}>{selectedLead.customer_name}</h3>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedLead.status)}`}>
                  {selectedLead.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Phone className={`w-4 h-4 ${theme.textMuted}`} />
                  <div>
                    <p className={`text-xs ${theme.textMuted}`}>Phone</p>
                    <p className={`font-medium ${theme.text}`}>{selectedLead.customer_phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className={`w-4 h-4 ${theme.textMuted}`} />
                  <div>
                    <p className={`text-xs ${theme.textMuted}`}>District</p>
                    <p className={`font-medium ${theme.text}`}>{selectedLead.district}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className={`w-4 h-4 ${theme.textMuted}`} />
                  <div>
                    <p className={`text-xs ${theme.textMuted}`}>Affiliate</p>
                    <p className={`font-medium ${theme.text}`}>{selectedLead.affiliate_name || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className={`w-4 h-4 ${theme.textMuted}`} />
                  <div>
                    <p className={`text-xs ${theme.textMuted}`}>Created</p>
                    <p className={`font-medium ${theme.text}`}>{formatDate(selectedLead.created_at)}</p>
                  </div>
                </div>
              </div>

              {selectedLead.monthly_bill && (
                <div className={`p-3 rounded-xl ${darkMode ? 'bg-slate-700' : 'bg-gray-50'}`}>
                  <p className={`text-xs ${theme.textMuted}`}>Monthly Bill</p>
                  <p className={`font-bold ${theme.text}`}>₹{selectedLead.monthly_bill}</p>
                </div>
              )}

              {selectedLead.notes && (
                <div>
                  <p className={`text-sm font-medium ${theme.textMuted} mb-1`}>Notes</p>
                  <p className={`text-sm ${theme.text}`}>{selectedLead.notes}</p>
                </div>
              )}

              {/* Status Update */}
              <div className={`pt-4 border-t ${theme.border}`}>
                <p className={`text-sm font-medium ${theme.textMuted} mb-3`}>Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {['new', 'contacted', 'site_visit', 'quoted', 'installed', 'rejected'].map((status) => (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(selectedLead.id || selectedLead.lead_id, status)}
                      disabled={actionLoading || selectedLead.status === status}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                        selectedLead.status === status 
                          ? getStatusColor(status)
                          : `${theme.hover} ${theme.textMuted} border ${theme.border}`
                      } disabled:opacity-50`}
                    >
                      {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : status.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}