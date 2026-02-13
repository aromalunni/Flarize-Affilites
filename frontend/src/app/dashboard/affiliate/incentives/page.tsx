'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Menu, X, LogOut, User, FileText, Wallet, GraduationCap, Trophy, 
  DollarSign, Clock, Plus, Link2, Bell, HelpCircle, BarChart3, 
  MessageCircle, ChevronRight, TrendingUp, Gift, Award, Star,
  Target, Zap, Crown, Shield, ArrowLeft
} from 'lucide-react';

export default function IncentivesPage() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUserName(userData.full_name || userData.email || 'Affiliate');
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const menuItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard/affiliate' },
    { icon: MessageCircle, label: 'AI Assistant', path: '/dashboard/affiliate/chat' },
    { icon: Plus, label: 'Submit Lead', path: '/dashboard/affiliate/submit-lead' },
    { icon: FileText, label: 'My Leads', path: '/dashboard/affiliate/my-leads' },
    { icon: Clock, label: 'Follow-ups', path: '/dashboard/affiliate/follow-ups' },
    { icon: Wallet, label: 'Wallet', path: '/dashboard/affiliate/wallet' },
    { icon: Link2, label: 'Referral Center', path: '/dashboard/affiliate/referral' },
    { icon: DollarSign, label: 'Incentives', path: '/dashboard/affiliate/incentives', active: true },
    { icon: GraduationCap, label: 'Training', path: '/dashboard/affiliate/training' },
    { icon: Trophy, label: 'Leaderboard', path: '/dashboard/affiliate/leaderboard' },
    { icon: Bell, label: 'Notifications', path: '/dashboard/affiliate/notifications' },
    { icon: User, label: 'Profile', path: '/dashboard/affiliate/profile' },
    { icon: HelpCircle, label: 'Help & Support', path: '/dashboard/affiliate/help' },
  ];

  const tiers = [
    { 
      name: 'Bronze', 
      icon: Shield, 
      color: 'from-amber-600 to-amber-700', 
      textColor: 'text-amber-600',
      bgLight: 'bg-amber-50',
      commission: '15%', 
      requirement: '0-5 Leads',
      benefits: ['Basic Support', '15% Commission', 'Weekly Payouts'],
      current: false
    },
    { 
      name: 'Silver', 
      icon: Award, 
      color: 'from-gray-400 to-gray-500', 
      textColor: 'text-gray-500',
      bgLight: 'bg-gray-50',
      commission: '18%', 
      requirement: '6-15 Leads',
      benefits: ['Priority Support', '18% Commission', 'Bi-weekly Payouts', 'Training Access'],
      current: true
    },
    { 
      name: 'Gold', 
      icon: Star, 
      color: 'from-yellow-400 to-yellow-500', 
      textColor: 'text-yellow-500',
      bgLight: 'bg-yellow-50',
      commission: '22%', 
      requirement: '16-30 Leads',
      benefits: ['Dedicated Manager', '22% Commission', 'Weekly Payouts', 'Premium Training', 'Bonus Rewards'],
      current: false
    },
    { 
      name: 'Platinum', 
      icon: Crown, 
      color: 'from-purple-500 to-purple-600', 
      textColor: 'text-purple-500',
      bgLight: 'bg-purple-50',
      commission: '25%', 
      requirement: '30+ Leads',
      benefits: ['VIP Support', '25% Commission', 'Daily Payouts', 'Exclusive Events', 'Special Bonuses', 'Custom Marketing'],
      current: false
    },
  ];

  const bonuses = [
    { title: 'First Lead Bonus', amount: '₹500', icon: Zap, description: 'Submit your first lead', status: 'completed' },
    { title: 'Weekly Target', amount: '₹2,000', icon: Target, description: '5 leads this week', status: 'in-progress', progress: 60 },
    { title: 'Monthly Champion', amount: '₹10,000', icon: Trophy, description: 'Top performer of month', status: 'locked' },
    { title: 'Referral Bonus', amount: '₹1,000', icon: Gift, description: 'Per referred affiliate', status: 'available' },
  ];

  const recentEarnings = [
    { date: 'Today', lead: 'Rajesh Kumar', amount: 15000, type: 'Commission' },
    { date: 'Yesterday', lead: 'Priya Menon', amount: 12000, type: 'Commission' },
    { date: '2 days ago', lead: 'Weekly Bonus', amount: 2000, type: 'Bonus' },
    { date: '3 days ago', lead: 'Amit Shah', amount: 18000, type: 'Commission' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="h-full flex flex-col">
          <div className="p-5 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#F97316] rounded-lg flex items-center justify-center">
                  <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-[#F97316]">Flarize</h1>
                  <p className="text-[10px] text-gray-500">Affiliate Portal</p>
                </div>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-500">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#F97316] rounded-full flex items-center justify-center text-white font-bold">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800 truncate">{userName}</p>
                <p className="text-xs text-gray-500">Active Member</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto p-3">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <button
                  key={index}
                  onClick={() => { router.push(item.path); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl mb-1 transition ${
                    item.active ? 'bg-[#F97316] text-white' : 'text-gray-700 hover:bg-orange-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium text-sm">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-3 border-t border-gray-200">
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-500 hover:bg-red-50 transition">
              <LogOut className="w-5 h-5" />
              <span className="font-medium text-sm">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        <header className="lg:hidden bg-white shadow-sm p-4 flex items-center justify-between sticky top-0 z-40">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-600">
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold text-gray-800">Incentives</h1>
          <div className="w-8 h-8 bg-[#F97316] rounded-full flex items-center justify-center text-white font-bold text-sm">
            {userName.charAt(0).toUpperCase()}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <div className="max-w-6xl mx-auto">
            {/* Back Button - Desktop */}
            <button onClick={() => router.push('/dashboard/affiliate')} className="hidden lg:flex items-center gap-2 text-gray-600 hover:text-[#F97316] mb-4 transition">
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Back to Dashboard</span>
            </button>

            {/* Header */}
            <div className="mb-6">
              <h2 className="text-xl lg:text-2xl font-bold text-gray-800">Incentives & Commission</h2>
              <p className="text-gray-600 text-sm">Track your earnings and unlock higher commission tiers</p>
            </div>

            {/* Current Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-4 text-white">
                <DollarSign className="w-6 h-6 mb-2 opacity-80" />
                <p className="text-xs opacity-80">Total Earned</p>
                <p className="text-xl font-bold">₹1,25,000</p>
              </div>
              <div className="bg-gradient-to-br from-[#F97316] to-orange-500 rounded-xl p-4 text-white">
                <TrendingUp className="w-6 h-6 mb-2 opacity-80" />
                <p className="text-xs opacity-80">This Month</p>
                <p className="text-xl font-bold">₹45,000</p>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white">
                <Award className="w-6 h-6 mb-2 opacity-80" />
                <p className="text-xs opacity-80">Current Tier</p>
                <p className="text-xl font-bold">Silver</p>
              </div>
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white">
                <Target className="w-6 h-6 mb-2 opacity-80" />
                <p className="text-xs opacity-80">Commission Rate</p>
                <p className="text-xl font-bold">18%</p>
              </div>
            </div>

            {/* Commission Tiers */}
            <div className="bg-white rounded-xl shadow-sm p-4 lg:p-6 mb-6">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Crown className="w-5 h-5 text-[#F97316]" />
                Commission Tiers
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {tiers.map((tier, index) => {
                  const Icon = tier.icon;
                  return (
                    <div key={index} className={`relative rounded-xl border-2 p-4 transition ${tier.current ? 'border-[#F97316] shadow-lg' : 'border-gray-200'}`}>
                      {tier.current && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#F97316] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          CURRENT
                        </div>
                      )}
                      <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${tier.color} flex items-center justify-center mb-3`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <h4 className="font-bold text-gray-800">{tier.name}</h4>
                      <p className={`text-2xl font-bold ${tier.textColor}`}>{tier.commission}</p>
                      <p className="text-xs text-gray-500 mb-3">{tier.requirement}</p>
                      <ul className="space-y-1">
                        {tier.benefits.map((benefit, i) => (
                          <li key={i} className="text-xs text-gray-600 flex items-center gap-1">
                            <ChevronRight className="w-3 h-3 text-[#F97316]" />
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bonuses & Recent Earnings */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Bonuses */}
              <div className="bg-white rounded-xl shadow-sm p-4">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Gift className="w-5 h-5 text-[#F97316]" />
                  Bonus Opportunities
                </h3>
                <div className="space-y-3">
                  {bonuses.map((bonus, index) => {
                    const Icon = bonus.icon;
                    return (
                      <div key={index} className={`p-3 rounded-xl border ${bonus.status === 'completed' ? 'bg-green-50 border-green-200' : bonus.status === 'locked' ? 'bg-gray-50 border-gray-200 opacity-60' : 'bg-orange-50 border-orange-200'}`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${bonus.status === 'completed' ? 'bg-green-500' : bonus.status === 'locked' ? 'bg-gray-400' : 'bg-[#F97316]'}`}>
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <p className="font-semibold text-sm text-gray-800">{bonus.title}</p>
                              <p className="font-bold text-[#F97316]">{bonus.amount}</p>
                            </div>
                            <p className="text-xs text-gray-500">{bonus.description}</p>
                            {bonus.progress && (
                              <div className="mt-2 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                <div className="h-full bg-[#F97316] rounded-full" style={{ width: `${bonus.progress}%` }}></div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Earnings */}
              <div className="bg-white rounded-xl shadow-sm p-4">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#F97316]" />
                  Recent Earnings
                </h3>
                <div className="space-y-3">
                  {recentEarnings.map((earning, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${earning.type === 'Bonus' ? 'bg-purple-500' : 'bg-green-500'}`}>
                          {earning.type === 'Bonus' ? <Gift className="w-5 h-5 text-white" /> : <DollarSign className="w-5 h-5 text-white" />}
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-gray-800">{earning.lead}</p>
                          <p className="text-xs text-gray-500">{earning.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-500">+₹{earning.amount.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">{earning.type}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="w-full mt-4 text-[#F97316] font-medium text-sm flex items-center justify-center gap-1">
                  View All Earnings <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
}