'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  BarChart3, FileText, Wallet, DollarSign, Clock, Bell, User, 
  HelpCircle, LogOut, Menu, X, Plus, Link2, GraduationCap, Trophy,
  Sun, Moon, CheckCircle, AlertCircle, Loader2, MapPin, Phone, Home,
  Zap, IndianRupee, ArrowLeft, Hash
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const KERALA_DISTRICTS = [
  'Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha', 'Kottayam',
  'Idukki', 'Ernakulam', 'Thrissur', 'Palakkad', 'Malappuram',
  'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod'
];

export default function SubmitLeadPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [leadId, setLeadId] = useState('');
  const [commission, setCommission] = useState(0);

  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    district: '',
    city: '',
    pincode: '',
    address: '',
    landmark: '',
    property_type: 'residential',
    roof_type: 'concrete',
    monthly_bill: '',
    system_size: '',
    notes: ''
  });

  const getToken = () => localStorage.getItem('token');

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    if (userData.is_admin) {
      router.push('/dashboard/admin');
      return;
    }
    if (localStorage.getItem('darkMode') === 'true') setDarkMode(true);
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const token = getToken();
    if (!token) {
      router.push('/');
      return;
    }

    // Validation
    if (!formData.customer_name || !formData.customer_phone || !formData.district) {
      setError('Please fill customer name, phone, and district');
      setLoading(false);
      return;
    }

    if (!formData.city || !formData.pincode || !formData.address) {
      setError('Please fill city, pincode, and address');
      setLoading(false);
      return;
    }

    if (formData.customer_phone.length < 10) {
      setError('Please enter a valid 10-digit phone number');
      setLoading(false);
      return;
    }

    if (formData.pincode.length !== 6) {
      setError('Please enter a valid 6-digit pincode');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/leads/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          monthly_bill: formData.monthly_bill ? parseFloat(formData.monthly_bill) : null,
          system_size: formData.system_size ? parseFloat(formData.system_size) : null
        })
      });

      if (res.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/');
        return;
      }

      const data = await res.json();

      if (res.ok) {
        setLeadId(data.lead_id);
        setCommission(data.potential_commission);
        setSuccess(true);
        setFormData({
          customer_name: '',
          customer_phone: '',
          customer_email: '',
          district: '',
          city: '',
          pincode: '',
          address: '',
          landmark: '',
          property_type: 'residential',
          roof_type: 'concrete',
          monthly_bill: '',
          system_size: '',
          notes: ''
        });
      } else {
        setError(data.detail || 'Failed to submit lead');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const menuItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard/affiliate' },
    { icon: Plus, label: 'Submit Lead', path: '/dashboard/affiliate/submit-lead', active: true },
    { icon: FileText, label: 'My Leads', path: '/dashboard/affiliate/my-leads' },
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
    input: darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800',
    menuActive: 'bg-[#EFAC35] text-white',
    menuInactive: darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-[#FFF8E7]',
  };

  if (success) {
    return (
      <div className={`min-h-screen ${theme.bg} flex items-center justify-center p-4`}>
        <div className={`${theme.card} rounded-2xl shadow-xl p-8 max-w-md w-full text-center border ${theme.border}`}>
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className={`text-2xl font-bold ${theme.text} mb-2`}>Lead Submitted!</h2>
          <p className={`${theme.textMuted} mb-2`}>Lead ID: <span className="font-bold text-[#EFAC35]">{leadId}</span></p>
          <p className={`${theme.textMuted} mb-6`}>Potential Commission: <span className="font-bold text-green-600">₹{commission.toLocaleString()}</span></p>
          <div className="space-y-3">
            <button
              onClick={() => setSuccess(false)}
              className="w-full py-3 bg-[#EFAC35] text-white rounded-xl font-semibold hover:bg-[#D99A2B] transition"
            >
              Submit Another Lead
            </button>
            <button
              onClick={() => router.push('/dashboard/affiliate/my-leads')}
              className={`w-full py-3 border ${theme.border} ${theme.text} rounded-xl font-semibold hover:bg-gray-100 transition`}
            >
              View My Leads
            </button>
          </div>
        </div>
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
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className={`text-xl font-bold ${theme.text}`}>Flarize</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <X className={`w-6 h-6 ${theme.text}`} />
          </button>
        </div>

        <nav className="p-4 space-y-1 max-h-[calc(100vh-200px)] overflow-y-auto">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={() => router.push(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition ${item.active ? theme.menuActive : theme.menuInactive}`}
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
            <button onClick={() => router.push('/dashboard/affiliate')} className={`flex items-center gap-2 ${theme.textMuted}`}>
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Back</span>
            </button>
          </div>
          <h1 className={`text-xl font-bold ${theme.text}`}>Submit New Lead</h1>
          <div className="w-20"></div>
        </header>

        <main className="p-4 lg:p-6">
          <div className={`${theme.card} rounded-2xl shadow-sm border ${theme.border} p-6 max-w-3xl mx-auto`}>
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Customer Info */}
              <div className="mb-6">
                <h3 className={`font-semibold ${theme.text} mb-4 flex items-center gap-2`}>
                  <User className="w-5 h-5 text-[#EFAC35]" />
                  Customer Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>
                      Customer Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.customer_name}
                      onChange={(e) => setFormData({...formData, customer_name: e.target.value})}
                      className={`w-full p-3 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                      placeholder="Full name"
                      required
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${theme.textMuted}`} />
                      <input
                        type="tel"
                        value={formData.customer_phone}
                        onChange={(e) => setFormData({...formData, customer_phone: e.target.value.replace(/\D/g, '').slice(0, 10)})}
                        className={`w-full p-3 pl-10 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                        placeholder="10-digit mobile"
                        required
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Email (Optional)</label>
                    <input
                      type="email"
                      value={formData.customer_email}
                      onChange={(e) => setFormData({...formData, customer_email: e.target.value})}
                      className={`w-full p-3 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                      placeholder="customer@email.com"
                    />
                  </div>
                </div>
              </div>

              {/* Address Info */}
              <div className="mb-6">
                <h3 className={`font-semibold ${theme.text} mb-4 flex items-center gap-2`}>
                  <MapPin className="w-5 h-5 text-[#EFAC35]" />
                  Address Details <span className="text-red-500 text-sm">(All required)</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>
                      District <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.district}
                      onChange={(e) => setFormData({...formData, district: e.target.value})}
                      className={`w-full p-3 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35] appearance-none`}
                      required
                    >
                      <option value="">Select District</option>
                      {KERALA_DISTRICTS.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>
                      City <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({...formData, city: e.target.value})}
                      className={`w-full p-3 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                      placeholder="City name"
                      required
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>
                      Pincode <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Hash className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${theme.textMuted}`} />
                      <input
                        type="text"
                        value={formData.pincode}
                        onChange={(e) => setFormData({...formData, pincode: e.target.value.replace(/\D/g, '').slice(0, 6)})}
                        className={`w-full p-3 pl-10 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                        placeholder="6-digit"
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>
                    Full Address <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    rows={2}
                    className={`w-full p-3 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                    placeholder="House/Building name, Street, Area"
                    required
                  />
                </div>
                <div className="mt-4">
                  <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Landmark</label>
                  <input
                    type="text"
                    value={formData.landmark}
                    onChange={(e) => setFormData({...formData, landmark: e.target.value})}
                    className={`w-full p-3 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                    placeholder="Nearby landmark (temple, school, etc.)"
                  />
                </div>
              </div>

              {/* Property Info */}
              <div className="mb-6">
                <h3 className={`font-semibold ${theme.text} mb-4 flex items-center gap-2`}>
                  <Home className="w-5 h-5 text-[#EFAC35]" />
                  Property Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Property Type</label>
                    <select
                      value={formData.property_type}
                      onChange={(e) => setFormData({...formData, property_type: e.target.value})}
                      className={`w-full p-3 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                    >
                      <option value="residential">Residential</option>
                      <option value="commercial">Commercial</option>
                      <option value="industrial">Industrial</option>
                      <option value="agricultural">Agricultural</option>
                    </select>
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Roof Type</label>
                    <select
                      value={formData.roof_type}
                      onChange={(e) => setFormData({...formData, roof_type: e.target.value})}
                      className={`w-full p-3 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                    >
                      <option value="concrete">Concrete/RCC</option>
                      <option value="tiled">Tiled</option>
                      <option value="metal">Metal Sheet</option>
                      <option value="asbestos">Asbestos</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* System Info */}
              <div className="mb-6">
                <h3 className={`font-semibold ${theme.text} mb-4 flex items-center gap-2`}>
                  <Zap className="w-5 h-5 text-[#EFAC35]" />
                  System Requirements
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Monthly Bill (₹)</label>
                    <div className="relative">
                      <IndianRupee className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${theme.textMuted}`} />
                      <input
                        type="number"
                        value={formData.monthly_bill}
                        onChange={(e) => setFormData({...formData, monthly_bill: e.target.value})}
                        className={`w-full p-3 pl-10 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                        placeholder="e.g., 5000"
                      />
                    </div>
                  </div>
                  <div>
                    <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>System Size (kW)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={formData.system_size}
                      onChange={(e) => setFormData({...formData, system_size: e.target.value})}
                      className={`w-full p-3 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                      placeholder="e.g., 3, 5, 10"
                    />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="mb-6">
                <label className={`block text-sm font-medium ${theme.textMuted} mb-2`}>Additional Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  rows={3}
                  className={`w-full p-3 rounded-xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
                  placeholder="Any additional information..."
                />
              </div>

              {/* Commission Info */}
              <div className={`p-4 rounded-xl ${darkMode ? 'bg-green-500/10 border-green-500/30' : 'bg-green-50 border-green-200'} border mb-6`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className={`font-semibold ${darkMode ? 'text-green-400' : 'text-green-700'}`}>Earn ₹2,000 - ₹5,000 per conversion!</p>
                    <p className={`text-sm ${darkMode ? 'text-green-400/70' : 'text-green-600'}`}>Commission based on system size</p>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-[#EFAC35] text-white rounded-xl font-semibold hover:bg-[#D99A2B] transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    Submit Lead
                  </>
                )}
              </button>
            </form>
          </div>
        </main>
      </div>

      {/* Overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
    </div>
  );
}