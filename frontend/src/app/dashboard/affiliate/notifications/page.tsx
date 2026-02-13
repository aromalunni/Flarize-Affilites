'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Bell, CheckCircle, AlertCircle, Info, TrendingUp, Gift, FileText } from 'lucide-react';

export default function NotificationsPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'leads' | 'payments' | 'system'>('all');
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'lead',
      title: 'New Lead Approved',
      message: 'Your lead "Rajesh Kumar" has been approved and assigned to sales team',
      time: '2 hours ago',
      read: false,
      icon: CheckCircle,
      color: 'text-green-600',
      bg: 'bg-green-50'
    },
    {
      id: 2,
      type: 'payment',
      title: 'Commission Credited',
      message: '₹15,000 credited to your wallet for completed installation',
      time: '5 hours ago',
      read: false,
      icon: TrendingUp,
      color: 'text-orange',
      bg: 'bg-orange-50'
    },
    {
      id: 3,
      type: 'system',
      title: 'KYC Approved',
      message: 'Your KYC documents have been verified and approved',
      time: '1 day ago',
      read: true,
      icon: CheckCircle,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      id: 4,
      type: 'lead',
      title: 'Lead Status Updated',
      message: 'Site visit scheduled for lead "Priya Menon" on Dec 25, 2025',
      time: '2 days ago',
      read: true,
      icon: Info,
      color: 'text-purple-600',
      bg: 'bg-purple-50'
    },
    {
      id: 5,
      type: 'payment',
      title: 'Milestone Bonus',
      message: 'Congratulations! You earned ₹5,000 bonus for your first installation',
      time: '3 days ago',
      read: true,
      icon: Gift,
      color: 'text-pink-600',
      bg: 'bg-pink-50'
    },
    {
      id: 6,
      type: 'system',
      title: 'New Training Available',
      message: 'New training module "Solar Installation Basics" is now available',
      time: '4 days ago',
      read: true,
      icon: FileText,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50'
    }
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id: number) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const filteredNotifications = filter === 'all' 
    ? notifications 
    : notifications.filter(n => n.type === filter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-3 sm:p-4 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => router.back()} className="flex items-center text-gray-600 hover:text-orange transition mb-4">
          <ArrowLeft className="w-5 h-5 mr-2" />
          <span className="font-medium">Back</span>
        </button>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-navy">Notifications</h1>
            <p className="text-gray-600 text-sm mt-1">{unreadCount} unread notifications</p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="text-sm font-semibold text-orange hover:text-orange/80 transition"
            >
              Mark all as read
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-xl shadow-md p-2 mb-6 flex gap-2 overflow-x-auto">
          {[
            { value: 'all', label: 'All', count: notifications.length },
            { value: 'leads', label: 'Leads', count: notifications.filter(n => n.type === 'lead').length },
            { value: 'payments', label: 'Payments', count: notifications.filter(n => n.type === 'payment').length },
            { value: 'system', label: 'System', count: notifications.filter(n => n.type === 'system').length }
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value as any)}
              className={`flex-1 min-w-max px-4 py-2 rounded-lg font-semibold transition ${
                filter === tab.value
                  ? 'bg-orange text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {filteredNotifications.length === 0 ? (
            <div className="bg-white rounded-xl shadow-md p-12 text-center">
              <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 font-medium">No notifications in this category</p>
            </div>
          ) : (
            filteredNotifications.map((notification) => {
              const Icon = notification.icon;
              return (
                <div
                  key={notification.id}
                  onClick={() => markAsRead(notification.id)}
                  className={`bg-white rounded-xl shadow-md p-4 cursor-pointer transition hover:shadow-lg ${
                    !notification.read ? 'border-l-4 border-orange' : ''
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 ${notification.bg} rounded-full flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-6 h-6 ${notification.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className={`font-bold text-navy ${!notification.read ? 'text-orange' : ''}`}>
                          {notification.title}
                        </h3>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-orange rounded-full flex-shrink-0 mt-1"></div>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{notification.message}</p>
                      <p className="text-xs text-gray-400">{notification.time}</p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}