'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trophy, Medal, Award, TrendingUp } from 'lucide-react';

export default function LeaderboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'month' | 'alltime'>('month');
  const [loading, setLoading] = useState(true);

  const monthlyLeaders = [
    { rank: 1, name: 'Affiliate ****', district: 'Ernakulam', installs: 12, badge: 'Gold', earnings: 240000 },
    { rank: 2, name: 'Affiliate ****', district: 'Kottayam', installs: 10, badge: 'Gold', earnings: 200000 },
    { rank: 3, name: 'Affiliate ****', district: 'Thrissur', installs: 8, badge: 'Silver', earnings: 160000 },
    { rank: 4, name: 'Affiliate ****', district: 'Kozhikode', installs: 7, badge: 'Silver', earnings: 140000 },
    { rank: 5, name: 'Affiliate ****', district: 'Alappuzha', installs: 6, badge: 'Bronze', earnings: 120000 },
  ];

  const alltimeLeaders = [
    { rank: 1, name: 'Affiliate ****', district: 'Ernakulam', installs: 45, badge: 'Gold', earnings: 900000 },
    { rank: 2, name: 'Affiliate ****', district: 'Thrissur', installs: 38, badge: 'Gold', earnings: 760000 },
    { rank: 3, name: 'Affiliate ****', district: 'Kottayam', installs: 32, badge: 'Silver', earnings: 640000 },
    { rank: 4, name: 'Affiliate ****', district: 'Kollam', installs: 28, badge: 'Silver', earnings: 560000 },
    { rank: 5, name: 'Affiliate ****', district: 'Kannur', installs: 24, badge: 'Bronze', earnings: 480000 },
  ];

  useEffect(() => {
    setTimeout(() => setLoading(false), 500);
  }, []);

  const getBadgeColor = (badge: string) => {
    if (badge === 'Gold') return 'bg-yellow-100 text-yellow-800';
    if (badge === 'Silver') return 'bg-gray-100 text-gray-800';
    return 'bg-orange/20 text-orange';
  };

  const getBadgeIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Award className="w-6 h-6 text-orange" />;
    return <span className="w-6 h-6 flex items-center justify-center font-bold text-gray-600">{rank}</span>;
  };

  const leaders = tab === 'month' ? monthlyLeaders : alltimeLeaders;

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-orange border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream p-4 lg:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <button onClick={() => router.back()} className="flex items-center text-navy hover:text-orange transition mb-4">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-navy">Leaderboard</h1>
          <p className="text-gray-600 mt-2">Top performing affiliates</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex gap-4 border-b border-gray-200">
            <button
              onClick={() => setTab('month')}
              className={`pb-3 px-4 font-semibold transition ${
                tab === 'month' ? 'text-orange border-b-2 border-orange' : 'text-gray-500'
              }`}
            >
              This Month
            </button>
            <button
              onClick={() => setTab('alltime')}
              className={`pb-3 px-4 font-semibold transition ${
                tab === 'alltime' ? 'text-orange border-b-2 border-orange' : 'text-gray-500'
              }`}
            >
              All Time
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {leaders.map((leader) => (
            <div key={leader.rank} className="bg-white rounded-xl shadow-lg p-6 flex items-center gap-6">
              <div className="flex-shrink-0">
                {getBadgeIcon(leader.rank)}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-navy text-lg">{leader.name}</h3>
                <p className="text-sm text-gray-600">{leader.district} District</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-navy">{leader.installs}</p>
                <p className="text-xs text-gray-500">Installs</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-green-600">₹{(leader.earnings / 1000).toFixed(0)}K</p>
                <p className="text-xs text-gray-500">Earned</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getBadgeColor(leader.badge)}`}>
                {leader.badge}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-gradient-to-r from-navy to-blue-900 text-white rounded-xl p-8 text-center">
          <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-80" />
          <h3 className="text-xl font-bold mb-2">Keep Going!</h3>
          <p className="opacity-90">Submit more quality leads to climb the leaderboard</p>
        </div>
      </div>
    </div>
  );
}