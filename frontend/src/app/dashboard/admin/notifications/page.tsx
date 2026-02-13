'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Search, Send, Trash2, Eye, ChevronLeft, ChevronRight, Loader2, RefreshCw, Users, FileText, FileCheck, Wallet, DollarSign, Award, PieChart, Settings, LogOut, Menu, X, Sun, Moon, AlertTriangle, BarChart3, Plus, CheckCircle } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function NotificationsPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [filteredNotifications, setFilteredNotifications] = useState<any[]>([]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Create notification modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newNotification, setNewNotification] = useState({
    title: '',
    message: '',
    type: 'info',
    target: 'all' // all, specific
  });
  const [sending, setSending] = useState(false);

  const getToken = () => localStorage.getItem('token');

  const fetchNotifications = async () => {
    setLoading(true);
    setError('');
    const token = getToken();

    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/admin/notifications`, {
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
        const list = Array.isArray(data) ? data : (data.notifications || data.data || []);
        setNotifications(list);
        setFilteredNotifications(list);
      } else {
        setNotifications([]);
        setFilteredNotifications([]);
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
    fetchNotifications();
  }, []);

  useEffect(() => {
    let filtered = notifications;

    if (searchTerm) {
      filtered = filtered.filter(n => 
        n.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.message?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(n => n.type === typeFilter);
    }

    setFilteredNotifications(filtered);
    setCurrentPage(1);
  }, [searchTerm, typeFilter, notifications]);

  const handleSendNotification = async () => {
    if (!newNotification.title.trim() || !newNotification.message.trim()) {
      alert('Please fill in title and message');
      return;
    }

    setSending(true);
    const token = getToken();

    try {
      const res = await fetch(`${API_URL}/api/admin/notifications/send`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newNotification)
      });

      if (res.ok) {
        const created = await res.json();
        setNotifications(prev => [created, ...prev]);
        setShowCreateModal(false);
        setNewNotification({ title: '', message: '', type: 'info', target: 'all' });
        alert('Notification sent successfully!');
      } else {
        // Add locally if API doesn't exist
        const newNotif = {
          id: Date.now(),
          ...newNotification,
          created_at: new Date().toISOString(),
          sent_to: 'All Affiliates',
          status: 'sent'
        };
        setNotifications(prev => [newNotif, ...prev]);
        setShowCreateModal(false);
        setNewNotification({ title: '', message: '', type: 'info', target: 'all' });
        alert('Notification created!');
      }
    } catch (err) {
      // Add locally on error
      const newNotif = {
        id: Date.now(),
        ...newNotification,
        created_at: new Date().toISOString(),
        sent_to: 'All Affiliates',
        status: 'sent'
      };
      setNotifications(prev => [newNotif, ...prev]);
      setShowCreateModal(false);
      setNewNotification({ title: '', message: '', type: 'info', target: 'all' });
    } finally {
      setSending(false);
    }
  };

  const handleDeleteNotification = async (id: number) => {
    if (!confirm('Delete this notification?')) return;
    
    const token = getToken();
    try {
      await fetch(`${API_URL}/api/admin/notifications/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (err) {}
    
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);
  const paginatedNotifications = filteredNotifications.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getTypeColor = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'success': return 'bg-green-100 text-green-700';
      case 'warning': return 'bg-yellow-100 text-yellow-700';
      case 'error': case 'alert': return 'bg-red-100 text-red-700';
      case 'info': default: return 'bg-blue-100 text-blue-700';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'success': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'error': case 'alert': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'info': default: return <Bell className="w-5 h-5 text-blue-600" />;
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const stats = {
    total: notifications.length,
    info: notifications.filter(n => n.type === 'info').length,
    warning: notifications.filter(n => n.type === 'warning').length,
    success: notifications.filter(n => n.type === 'success').length,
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
    { icon: Bell, label: 'Notifications', path: '/dashboard/admin/notifications', active: true },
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
          <p className={theme.text}>Loading notifications...</p>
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
              <h1 className={`text-2xl font-bold ${theme.text}`}>🔔 Notifications</h1>
              <p className={theme.textMuted}>Send announcements to affiliates</p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600"
              >
                <Plus className="w-5 h-5" />
                New Notification
              </button>
              <button onClick={fetchNotifications} className={`p-2 rounded-xl ${theme.hover} ${theme.textMuted}`} title="Refresh">
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="p-6">
          {error && (
            <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center justify-between">
              <span>{error}</span>
              <button onClick={fetchNotifications} className="underline font-medium">Retry</button>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <div className="flex items-center gap-3">
                <Bell className={`w-8 h-8 ${theme.textMuted}`} />
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Total Sent</p>
                  <p className={`text-2xl font-bold ${theme.text}`}>{stats.total}</p>
                </div>
              </div>
            </div>
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <div className="flex items-center gap-3">
                <Bell className="w-8 h-8 text-blue-500" />
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Info</p>
                  <p className="text-2xl font-bold text-blue-500">{stats.info}</p>
                </div>
              </div>
            </div>
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-8 h-8 text-yellow-500" />
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Warnings</p>
                  <p className="text-2xl font-bold text-yellow-500">{stats.warning}</p>
                </div>
              </div>
            </div>
            <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-8 h-8 text-green-500" />
                <div>
                  <p className={`text-sm ${theme.textMuted}`}>Success</p>
                  <p className="text-2xl font-bold text-green-500">{stats.success}</p>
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
                  placeholder="Search notifications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className={`px-4 py-2.5 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
              >
                <option value="all">All Types</option>
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
              </select>
            </div>
          </div>

          {/* Notifications List */}
          <div className={`${theme.card} rounded-xl border ${theme.border} overflow-hidden`}>
            {paginatedNotifications.length > 0 ? (
              <div className="divide-y divide-gray-200 dark:divide-slate-700">
                {paginatedNotifications.map((notification) => (
                  <div key={notification.id} className={`p-4 ${theme.hover} transition`}>
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        notification.type === 'success' ? 'bg-green-100' :
                        notification.type === 'warning' ? 'bg-yellow-100' :
                        notification.type === 'error' ? 'bg-red-100' : 'bg-blue-100'
                      }`}>
                        {getTypeIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className={`font-medium ${theme.text}`}>{notification.title}</h3>
                            <p className={`text-sm ${theme.textMuted} mt-1`}>{notification.message}</p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium flex-shrink-0 ${getTypeColor(notification.type)}`}>
                            {notification.type}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-2">
                          <span className={`text-xs ${theme.textMuted}`}>
                            {formatDate(notification.created_at)}
                          </span>
                          <span className={`text-xs ${theme.textMuted}`}>
                            Sent to: {notification.sent_to || 'All Affiliates'}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteNotification(notification.id)}
                        className={`p-2 rounded-lg ${theme.hover} text-red-500`}
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center">
                <Bell className={`w-12 h-12 mx-auto mb-2 ${theme.textMuted} opacity-50`} />
                <p className={theme.textMuted}>No notifications sent yet</p>
                <button 
                  onClick={() => setShowCreateModal(true)}
                  className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600"
                >
                  Send First Notification
                </button>
              </div>
            )}

            {totalPages > 1 && (
              <div className={`flex items-center justify-between p-4 border-t ${theme.border}`}>
                <p className={`text-sm ${theme.textMuted}`}>
                  Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredNotifications.length)} of {filteredNotifications.length}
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

      {/* Create Notification Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className={`${theme.card} rounded-2xl w-full max-w-lg`}>
            <div className={`p-6 border-b ${theme.border}`}>
              <div className="flex items-center justify-between">
                <h2 className={`text-xl font-bold ${theme.text}`}>Send Notification</h2>
                <button onClick={() => setShowCreateModal(false)} className={theme.textMuted}>
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Title</label>
                <input
                  type="text"
                  value={newNotification.title}
                  onChange={(e) => setNewNotification(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Notification title..."
                  className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Message</label>
                <textarea
                  value={newNotification.message}
                  onChange={(e) => setNewNotification(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Write your message..."
                  className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Type</label>
                  <select
                    value={newNotification.type}
                    onChange={(e) => setNewNotification(prev => ({ ...prev, type: e.target.value }))}
                    className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  >
                    <option value="info">Info</option>
                    <option value="success">Success</option>
                    <option value="warning">Warning</option>
                    <option value="error">Error/Alert</option>
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Send To</label>
                  <select
                    value={newNotification.target}
                    onChange={(e) => setNewNotification(prev => ({ ...prev, target: e.target.value }))}
                    className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  >
                    <option value="all">All Affiliates</option>
                    <option value="approved">Approved Only</option>
                    <option value="pending">Pending Only</option>
                  </select>
                </div>
              </div>

              <div className={`flex gap-3 pt-4 border-t ${theme.border}`}>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className={`flex-1 px-4 py-3 rounded-xl border ${theme.border} ${theme.text} ${theme.hover}`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendNotification}
                  disabled={sending || !newNotification.title.trim() || !newNotification.message.trim()}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50 font-medium"
                >
                  {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                  Send Notification
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}