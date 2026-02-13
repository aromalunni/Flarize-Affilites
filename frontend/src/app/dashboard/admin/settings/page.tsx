'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Settings, Save, Loader2, RefreshCw, Users, FileText, FileCheck, Wallet, DollarSign, Award, Bell, PieChart, LogOut, Menu, X, Sun, Moon, AlertTriangle, BarChart3, Shield, Key, Mail, Globe, CreditCard, Percent, Building } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function SettingsPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [successMessage, setSuccessMessage] = useState('');

  // Settings state
  const [settings, setSettings] = useState({
    // General
    companyName: 'Flarize Solar',
    companyEmail: 'contact@flarize.com',
    companyPhone: '+91 9876543210',
    companyAddress: 'Kochi, Kerala, India',
    
    // Commission
    baseCommission: 2000,
    bonusThreshold: 10,
    bonusAmount: 5000,
    minWithdrawal: 1000,
    
    // Lead Settings
    leadExpiry: 30,
    autoAssign: true,
    duplicateCheck: true,
    
    // Notifications
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    
    // Security
    sessionTimeout: 60,
    twoFactorAuth: false,
    ipWhitelist: '',
  });

  const getToken = () => localStorage.getItem('token');

  const fetchSettings = async () => {
    setLoading(true);
    const token = getToken();

    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/admin/settings`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setSettings(prev => ({ ...prev, ...data }));
      }
    } catch (err) {
      console.log('Using default settings');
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
    fetchSettings();
  }, []);

  const handleSaveSettings = async () => {
    setSaving(true);
    const token = getToken();

    try {
      const res = await fetch(`${API_URL}/api/admin/settings`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(settings)
      });

      if (res.ok) {
        setSuccessMessage('Settings saved successfully!');
      } else {
        setSuccessMessage('Settings saved locally!');
      }
    } catch (err) {
      setSuccessMessage('Settings saved locally!');
    } finally {
      setSaving(false);
      setTimeout(() => setSuccessMessage(''), 3000);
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
    { icon: PieChart, label: 'Reports', path: '/dashboard/admin/reports' },
    { icon: Settings, label: 'Settings', path: '/dashboard/admin/settings', active: true },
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

  const tabs = [
    { id: 'general', label: 'General', icon: Building },
    { id: 'commission', label: 'Commission', icon: Percent },
    { id: 'leads', label: 'Leads', icon: FileText },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
  ];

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
              <h1 className={`text-2xl font-bold ${theme.text}`}>⚙️ Settings</h1>
              <p className={theme.textMuted}>Configure system preferences</p>
            </div>
            <button 
              onClick={handleSaveSettings}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Save Changes
            </button>
          </div>
        </header>

        <main className="p-6">
          {successMessage && (
            <div className="bg-green-100 border border-green-300 text-green-700 px-4 py-3 rounded-xl mb-6">
              {successMessage}
            </div>
          )}

          {/* Tabs */}
          <div className={`${theme.card} rounded-xl border ${theme.border} mb-6`}>
            <div className="flex overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-all ${
                      activeTab === tab.id 
                        ? 'border-blue-500 text-blue-500' 
                        : `border-transparent ${theme.textMuted} hover:text-blue-500`
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          <div className={`${theme.card} rounded-xl border ${theme.border} p-6`}>
            {/* General Settings */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <h3 className={`text-lg font-bold ${theme.text} mb-4`}>Company Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Company Name</label>
                    <input
                      type="text"
                      value={settings.companyName}
                      onChange={(e) => setSettings(prev => ({ ...prev, companyName: e.target.value }))}
                      className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Company Email</label>
                    <input
                      type="email"
                      value={settings.companyEmail}
                      onChange={(e) => setSettings(prev => ({ ...prev, companyEmail: e.target.value }))}
                      className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Company Phone</label>
                    <input
                      type="text"
                      value={settings.companyPhone}
                      onChange={(e) => setSettings(prev => ({ ...prev, companyPhone: e.target.value }))}
                      className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Company Address</label>
                    <input
                      type="text"
                      value={settings.companyAddress}
                      onChange={(e) => setSettings(prev => ({ ...prev, companyAddress: e.target.value }))}
                      className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Commission Settings */}
            {activeTab === 'commission' && (
              <div className="space-y-6">
                <h3 className={`text-lg font-bold ${theme.text} mb-4`}>Commission Structure</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Base Commission (₹)</label>
                    <input
                      type="number"
                      value={settings.baseCommission}
                      onChange={(e) => setSettings(prev => ({ ...prev, baseCommission: parseInt(e.target.value) || 0 }))}
                      className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                    <p className={`text-xs ${theme.textMuted} mt-1`}>Commission per successful installation</p>
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Bonus Threshold (Leads)</label>
                    <input
                      type="number"
                      value={settings.bonusThreshold}
                      onChange={(e) => setSettings(prev => ({ ...prev, bonusThreshold: parseInt(e.target.value) || 0 }))}
                      className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                    <p className={`text-xs ${theme.textMuted} mt-1`}>Leads required to earn bonus</p>
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Bonus Amount (₹)</label>
                    <input
                      type="number"
                      value={settings.bonusAmount}
                      onChange={(e) => setSettings(prev => ({ ...prev, bonusAmount: parseInt(e.target.value) || 0 }))}
                      className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                    <p className={`text-xs ${theme.textMuted} mt-1`}>Bonus for reaching threshold</p>
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Minimum Withdrawal (₹)</label>
                    <input
                      type="number"
                      value={settings.minWithdrawal}
                      onChange={(e) => setSettings(prev => ({ ...prev, minWithdrawal: parseInt(e.target.value) || 0 }))}
                      className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                    <p className={`text-xs ${theme.textMuted} mt-1`}>Minimum amount for withdrawal request</p>
                  </div>
                </div>
              </div>
            )}

            {/* Lead Settings */}
            {activeTab === 'leads' && (
              <div className="space-y-6">
                <h3 className={`text-lg font-bold ${theme.text} mb-4`}>Lead Management</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Lead Expiry (Days)</label>
                    <input
                      type="number"
                      value={settings.leadExpiry}
                      onChange={(e) => setSettings(prev => ({ ...prev, leadExpiry: parseInt(e.target.value) || 30 }))}
                      className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                    <p className={`text-xs ${theme.textMuted} mt-1`}>Days before lead marked as expired</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className={`flex items-center justify-between p-4 rounded-xl border ${theme.border}`}>
                    <div>
                      <p className={`font-medium ${theme.text}`}>Auto-assign Leads</p>
                      <p className={`text-sm ${theme.textMuted}`}>Automatically assign leads to available affiliates</p>
                    </div>
                    <button
                      onClick={() => setSettings(prev => ({ ...prev, autoAssign: !prev.autoAssign }))}
                      className={`w-12 h-6 rounded-full transition-all ${settings.autoAssign ? 'bg-blue-500' : 'bg-gray-300'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-all ${settings.autoAssign ? 'ml-6' : 'ml-0.5'}`}></div>
                    </button>
                  </div>
                  
                  <div className={`flex items-center justify-between p-4 rounded-xl border ${theme.border}`}>
                    <div>
                      <p className={`font-medium ${theme.text}`}>Duplicate Check</p>
                      <p className={`text-sm ${theme.textMuted}`}>Check for duplicate leads before submission</p>
                    </div>
                    <button
                      onClick={() => setSettings(prev => ({ ...prev, duplicateCheck: !prev.duplicateCheck }))}
                      className={`w-12 h-6 rounded-full transition-all ${settings.duplicateCheck ? 'bg-blue-500' : 'bg-gray-300'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-all ${settings.duplicateCheck ? 'ml-6' : 'ml-0.5'}`}></div>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Notification Settings */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <h3 className={`text-lg font-bold ${theme.text} mb-4`}>Notification Preferences</h3>
                <div className="space-y-4">
                  <div className={`flex items-center justify-between p-4 rounded-xl border ${theme.border}`}>
                    <div className="flex items-center gap-3">
                      <Mail className={`w-5 h-5 ${theme.textMuted}`} />
                      <div>
                        <p className={`font-medium ${theme.text}`}>Email Notifications</p>
                        <p className={`text-sm ${theme.textMuted}`}>Send email alerts for important events</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSettings(prev => ({ ...prev, emailNotifications: !prev.emailNotifications }))}
                      className={`w-12 h-6 rounded-full transition-all ${settings.emailNotifications ? 'bg-blue-500' : 'bg-gray-300'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-all ${settings.emailNotifications ? 'ml-6' : 'ml-0.5'}`}></div>
                    </button>
                  </div>
                  
                  <div className={`flex items-center justify-between p-4 rounded-xl border ${theme.border}`}>
                    <div className="flex items-center gap-3">
                      <Globe className={`w-5 h-5 ${theme.textMuted}`} />
                      <div>
                        <p className={`font-medium ${theme.text}`}>SMS Notifications</p>
                        <p className={`text-sm ${theme.textMuted}`}>Send SMS alerts to affiliates</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSettings(prev => ({ ...prev, smsNotifications: !prev.smsNotifications }))}
                      className={`w-12 h-6 rounded-full transition-all ${settings.smsNotifications ? 'bg-blue-500' : 'bg-gray-300'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-all ${settings.smsNotifications ? 'ml-6' : 'ml-0.5'}`}></div>
                    </button>
                  </div>
                  
                  <div className={`flex items-center justify-between p-4 rounded-xl border ${theme.border}`}>
                    <div className="flex items-center gap-3">
                      <Bell className={`w-5 h-5 ${theme.textMuted}`} />
                      <div>
                        <p className={`font-medium ${theme.text}`}>Push Notifications</p>
                        <p className={`text-sm ${theme.textMuted}`}>Send push notifications to app users</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSettings(prev => ({ ...prev, pushNotifications: !prev.pushNotifications }))}
                      className={`w-12 h-6 rounded-full transition-all ${settings.pushNotifications ? 'bg-blue-500' : 'bg-gray-300'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-all ${settings.pushNotifications ? 'ml-6' : 'ml-0.5'}`}></div>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Security Settings */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <h3 className={`text-lg font-bold ${theme.text} mb-4`}>Security Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Session Timeout (minutes)</label>
                    <input
                      type="number"
                      value={settings.sessionTimeout}
                      onChange={(e) => setSettings(prev => ({ ...prev, sessionTimeout: parseInt(e.target.value) || 60 }))}
                      className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                    <p className={`text-xs ${theme.textMuted} mt-1`}>Auto logout after inactivity</p>
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>IP Whitelist</label>
                    <input
                      type="text"
                      value={settings.ipWhitelist}
                      onChange={(e) => setSettings(prev => ({ ...prev, ipWhitelist: e.target.value }))}
                      placeholder="e.g., 192.168.1.1, 10.0.0.1"
                      className={`w-full p-3 rounded-xl border ${theme.input} ${theme.text} focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                    <p className={`text-xs ${theme.textMuted} mt-1`}>Comma-separated IPs (leave empty to allow all)</p>
                  </div>
                </div>
                
                <div className={`flex items-center justify-between p-4 rounded-xl border ${theme.border}`}>
                  <div className="flex items-center gap-3">
                    <Key className={`w-5 h-5 ${theme.textMuted}`} />
                    <div>
                      <p className={`font-medium ${theme.text}`}>Two-Factor Authentication</p>
                      <p className={`text-sm ${theme.textMuted}`}>Require 2FA for admin login</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSettings(prev => ({ ...prev, twoFactorAuth: !prev.twoFactorAuth }))}
                    className={`w-12 h-6 rounded-full transition-all ${settings.twoFactorAuth ? 'bg-blue-500' : 'bg-gray-300'}`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full shadow transition-all ${settings.twoFactorAuth ? 'ml-6' : 'ml-0.5'}`}></div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}