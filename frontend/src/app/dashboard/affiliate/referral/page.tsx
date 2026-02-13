'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Copy, Check, Share2, Download, QrCode, Users, TrendingUp } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function ReferralPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [referralData, setReferralData] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    fetchReferralData();
  }, []);

  const fetchReferralData = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/affiliates/referrals`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setReferralData(data);
        setLoading(false);
      } else if (res.status === 401) {
        router.push('/login');
      }
    } catch (err) {
      console.error('Error fetching referral data:', err);
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareLink = async () => {
    if (navigator.share && referralData) {
      try {
        await navigator.share({
          title: 'Join Flarize Affiliate Program',
          text: `Join Flarize and earn commissions! Use my referral code: ${referralData.referral_code}`,
          url: referralData.referral_link
        });
      } catch (err) {
        console.log('Share failed:', err);
      }
    } else {
      copyToClipboard(referralData.referral_link);
    }
  };

  // Generate QR Code using canvas
  const generateQRCode = () => {
    if (!qrCanvasRef.current || !referralData) return;

    const canvas = qrCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Simple QR code generation (for production, use a library like qrcode)
    // This is a placeholder - you should use 'qrcode' npm package
    const size = 200;
    canvas.width = size;
    canvas.height = size;

    // White background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);

    // For now, display the link as text (replace with actual QR library)
    ctx.fillStyle = '#000000';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('QR Code', size / 2, size / 2 - 20);
    ctx.fillText(referralData.referral_code, size / 2, size / 2);
    ctx.fillText('(Use qrcode library)', size / 2, size / 2 + 20);
  };

  const downloadQRCode = () => {
    if (!qrCanvasRef.current) return;

    const link = document.createElement('a');
    link.download = `flarize-referral-${referralData?.referral_code}.png`;
    link.href = qrCanvasRef.current.toDataURL();
    link.click();
  };

  useEffect(() => {
    if (showQR && referralData) {
      generateQRCode();
    }
  }, [showQR, referralData]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#EFAC35] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading referral data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Referral Program</h1>
          <p className="text-gray-600">Share your referral link and earn rewards when your referrals succeed!</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-[#EFAC35]" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{referralData?.total_referrals || 0}</p>
            <p className="text-sm text-gray-600 mt-1">Total Referrals</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {referralData?.referrals?.filter((r: any) => r.status === 'approved').length || 0}
            </p>
            <p className="text-sm text-gray-600 mt-1">Active Referrals</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <Share2 className="w-8 h-8 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              ₹{referralData?.referrals?.reduce((sum: number, r: any) => sum + (r.earnings || 0), 0).toFixed(2) || '0.00'}
            </p>
            <p className="text-sm text-gray-600 mt-1">Referral Earnings</p>
          </div>
        </div>

        {/* Referral Link Card */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Referral Link</h2>

          <div className="space-y-4">
            {/* Referral Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Referral Code</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={referralData?.referral_code || ''}
                  readOnly
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 font-mono text-lg"
                />
                <button
                  onClick={() => copyToClipboard(referralData?.referral_code)}
                  className="btn bg-[#EFAC35] text-white hover:bg-[#D99A2B] px-6 py-3 rounded-lg flex items-center justify-center gap-2 min-h-[48px]"
                >
                  {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            {/* Referral URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Referral URL</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={referralData?.referral_link || ''}
                  readOnly
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-sm"
                />
                <button
                  onClick={shareLink}
                  className="btn bg-blue-600 text-white hover:bg-blue-700 px-6 py-3 rounded-lg flex items-center justify-center gap-2 min-h-[48px]"
                >
                  <Share2 className="w-5 h-5" />
                  Share
                </button>
              </div>
            </div>

            {/* QR Code Section */}
            <div className="pt-4 border-t border-gray-200">
              <button
                onClick={() => setShowQR(!showQR)}
                className="btn bg-gray-800 text-white hover:bg-gray-900 px-6 py-3 rounded-lg flex items-center gap-2 min-h-[48px]"
              >
                <QrCode className="w-5 h-5" />
                {showQR ? 'Hide QR Code' : 'Show QR Code'}
              </button>

              {showQR && (
                <div className="mt-4 p-6 bg-gray-50 rounded-lg border border-gray-200 text-center">
                  <canvas
                    ref={qrCanvasRef}
                    className="mx-auto border-4 border-white shadow-lg rounded-lg"
                  />
                  <p className="mt-4 text-sm text-gray-600 mb-4">
                    Scan this QR code to visit your referral link
                  </p>
                  <button
                    onClick={downloadQRCode}
                    className="btn bg-[#EFAC35] text-white hover:bg-[#D99A2B] px-6 py-2 rounded-lg flex items-center gap-2 mx-auto"
                  >
                    <Download className="w-5 h-5" />
                    Download QR Code
                  </button>
                  <p className="mt-3 text-xs text-gray-500">
                    Note: For production, install <code className="bg-gray-200 px-2 py-1 rounded">qrcode</code> package for proper QR generation
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Referrals List */}
        {referralData?.referrals && referralData.referrals.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Referrals</h2>

            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">District</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Earnings</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {referralData.referrals.map((ref: any, idx: number) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900">{ref.name || 'N/A'}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{ref.district || 'N/A'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${ref.status === 'approved' ? 'bg-green-100 text-green-800' :
                            ref.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                          }`}>
                          {ref.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        ₹{ref.earnings?.toFixed(2) || '0.00'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {ref.joined_at ? new Date(ref.joined_at).toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty State */}
        {(!referralData?.referrals || referralData.referrals.length === 0) && (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center border border-gray-200">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Referrals Yet</h3>
            <p className="text-gray-600 mb-6">Share your referral link to start earning commissions!</p>
            <button
              onClick={shareLink}
              className="btn bg-[#EFAC35] text-white hover:bg-[#D99A2B] px-8 py-3 rounded-lg inline-flex items-center gap-2"
            >
              <Share2 className="w-5 h-5" />
              Share Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}