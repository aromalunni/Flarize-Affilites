'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Menu, X, LogOut, User, FileText, Wallet, GraduationCap, Trophy, 
  DollarSign, Clock, Plus, Link2, Bell, HelpCircle, BarChart3, 
  MessageCircle, Sun, Moon, ChevronDown, Search,
  Phone, Mail, MessageSquare, FileQuestion, Book, Video, ExternalLink
} from 'lucide-react';

export default function HelpSupportPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userName, setUserName] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUserName(userData.full_name || userData.email || 'Affiliate');
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode === 'true') {
      setDarkMode(true);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode.toString());
  }, [darkMode]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const menuItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard/affiliate', active: false },
    { icon: Plus, label: 'Submit Lead', path: '/dashboard/affiliate/submit-lead', active: false },
    { icon: FileText, label: 'My Leads', path: '/dashboard/affiliate/my-leads', active: false },
    { icon: Clock, label: 'Follow-ups', path: '/dashboard/affiliate/follow-ups', active: false },
    { icon: Wallet, label: 'Wallet', path: '/dashboard/affiliate/wallet', active: false },
    { icon: Link2, label: 'Referral Center', path: '/dashboard/affiliate/referral', active: false },
    { icon: DollarSign, label: 'Incentives', path: '/dashboard/affiliate/incentives', active: false },
    { icon: GraduationCap, label: 'Training', path: '/dashboard/affiliate/training', active: false },
    { icon: Trophy, label: 'Leaderboard', path: '/dashboard/affiliate/leaderboard', active: false },
    { icon: Bell, label: 'Notifications', path: '/dashboard/affiliate/notifications', active: false },
    { icon: User, label: 'Profile', path: '/dashboard/affiliate/profile', active: false },
    { icon: HelpCircle, label: 'Help & Support', path: '/dashboard/affiliate/help', active: true },
  ];

  const faqs = [
    {
      question: 'How do I submit a new lead?',
      answer: 'To submit a new lead, click on "Submit Lead" in the sidebar menu or use the Quick Actions button on the dashboard. Fill in the customer details including name, phone number, email, and location. Once submitted, you can track the lead status in "My Leads".'
    },
    {
      question: 'How are commissions calculated?',
      answer: 'Commissions are calculated based on your tier level: Bronze (15%), Silver (18%), Gold (22%), and Platinum (25%). The commission is applied to the total value of converted leads. You can view your current tier and earnings in the Incentives section.'
    },
    {
      question: 'When do I receive my payments?',
      answer: 'Payments are processed weekly on Fridays. Once your earnings reach the minimum withdrawal threshold of ₹1,000, you can request a withdrawal from the Wallet section. Withdrawals are typically processed within 3-5 business days.'
    },
    {
      question: 'How can I improve my conversion rate?',
      answer: 'Check out our Training section for tips and best practices. Key strategies include: following up within 24 hours, understanding customer needs, providing accurate information about solar benefits, and maintaining regular communication.'
    },
    {
      question: 'What documents do I need for KYC verification?',
      answer: 'For KYC verification, you need to submit: 1) A valid government ID (Aadhaar, PAN, or Passport), 2) Address proof, and 3) Bank account details for payment processing. Upload these in the Profile section.'
    },
    {
      question: 'How do I refer other affiliates?',
      answer: 'Go to the Referral Center to get your unique referral link. Share this link with potential affiliates. When they sign up and make their first conversion, you earn a referral bonus.'
    },
  ];

  const contactOptions = [
    { icon: Phone, title: 'Call Us', description: 'Mon-Sat, 9AM-6PM IST', action: '+91 1800-XXX-XXXX', color: 'bg-green-600' },
    { icon: Mail, title: 'Email Support', description: 'Response within 24 hours', action: 'support@flarize.com', color: 'bg-blue-600' },
    { icon: MessageSquare, title: 'Live Chat', description: 'Chat with AI Assistant', action: 'Start Chat', color: 'bg-purple-600', path: '/dashboard/affiliate/chat' },
  ];

  const resources = [
    { icon: Book, title: 'User Guide', description: 'Complete platform documentation', color: 'bg-blue-500' },
    { icon: Video, title: 'Video Tutorials', description: 'Step-by-step video guides', color: 'bg-red-500' },
    { icon: FileQuestion, title: 'FAQ Library', description: 'Browse all questions', color: 'bg-[#EFAC35]' },
  ];

  const theme = {
    bg: darkMode ? 'bg-[#0f172a]' : 'bg-[#FFFDF7]',
    sidebar: darkMode ? 'bg-[#1e293b]' : 'bg-white',
    card: darkMode ? 'bg-[#1e293b]' : 'bg-white',
    text: darkMode ? 'text-white' : 'text-gray-800',
    textMuted: darkMode ? 'text-gray-400' : 'text-gray-500',
    border: darkMode ? 'border-gray-700' : 'border-gray-200',
    hover: darkMode ? 'hover:bg-gray-700' : 'hover:bg-[#FFF8E7]',
    menuActive: 'bg-[#EFAC35] text-white',
    menuInactive: darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-[#FFF8E7]',
    input: darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white text-gray-800 border-gray-200',
  };

  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`min-h-screen ${theme.bg}`}>
      {/* Sidebar - Fixed Position */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 ${theme.sidebar} shadow-xl transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} border-r ${theme.border} flex flex-col`}>
        {/* Logo */}
        <div className={`p-4 border-b ${theme.border} flex-shrink-0`}>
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

        {/* User Info */}
        <div className={`p-3 border-b ${theme.border} flex-shrink-0`}>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#EFAC35] rounded-full flex items-center justify-center text-white font-bold shadow-md">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`font-semibold text-sm ${theme.text} truncate`}>{userName}</p>
              <p className={`text-xs ${theme.textMuted}`}>Active</p>
            </div>
            <button 
              onClick={() => setDarkMode(!darkMode)} 
              className={`p-2 rounded-lg transition-all ${darkMode ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-100 text-gray-600'}`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                onClick={() => { router.push(item.path); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 transition-all text-sm ${
                  item.active ? theme.menuActive : theme.menuInactive
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className={`p-2 border-t ${theme.border} flex-shrink-0`}>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-500/10 transition text-sm">
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:ml-64 min-h-screen">
        {/* Mobile Header */}
        <header className={`lg:hidden ${theme.sidebar} shadow-sm p-4 flex items-center justify-between sticky top-0 z-40 border-b ${theme.border}`}>
          <button onClick={() => setSidebarOpen(true)} className={theme.text}>
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-[#EFAC35] rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">F</span>
            </div>
            <h1 className={`text-lg font-bold ${theme.text}`}>Help & Support</h1>
          </div>
          <button 
            onClick={() => setDarkMode(!darkMode)} 
            className={`p-2.5 rounded-xl ${darkMode ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-100 text-gray-600'}`}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <div className="max-w-5xl mx-auto">
            {/* Header */}
            <div className="mb-8 text-center">
              <h2 className={`text-3xl font-bold ${theme.text} mb-2`}>How can we help you?</h2>
              <p className={theme.textMuted}>Search our knowledge base or contact support</p>
            </div>

            {/* Search */}
            <div className="mb-8">
              <div className="relative max-w-2xl mx-auto">
                <Search className={`absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 ${theme.textMuted}`} />
                <input
                  type="text"
                  placeholder="Search for answers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full pl-14 pr-5 py-4 rounded-2xl border ${theme.input} focus:outline-none focus:ring-2 focus:ring-[#EFAC35] text-lg`}
                />
              </div>
            </div>

            {/* Contact Options */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
              {contactOptions.map((option, index) => {
                const Icon = option.icon;
                return (
                  <button
                    key={index}
                    onClick={() => option.path && router.push(option.path)}
                    className={`${theme.card} rounded-2xl border ${theme.border} p-6 text-left ${theme.hover} transition-all shadow-sm`}
                  >
                    <div className={`w-14 h-14 ${option.color} rounded-xl flex items-center justify-center mb-4 shadow-md`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className={`font-bold text-lg ${theme.text} mb-1`}>{option.title}</h3>
                    <p className={`text-sm ${theme.textMuted} mb-2`}>{option.description}</p>
                    <p className="text-[#EFAC35] font-semibold">{option.action}</p>
                  </button>
                );
              })}
            </div>

            {/* FAQ */}
            <div className={`${theme.card} rounded-2xl border ${theme.border} p-6 mb-8 shadow-sm`}>
              <h3 className={`text-xl font-bold ${theme.text} mb-6`}>Frequently Asked Questions</h3>
              <div className="space-y-3">
                {filteredFaqs.map((faq, index) => (
                  <div key={index} className={`border ${theme.border} rounded-xl overflow-hidden`}>
                    <button
                      onClick={() => setExpandedFaq(expandedFaq === index ? null : index)}
                      className={`w-full flex items-center justify-between p-5 text-left ${theme.hover} transition`}
                    >
                      <span className={`font-semibold ${theme.text}`}>{faq.question}</span>
                      <ChevronDown className={`w-5 h-5 ${theme.textMuted} transition-transform ${expandedFaq === index ? 'rotate-180' : ''}`} />
                    </button>
                    {expandedFaq === index && (
                      <div className={`px-5 pb-5 ${theme.textMuted}`}>
                        <p className="leading-relaxed">{faq.answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {filteredFaqs.length === 0 && (
                <p className={`text-center ${theme.textMuted} py-8`}>No results found for "{searchQuery}"</p>
              )}
            </div>

            {/* Resources */}
            <div className="mb-8">
              <h3 className={`text-xl font-bold ${theme.text} mb-4`}>Helpful Resources</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {resources.map((resource, index) => {
                  const Icon = resource.icon;
                  return (
                    <button
                      key={index}
                      className={`${theme.card} rounded-2xl border ${theme.border} p-5 text-left ${theme.hover} transition-all flex items-center gap-4 shadow-sm`}
                    >
                      <div className={`w-12 h-12 ${resource.color} rounded-xl flex items-center justify-center flex-shrink-0 shadow-md`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className={`font-semibold ${theme.text}`}>{resource.title}</h4>
                        <p className={`text-sm ${theme.textMuted}`}>{resource.description}</p>
                      </div>
                      <ExternalLink className={`w-5 h-5 ${theme.textMuted}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CTA */}
            <div className="bg-gradient-to-r from-[#EFAC35] to-[#F5C563] rounded-2xl p-8 text-center text-white shadow-lg">
              <h3 className="text-2xl font-bold mb-2">Still need help?</h3>
              <p className="opacity-90 mb-6">Our support team is always here to assist you</p>
              <button 
                onClick={() => router.push('/dashboard/affiliate/chat')}
                className="bg-white text-[#EFAC35] px-8 py-3 rounded-xl font-bold hover:bg-gray-100 transition inline-flex items-center gap-2 shadow-md"
              >
                <MessageCircle className="w-5 h-5" />
                Chat with AI Assistant
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* Floating Chat Button */}
      <button
        onClick={() => router.push('/dashboard/affiliate/chat')}
        className="fixed bottom-6 right-6 w-16 h-16 bg-[#EFAC35] rounded-full shadow-xl flex items-center justify-center text-white hover:bg-[#D99A2B] transition-all z-50 hover:scale-110"
      >
        <MessageCircle className="w-7 h-7" />
      </button>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
}