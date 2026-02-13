'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  BarChart3, FileText, Wallet, DollarSign, Clock, Bell, User, 
  HelpCircle, LogOut, Menu, X, Plus, Link2, GraduationCap, Trophy,
  Sun, Moon, Search, Filter, ChevronLeft, ChevronRight, Eye, Phone,
  MapPin, Calendar, Loader2, RefreshCw
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function MyLeadsPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [userName, setUserName] = useState('Affiliate');
  const [loading, setLoading] = useState(true);
  const [leads, setLeads] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedLead, setSelectedLead] = useState<any>(null);

  const getToken = () => localStorage.getItem('token');

  const fetchLeads = async () => {
    setLoading(true);
    const token = getToken();

    if (!token) {
      router.push('/login');
      return;
    }

    try {
      let url = `${API_URL}/api/leads/my-leads?page=${page}&page_size=10`;
      if (statusFilter !== 'all') url += `&status=${statusFilter}`;
      if (search) url += `&search=${search}`;

      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
        return;
      }

      if (res.ok) {
        const data = await res.json();
        const items = data.items || data || [];
        setLeads(items);
        setTotal(data.total || items.length);
        setTotalPages(data.total_pages || Math.ceil((data.total || items.length) / 10));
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
    fetchLeads();
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [page, statusFilter]);

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode.toString());
  }, [darkMode]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchLeads();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const getStatusBadge = (status: string) => {
    const styles: { [key: string]: string } = {
      new: 'bg-blue-100 text-blue-700',
      contacted: 'bg-yellow-100 text-yellow-700',
      site_visit: 'bg-purple-100 text-purple-700',
      quoted: 'bg-indigo-100 text-indigo-700',
      negotiation: 'bg-orange-100 text-orange-700',
      installed: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
      cancelled: 'bg-gray-100 text-gray-700'
    };
    return styles[status] || 'bg-gray-100 text-gray-700';
  };

  const menuItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard/affiliate' },
    { icon: Plus, label: 'Submit Lead', path: '/dashboard/affiliate/submit-lead' },
    { icon: FileText, label: 'My Leads', path: '/dashboard/affiliate/my-leads', active: true },
    { icon: Clock, label: 'Follow-ups', path: '/dashboard/affiliate/follow-ups' },
    { icon: Wallet, label: 'Wallet', path: '/dashboard/affiliate/wallet' },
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

  return (
    <div className={`min-h-screen ${theme.bg}`}>
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 ${theme.sidebar} shadow-xl transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} border-r ${theme.border} flex flex-col`}>
        <div className={`p-4 border-b ${theme.border}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#EFAC35] rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">F</span>
              </div>
              <div>
                <h1 className={`text-lg font-bold ${theme.text}`}>Flarize</h1>
                <p className={`text-xs ${theme.textMuted}`}>Affiliate Portal</p>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className={`lg:hidden ${theme.textMuted}`}>
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className={`p-3 border-b ${theme.border}`}>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#EFAC35] rounded-full flex items-center justify-center text-white font-bold shadow-md">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`font-semibold text-sm ${theme.text} truncate`}>{userName}</p>
              <p className={`text-xs ${theme.textMuted}`}>Active</p>
            </div>
            <button onClick={() => setDarkMode(!darkMode)} className={`p-2 rounded-lg ${darkMode ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-100 text-gray-600'}`}>
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                onClick={() => { router.push(item.path); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 transition-all text-sm ${item.active ? theme.menuActive : theme.menuInactive}`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className={`p-2 border-t ${theme.border}`}>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-500/10 transition text-sm">
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:ml-64 min-h-screen">
        <header className={`lg:hidden ${theme.sidebar} shadow-sm p-4 flex items-center justify-between sticky top-0 z-40 border-b ${theme.border}`}>
          <button onClick={() => setSidebarOpen(true)} className={theme.text}>
            <Menu className="w-6 h-6" />
          </button>
          <h1 className={`text-lg font-bold ${theme.text}`}>My Leads</h1>
          <button onClick={() => setDarkMode(!darkMode)} className={`p-2.5 rounded-xl ${darkMode ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-100 text-gray-600'}`}>
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </header>

        <main className="p-4 lg:p-6">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className={`text-2xl font-bold ${theme.text}`}>My Leads</h2>
                <p className={theme.textMuted}>{total} total leads</p>
              </div>
              <button
                onClick={() => router.push('/dashboard/affiliate/submit-lead')}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#EFAC35] text-white rounded-xl font-semibold hover:bg-[#D99A2B] transition"
              >
                <Plus className="w-5 h-5" />
                Submit Lead
              </button>
            </div>

            {/* Filters */}
            <div className={`${theme.card} rounded-2xl shadow-sm border ${theme.border} p-4 mb-6`}>
              <div className="flex flex-col md:flex-row gap-4">
                <form onSubmit={handleSearch} className="flex-1">
                  <div className="relative">
                    <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${theme.textMuted}`} />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search by customer name or phone..."
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                    />
                  </div>
                </form>
                <div className="flex gap-3">
                  <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                    className={`px-4 py-2.5 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                  >
                    <option value="all">All Status</option>
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="site_visit">Site Visit</option>
                    <option value="quoted">Quoted</option>
                    <option value="installed">Installed</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <button
                    onClick={fetchLeads}
                    className={`p-2.5 rounded-xl border ${theme.border} ${theme.hover} ${theme.text}`}
                  >
                    <RefreshCw className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Leads List */}
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-[#EFAC35]" />
              </div>
            ) : leads.length === 0 ? (
              <div className={`${theme.card} rounded-2xl shadow-sm border ${theme.border} p-12 text-center`}>
                <FileText className={`w-16 h-16 mx-auto mb-4 ${theme.textMuted} opacity-50`} />
                <h3 className={`text-xl font-semibold ${theme.text} mb-2`}>No leads found</h3>
                <p className={`${theme.textMuted} mb-6`}>
                  {search || statusFilter !== 'all' 
                    ? 'Try adjusting your filters'
                    : 'Start by submitting your first lead'}
                </p>
                <button
                  onClick={() => router.push('/dashboard/affiliate/submit-lead')}
                  className="px-6 py-3 bg-[#EFAC35] text-white rounded-xl font-semibold hover:bg-[#D99A2B] transition"
                >
                  Submit Your First Lead
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {leads.map((lead) => (
                  <div
                    key={lead.id || lead.lead_id}
                    className={`${theme.card} rounded-2xl shadow-sm border ${theme.border} p-5 ${theme.hover} transition cursor-pointer`}
                    onClick={() => setSelectedLead(lead)}
                  >
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className={`font-semibold ${theme.text}`}>{lead.customer_name}</h3>
                            <p className={`text-sm ${theme.textMuted}`}>#{lead.lead_id}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusBadge(lead.status)}`}>
                            {lead.status?.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm">
                          <div className={`flex items-center gap-1 ${theme.textMuted}`}>
                            <Phone className="w-4 h-4" />
                            {lead.customer_phone}
                          </div>
                          <div className={`flex items-center gap-1 ${theme.textMuted}`}>
                            <MapPin className="w-4 h-4" />
                            {lead.district}
                          </div>
                          <div className={`flex items-center gap-1 ${theme.textMuted}`}>
                            <Calendar className="w-4 h-4" />
                            {new Date(lead.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {lead.status === 'installed' && lead.incentive_amount > 0 && (
                          <div className="text-right">
                            <p className="text-green-600 font-bold">₹{lead.incentive_amount?.toLocaleString()}</p>
                            <p className={`text-xs ${theme.textMuted}`}>Commission</p>
                          </div>
                        )}
                        <button className={`p-2 rounded-lg ${theme.hover}`}>
                          <Eye className={`w-5 h-5 ${theme.textMuted}`} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <p className={`text-sm ${theme.textMuted}`}>
                  Page {page} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className={`p-2 rounded-lg border ${theme.border} ${theme.hover} disabled:opacity-50`}
                  >
                    <ChevronLeft className={`w-5 h-5 ${theme.text}`} />
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className={`p-2 rounded-lg border ${theme.border} ${theme.hover} disabled:opacity-50`}
                  >
                    <ChevronRight className={`w-5 h-5 ${theme.text}`} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Lead Detail Modal */}
      {selectedLead && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedLead(null)}>
          <div className={`${theme.card} rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto`} onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b ${theme.border}">
              <div className="flex items-center justify-between">
                <h3 className={`text-xl font-bold ${theme.text}`}>Lead Details</h3>
                <button onClick={() => setSelectedLead(null)} className={`p-2 rounded-lg ${theme.hover}`}>
                  <X className={`w-5 h-5 ${theme.textMuted}`} />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusBadge(selectedLead.status)}`}>
                  {selectedLead.status?.replace('_', ' ')}
                </span>
                <span className={`text-sm ${theme.textMuted}`}>#{selectedLead.lead_id}</span>
              </div>
              
              <div>
                <p className={`text-sm ${theme.textMuted}`}>Customer Name</p>
                <p className={`font-semibold ${theme.text}`}>{selectedLead.customer_name}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Phone</p>
                  <p className={`font-medium ${theme.text}`}>{selectedLead.customer_phone}</p>
                </div>
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>District</p>
                  <p className={`font-medium ${theme.text}`}>{selectedLead.district}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Property Type</p>
                  <p className={`font-medium ${theme.text} capitalize`}>{selectedLead.property_type || 'N/A'}</p>
                </div>
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>System Size</p>
                  <p className={`font-medium ${theme.text}`}>{selectedLead.system_size ? `${selectedLead.system_size} kW` : 'N/A'}</p>
                </div>
              </div>

              <div>
                <p className={`text-sm ${theme.textMuted}`}>Submitted On</p>
                <p className={`font-medium ${theme.text}`}>{new Date(selectedLead.created_at).toLocaleString()}</p>
              </div>

              {selectedLead.status === 'installed' && selectedLead.incentive_amount > 0 && (
                <div className={`p-4 rounded-xl ${darkMode ? 'bg-green-500/10' : 'bg-green-50'}`}>
                  <p className={`text-sm ${darkMode ? 'text-green-400' : 'text-green-600'}`}>Commission Earned</p>
                  <p className={`text-2xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                    ₹{selectedLead.incentive_amount?.toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
    </div>
  );
}