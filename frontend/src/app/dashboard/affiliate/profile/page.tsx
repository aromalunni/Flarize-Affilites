'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, X, LogOut, User, FileText, Wallet, GraduationCap, Trophy, DollarSign, Clock, Plus, Link2, Bell, HelpCircle, BarChart3, MessageCircle, Sun, Moon, Phone, Mail, MapPin, Camera, CheckCircle, AlertCircle, Shield, CreditCard, ChevronRight } from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userName, setUserName] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState<'profile' | 'kyc' | 'bank'>('profile');
  const [cameraActive, setCameraActive] = useState(false);
  const [captureFor, setCaptureFor] = useState<string>('');

  const [profilePic, setProfilePic] = useState<string>('');
  const [affiliateNumber, setAffiliateNumber] = useState('');
  const [formData, setFormData] = useState({ full_name: '', email: '', phone: '', alternate_phone: '', date_of_birth: '', gender: '', address_line1: '', address_line2: '', landmark: '', city: '', district: '', state: '', pincode: '' });

  const [kycDocType, setKycDocType] = useState<'aadhaar' | 'pan' | 'driving' | 'voter'>('aadhaar');
  const [kycDocNumber, setKycDocNumber] = useState('');
  const [kycDocName, setKycDocName] = useState('');
  const [kycDocDob, setKycDocDob] = useState('');
  const [kycFrontPhoto, setKycFrontPhoto] = useState<string>('');
  const [kycBackPhoto, setKycBackPhoto] = useState<string>('');
  const [pccFile, setPccFile] = useState<File | null>(null);
  const [kycStatus, setKycStatus] = useState('not_submitted');

  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [branchName, setBranchName] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [bankProofPhoto, setBankProofPhoto] = useState<string>('');
  const [bankStatus, setBankStatus] = useState('not_submitted');
  const [upiId, setUpiId] = useState('');

  const [showPanSection, setShowPanSection] = useState(false);
  const [panNumber, setPanNumber] = useState('');
  const [panName, setPanName] = useState('');
  const [panDob, setPanDob] = useState('');
  const [panPhoto, setPanPhoto] = useState<string>('');

  const states = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu and Kashmir', 'Ladakh'];
  
  const districtsByState: { [key: string]: string[] } = {
    'Kerala': ['Alappuzha', 'Ernakulam', 'Idukki', 'Kannur', 'Kasaragod', 'Kollam', 'Kottayam', 'Kozhikode', 'Malappuram', 'Palakkad', 'Pathanamthitta', 'Thiruvananthapuram', 'Thrissur', 'Wayanad'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli', 'Tirunelveli', 'Erode', 'Vellore', 'Thoothukudi', 'Dindigul'],
    'Karnataka': ['Bengaluru Urban', 'Bengaluru Rural', 'Mysuru', 'Mangaluru', 'Hubli-Dharwad', 'Belagavi', 'Kalaburagi', 'Ballari', 'Davangere', 'Shivamogga'],
    'Maharashtra': ['Mumbai City', 'Mumbai Suburban', 'Pune', 'Nagpur', 'Thane', 'Nashik', 'Aurangabad', 'Solapur', 'Kolhapur', 'Sangli'],
    'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar', 'Junagadh', 'Gandhinagar', 'Kutch', 'Anand'],
    'Delhi': ['Central Delhi', 'East Delhi', 'New Delhi', 'North Delhi', 'North East Delhi', 'North West Delhi', 'South Delhi', 'South East Delhi', 'South West Delhi', 'West Delhi'],
  };

  const documentTypes = [
    { value: 'aadhaar', label: 'Aadhaar Card', icon: '🪪', numberLabel: 'Aadhaar Number', numberPlaceholder: '1234 5678 9012', maxLength: 12, needsDob: true },
    { value: 'pan', label: 'PAN Card', icon: '💳', numberLabel: 'PAN Number', numberPlaceholder: 'ABCDE1234F', maxLength: 10, needsDob: true },
    { value: 'driving', label: 'Driving License', icon: '🚗', numberLabel: 'License Number', numberPlaceholder: 'DL-1420110012345', maxLength: 20, needsDob: true },
    { value: 'voter', label: 'Voter ID', icon: '🗳️', numberLabel: 'Voter ID', numberPlaceholder: 'ABC1234567', maxLength: 15, needsDob: true }
  ];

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
    { icon: User, label: 'Profile', path: '/dashboard/affiliate/profile', active: true },
    { icon: HelpCircle, label: 'Help & Support', path: '/dashboard/affiliate/help', active: false },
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

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUserName(userData.full_name || userData.email || 'Affiliate');
    setAffiliateNumber(userData.referral_code || 'AFL' + Date.now().toString().slice(-6));
    setFormData(prev => ({ ...prev, full_name: userData.full_name || '', email: userData.email || '', phone: userData.phone || '', state: userData.state || '', district: userData.district || '', city: userData.city || '', pincode: userData.pincode || '', address_line1: userData.address_line1 || '' }));
    if (localStorage.getItem('darkMode') === 'true') setDarkMode(true);
  }, []);

  useEffect(() => { localStorage.setItem('darkMode', darkMode.toString()); }, [darkMode]);

  const handleLogout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); router.push('/login'); };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'state') setFormData(prev => ({ ...prev, [name]: value, district: '' }));
    else setFormData(prev => ({ ...prev, [name]: value }));
  };

  const fetchPincodeDetails = async (pincode: string) => {
    if (pincode.length === 6) {
      try {
        const res = await fetch('https://api.postalpincode.in/pincode/' + pincode);
        const data = await res.json();
        if (data[0]?.Status === 'Success' && data[0]?.PostOffice?.length > 0) {
          const d = data[0].PostOffice[0];
          setFormData(prev => ({ ...prev, city: d.Block || d.Name || '', district: d.District || '', state: d.State || '' }));
        }
      } catch (err) { console.log('Pincode fetch error'); }
    }
  };

  const handlePincodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value.replace(/\D/g, '').slice(0, 6);
    setFormData(prev => ({ ...prev, pincode: v }));
    if (v.length === 6) fetchPincodeDetails(v);
  };

  const startCamera = async (forField: string) => {
    setCaptureFor(forField); setCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: forField.includes('profile') ? 'user' : 'environment' } });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) { alert('Camera access denied'); setCameraActive(false); }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const v = videoRef.current, c = canvasRef.current;
      c.width = v.videoWidth; c.height = v.videoHeight;
      c.getContext('2d')?.drawImage(v, 0, 0);
      const photo = c.toDataURL('image/jpeg', 0.9);
      if (captureFor === 'profile') setProfilePic(photo);
      else if (captureFor === 'kyc-front') setKycFrontPhoto(photo);
      else if (captureFor === 'kyc-back') setKycBackPhoto(photo);
      else if (captureFor === 'bank-proof') setBankProofPhoto(photo);
      else if (captureFor === 'pan-photo') setPanPhoto(photo);
      stopCamera();
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
    setCameraActive(false); setCaptureFor('');
  };

  const fetchBankDetails = async (ifsc: string) => {
    if (ifsc.length === 11) {
      try {
        const res = await fetch('https://ifsc.razorpay.com/' + ifsc);
        const d = await res.json();
        if (d.BANK) { setBankName(d.BANK); setBranchName(d.BRANCH || ''); }
      } catch (err) { console.log('IFSC fetch error'); }
    }
  };

  const handleIfscChange = (v: string) => { const u = v.toUpperCase(); setIfscCode(u); if (u.length === 11) fetchBankDetails(u); };

  const handleProfileSubmit = async () => {
    if (!formData.full_name || !formData.phone || !formData.state || !formData.district) { setError('Fill all required fields'); return; }
    setLoading(true); setError('');
    try {
      const token = localStorage.getItem('token');
      await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000') + '/api/profile/update', {
        method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ ...formData, profile_pic: profilePic }),
      });
      localStorage.setItem('user', JSON.stringify({ ...JSON.parse(localStorage.getItem('user') || '{}'), ...formData }));
      setSuccess('Profile saved!'); setTimeout(() => { setSuccess(''); setActiveSection('kyc'); }, 1500);
    } catch (err) { setError('Network error'); }
    setLoading(false);
  };

  const handleKycSubmit = async () => {
    if (!kycDocNumber || !kycDocName) { setError('Enter document details'); return; }
    if (!kycFrontPhoto || !kycBackPhoto) { setError('Capture both sides of document'); return; }
    if (!pccFile) { setError('Upload PCC document'); return; }
    setLoading(true);
    setKycStatus('pending'); setSuccess('KYC submitted!');
    setTimeout(() => { setSuccess(''); setActiveSection('bank'); }, 1500);
    setLoading(false);
  };

  const handleBankSubmit = async () => {
    if (!accountNumber || !ifscCode || !accountHolderName) { setError('Fill all bank details'); return; }
    if (!bankProofPhoto) { setError('Capture bank proof'); return; }
    if (showPanSection && (!panNumber || !panPhoto)) { setError('Fill PAN details'); return; }
    setLoading(true);
    setBankStatus('pending'); setSuccess('Submitted! Under review.');
    setTimeout(() => setSuccess(''), 3000);
    setLoading(false);
  };

  const getStatusBadge = (s: string) => {
    if (s === 'approved') return <span className="text-xs px-3 py-1 bg-green-500 text-white rounded-full">✓ Approved</span>;
    if (s === 'pending') return <span className="text-xs px-3 py-1 bg-yellow-500 text-white rounded-full">⏱ Pending</span>;
    if (s === 'rejected') return <span className="text-xs px-3 py-1 bg-red-500 text-white rounded-full">✕ Rejected</span>;
    return <span className="text-xs px-3 py-1 bg-gray-300 text-gray-700 rounded-full">Not Submitted</span>;
  };

  const sections = [{ id: 'profile', icon: User, label: 'Profile', status: 'active' }, { id: 'kyc', icon: FileText, label: 'KYC', status: kycStatus }, { id: 'bank', icon: CreditCard, label: 'Bank', status: bankStatus }];
  const selectedDoc = documentTypes.find(d => d.value === kycDocType);

  return (
    <div className={`min-h-screen ${theme.bg}`}>
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 ${theme.sidebar} shadow-xl transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} border-r ${theme.border} flex flex-col`}>
        <div className={`p-4 border-b ${theme.border}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#EFAC35] rounded-xl flex items-center justify-center"><span className="text-white font-bold text-lg">F</span></div>
              <div><h1 className={`text-lg font-bold ${theme.text}`}>Flarize</h1><p className={`text-xs ${theme.textMuted}`}>Affiliate Portal</p></div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className={`lg:hidden ${theme.textMuted}`}><X className="w-5 h-5" /></button>
          </div>
        </div>
        <div className={`p-3 border-b ${theme.border}`}>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#EFAC35] rounded-full flex items-center justify-center text-white font-bold">{userName.charAt(0).toUpperCase()}</div>
            <div className="flex-1 min-w-0"><p className={`font-semibold text-sm ${theme.text} truncate`}>{userName}</p><p className={`text-xs ${theme.textMuted}`}>Active</p></div>
            <button onClick={() => setDarkMode(!darkMode)} className={`p-2 rounded-lg ${darkMode ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-100 text-gray-600'}`}>{darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}</button>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-2">
          {menuItems.map((item, i) => { const Icon = item.icon; return (<button key={i} onClick={() => { router.push(item.path); setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 text-sm ${item.active ? theme.menuActive : theme.menuInactive}`}><Icon className="w-5 h-5" /><span className="font-medium">{item.label}</span></button>); })}
        </nav>
        <div className={`p-2 border-t ${theme.border}`}><button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-500/10 text-sm"><LogOut className="w-5 h-5" /><span className="font-medium">Logout</span></button></div>
      </aside>

      <div className="lg:ml-64 min-h-screen">
        <header className={`lg:hidden ${theme.sidebar} p-4 flex items-center justify-between sticky top-0 z-40 border-b ${theme.border}`}>
          <button onClick={() => setSidebarOpen(true)} className={theme.text}><Menu className="w-6 h-6" /></button>
          <h1 className={`text-lg font-bold ${theme.text}`}>Profile</h1>
          <button onClick={() => setDarkMode(!darkMode)} className={`p-2 rounded-lg ${darkMode ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-100 text-gray-600'}`}>{darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}</button>
        </header>

        <main className="p-4 lg:p-6">
          <div className="max-w-4xl mx-auto">
            <div className="mb-6"><h1 className={`text-2xl lg:text-3xl font-bold ${theme.text}`}>Complete Your Profile</h1><p className={theme.textMuted}>Follow the steps to activate your account</p></div>
            
            {success && <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-xl mb-6 flex items-center gap-2"><CheckCircle className="w-5 h-5" />{success}</div>}
            {error && <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6 flex items-center gap-2"><AlertCircle className="w-5 h-5" />{error}</div>}

            <div className="grid grid-cols-3 gap-3 mb-6">
              {sections.map(s => (<button key={s.id} onClick={() => setActiveSection(s.id as any)} className={`p-4 rounded-2xl transition-all ${activeSection === s.id ? 'bg-[#EFAC35] text-white shadow-lg scale-105' : theme.card + ' border ' + theme.border + ' ' + theme.hover}`}>
                <div className="flex flex-col items-center gap-2"><div className={`w-12 h-12 rounded-full flex items-center justify-center ${activeSection === s.id ? 'bg-white/20' : 'bg-gray-100'}`}><s.icon className={`w-6 h-6 ${activeSection === s.id ? 'text-white' : theme.textMuted}`} /></div><p className={`font-bold text-sm ${activeSection === s.id ? 'text-white' : theme.text}`}>{s.label}</p>{s.id !== 'profile' && <div className="mt-1">{getStatusBadge(s.status)}</div>}</div>
              </button>))}
            </div>

            {activeSection === 'profile' && (
              <div className={`${theme.card} rounded-2xl border ${theme.border} p-6`}>
                <div className="bg-gradient-to-r from-[#EFAC35] to-[#D99A2B] text-white rounded-xl p-4 mb-6"><p className="text-sm opacity-80">Your Affiliate ID</p><p className="text-2xl font-bold">{affiliateNumber}</p></div>
                
                <div className="mb-6"><label className={`block text-sm font-bold ${theme.text} mb-3`}>Profile Photo</label><p className={`text-xs ${theme.textMuted} mb-3`}>📸 White background • Straight face</p>
                  <div className="flex justify-center">{profilePic ? (<div className="relative"><div className="w-32 h-32 rounded-full overflow-hidden border-4 border-green-500"><img src={profilePic} alt="Profile" className="w-full h-full object-cover" /></div><button onClick={() => startCamera('profile')} className="absolute bottom-0 right-0 bg-[#EFAC35] text-white p-3 rounded-full"><Camera className="w-5 h-5" /></button></div>) : (<button onClick={() => startCamera('profile')} className={`w-32 h-32 rounded-full border-4 border-dashed ${theme.border} flex flex-col items-center justify-center gap-2 hover:border-[#EFAC35]`}><Camera className="w-10 h-10 text-gray-400" /><span className="text-xs text-gray-500">Take Photo</span></button>)}</div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Full Name *</label><input type="text" name="full_name" value={formData.full_name} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`} placeholder="Enter full name" /></div>
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Phone *</label><input type="tel" name="phone" value={formData.phone} onChange={handleChange} maxLength={10} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`} placeholder="10-digit mobile" /></div>
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Email</label><input type="email" value={formData.email} disabled className={`w-full px-4 py-3 rounded-xl border ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'} cursor-not-allowed`} /></div>
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Alternate Phone</label><input type="tel" name="alternate_phone" value={formData.alternate_phone} onChange={handleChange} maxLength={10} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`} placeholder="Optional" /></div>
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Date of Birth</label><input type="date" name="date_of_birth" value={formData.date_of_birth} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`} /></div>
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Gender</label><select name="gender" value={formData.gender} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`}><option value="">Select</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select></div>
                </div>

                <h3 className={`text-lg font-bold ${theme.text} mb-4 flex items-center gap-2`}><MapPin className="w-5 h-5 text-[#EFAC35]" />Address Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="md:col-span-2"><label className={`block text-sm font-medium ${theme.text} mb-1`}>Address Line 1 *</label><input type="text" name="address_line1" value={formData.address_line1} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`} placeholder="House/Flat, Building, Street" /></div>
                  <div className="md:col-span-2"><label className={`block text-sm font-medium ${theme.text} mb-1`}>Address Line 2</label><input type="text" name="address_line2" value={formData.address_line2} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`} placeholder="Area, Colony (optional)" /></div>
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Landmark</label><input type="text" name="landmark" value={formData.landmark} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`} placeholder="Near..." /></div>
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>PIN Code *</label><input type="text" name="pincode" value={formData.pincode} onChange={handlePincodeChange} maxLength={6} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`} placeholder="6-digit PIN" /></div>
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>City *</label><input type="text" name="city" value={formData.city} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`} placeholder="City" /></div>
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>State *</label><select name="state" value={formData.state} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`}><option value="">Select State</option>{states.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>District *</label><select name="district" value={formData.district} onChange={handleChange} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`}><option value="">Select District</option>{formData.state && districtsByState[formData.state]?.map(d => <option key={d} value={d}>{d}</option>)}</select>{formData.state && !districtsByState[formData.state] && <input type="text" name="district" value={formData.district} onChange={handleChange} placeholder="Enter district" className={`w-full px-4 py-3 rounded-xl border ${theme.input} mt-2 focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`} />}</div>
                </div>

                <button onClick={handleProfileSubmit} disabled={loading} className="w-full bg-[#EFAC35] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#D99A2B] disabled:opacity-50 flex items-center justify-center gap-2">{loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <ChevronRight className="w-5 h-5" />}Continue to KYC</button>
              </div>
            )}

            {activeSection === 'kyc' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl p-6"><div className="flex items-center justify-between"><div><h2 className="text-2xl font-bold mb-1">Identity Verification</h2><p className="text-blue-100 text-sm">Secure your account with government ID</p></div>{getStatusBadge(kycStatus)}</div></div>

                <div className={`${theme.card} rounded-2xl border ${theme.border} p-6`}>
                  <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold">1</div><h3 className={`text-lg font-bold ${theme.text}`}>Choose ID Type</h3></div>
                  <div className="grid grid-cols-2 gap-3">{documentTypes.map(d => (<button key={d.value} onClick={() => { setKycDocType(d.value as any); setKycDocNumber(''); setKycDocName(''); setKycDocDob(''); }} className={`p-4 rounded-xl border-2 transition-all ${kycDocType === d.value ? 'border-blue-500 bg-blue-50' : theme.border + ' ' + theme.hover}`}><div className="flex flex-col items-center gap-2"><span className="text-3xl">{d.icon}</span><span className={`text-sm font-medium ${kycDocType === d.value ? 'text-blue-600' : theme.text}`}>{d.label}</span></div></button>))}</div>
                </div>

                <div className={`${theme.card} rounded-2xl border ${theme.border} p-6`}>
                  <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold">2</div><h3 className={`text-lg font-bold ${theme.text}`}>Enter Details</h3></div>
                  <div className="space-y-4">
                    <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>{selectedDoc?.numberLabel} *</label><input type="text" value={kycDocNumber} onChange={e => setKycDocNumber(e.target.value)} maxLength={selectedDoc?.maxLength} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-purple-500 focus:outline-none`} placeholder={selectedDoc?.numberPlaceholder} /></div>
                    <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Name (As per document) *</label><input type="text" value={kycDocName} onChange={e => setKycDocName(e.target.value)} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-purple-500 focus:outline-none`} placeholder="Exact name on document" /></div>
                    {selectedDoc?.needsDob && <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Date of Birth *</label><input type="date" value={kycDocDob} onChange={e => setKycDocDob(e.target.value)} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-purple-500 focus:outline-none`} /></div>}
                  </div>
                </div>

                <div className={`${theme.card} rounded-2xl border ${theme.border} p-6`}>
                  <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 bg-[#EFAC35] text-white rounded-full flex items-center justify-center font-bold">3</div><h3 className={`text-lg font-bold ${theme.text}`}>Capture Photos</h3></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><div className="flex items-center justify-between mb-2"><label className={`text-sm font-medium ${theme.text}`}>Front Side *</label>{kycFrontPhoto && <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">✓ Done</span>}</div>{kycFrontPhoto ? <div className="relative group"><img src={kycFrontPhoto} alt="Front" className="w-full h-48 object-cover rounded-xl border-4 border-green-500" /><button onClick={() => startCamera('kyc-front')} className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-xl"><Camera className="w-10 h-10 text-white" /></button></div> : <button onClick={() => startCamera('kyc-front')} className={`w-full h-48 rounded-xl border-2 border-dashed ${theme.border} flex flex-col items-center justify-center gap-2 hover:border-[#EFAC35]`}><Camera className="w-12 h-12 text-gray-400" /><span className={theme.textMuted}>Tap to Capture</span></button>}</div>
                    <div><div className="flex items-center justify-between mb-2"><label className={`text-sm font-medium ${theme.text}`}>Back Side *</label>{kycBackPhoto && <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">✓ Done</span>}</div>{kycBackPhoto ? <div className="relative group"><img src={kycBackPhoto} alt="Back" className="w-full h-48 object-cover rounded-xl border-4 border-green-500" /><button onClick={() => startCamera('kyc-back')} className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-xl"><Camera className="w-10 h-10 text-white" /></button></div> : <button onClick={() => startCamera('kyc-back')} className={`w-full h-48 rounded-xl border-2 border-dashed ${theme.border} flex flex-col items-center justify-center gap-2 hover:border-blue-500`}><Camera className="w-12 h-12 text-gray-400" /><span className={theme.textMuted}>Tap to Capture</span></button>}</div>
                  </div>
                </div>

                <div className={`${theme.card} rounded-2xl border-2 border-red-200 p-6 ${darkMode ? 'bg-red-500/10' : 'bg-red-50'}`}>
                  <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 bg-red-500 text-white rounded-full flex items-center justify-center font-bold">4</div><div><h3 className={`text-lg font-bold ${theme.text}`}>Police Clearance Certificate</h3><p className="text-xs text-red-600">⚠️ Mandatory</p></div></div>
                  <div className={`${theme.card} rounded-xl p-4 border ${theme.border}`}><div className="flex items-center gap-3 mb-3"><Shield className="w-8 h-8 text-red-500" /><div><p className={`font-medium ${theme.text}`}>Upload PCC *</p><p className={`text-xs ${theme.textMuted}`}>PDF, JPG, PNG (Max 5MB)</p></div></div><input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setPccFile(e.target.files?.[0] || null)} className={`w-full px-4 py-3 rounded-xl border ${theme.input} file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-red-500 file:text-white file:font-bold file:cursor-pointer`} />{pccFile && <div className="mt-3 p-3 bg-green-100 rounded-xl flex items-center gap-2"><CheckCircle className="w-5 h-5 text-green-600" /><span className="text-green-800 font-medium text-sm">{pccFile.name}</span></div>}</div>
                </div>

                <button onClick={handleKycSubmit} disabled={loading} className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">{loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <CheckCircle className="w-5 h-5" />}Submit for Verification</button>
              </div>
            )}

            {activeSection === 'bank' && (
              <div className={`${theme.card} rounded-2xl border ${theme.border} p-6`}>
                <div className="flex items-center justify-between mb-6"><h2 className={`text-xl font-bold ${theme.text}`}>Banking Details</h2>{getStatusBadge(bankStatus)}</div>
                
                <div className="space-y-4 mb-6">
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Account Holder Name *</label><input type="text" value={accountHolderName} onChange={e => setAccountHolderName(e.target.value)} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`} placeholder="As per bank" /></div>
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Account Number *</label><input type="text" value={accountNumber} onChange={e => setAccountNumber(e.target.value)} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`} placeholder="Account number" /></div>
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>IFSC Code *</label><input type="text" value={ifscCode} onChange={e => handleIfscChange(e.target.value)} maxLength={11} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none uppercase`} placeholder="11-character IFSC" /></div>
                  <div className="grid grid-cols-2 gap-4"><div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Bank Name</label><input type="text" value={bankName} disabled className={`w-full px-4 py-3 rounded-xl border ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'}`} placeholder="Auto-filled" /></div><div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Branch</label><input type="text" value={branchName} disabled className={`w-full px-4 py-3 rounded-xl border ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'}`} placeholder="Auto-filled" /></div></div>
                  <div><label className={`block text-sm font-medium ${theme.text} mb-1`}>UPI ID (Optional)</label><input type="text" value={upiId} onChange={e => setUpiId(e.target.value)} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-[#EFAC35] focus:outline-none`} placeholder="yourname@upi" /></div>
                  <div><label className={`block text-sm font-medium ${theme.text} mb-2`}>Bank Proof *</label>{bankProofPhoto ? <div className="relative group"><img src={bankProofPhoto} alt="Bank" className="w-full h-48 object-cover rounded-xl border-4 border-green-500" /><button onClick={() => startCamera('bank-proof')} className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-xl"><Camera className="w-10 h-10 text-white" /></button></div> : <button onClick={() => startCamera('bank-proof')} className={`w-full h-48 rounded-xl border-2 border-dashed ${theme.border} flex flex-col items-center justify-center gap-2 hover:border-[#EFAC35]`}><Camera className="w-12 h-12 text-gray-400" /><span className={theme.textMuted}>Capture Passbook/Cheque</span></button>}</div>
                </div>

                <div className={`border-t ${theme.border} pt-6`}>
                  <button onClick={() => setShowPanSection(!showPanSection)} className={`w-full flex items-center justify-between p-4 rounded-xl ${darkMode ? 'bg-blue-500/10' : 'bg-blue-50'} hover:shadow-md`}><div className="flex items-center gap-3"><div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center"><CreditCard className="w-5 h-5 text-white" /></div><div className="text-left"><p className={`font-bold ${theme.text}`}>PAN Card Details</p><p className={`text-xs ${theme.textMuted}`}>Optional</p></div></div><ChevronRight className={`w-5 h-5 ${theme.textMuted} ${showPanSection ? 'rotate-90' : ''}`} /></button>
                  {showPanSection && (<div className={`mt-4 p-4 rounded-xl ${darkMode ? 'bg-blue-500/10' : 'bg-blue-50'} space-y-4`}><div><label className={`block text-sm font-medium ${theme.text} mb-1`}>PAN Number *</label><input type="text" value={panNumber} onChange={e => setPanNumber(e.target.value.toUpperCase())} maxLength={10} className={`w-full px-4 py-3 rounded-xl border ${theme.input} uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none`} placeholder="ABCDE1234F" /></div><div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Name on PAN *</label><input type="text" value={panName} onChange={e => setPanName(e.target.value)} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-blue-500 focus:outline-none`} placeholder="As per PAN" /></div><div><label className={`block text-sm font-medium ${theme.text} mb-1`}>Date of Birth *</label><input type="date" value={panDob} onChange={e => setPanDob(e.target.value)} className={`w-full px-4 py-3 rounded-xl border ${theme.input} focus:ring-2 focus:ring-blue-500 focus:outline-none`} /></div><div><label className={`block text-sm font-medium ${theme.text} mb-2`}>PAN Photo *</label>{panPhoto ? <div className="relative group"><img src={panPhoto} alt="PAN" className="w-full h-48 object-cover rounded-xl border-4 border-green-500" /><button onClick={() => startCamera('pan-photo')} className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-xl"><Camera className="w-10 h-10 text-white" /></button></div> : <button onClick={() => startCamera('pan-photo')} className={`w-full h-48 rounded-xl border-2 border-dashed ${theme.border} flex flex-col items-center justify-center gap-2 hover:border-blue-500`}><Camera className="w-10 h-10 text-gray-400" /><span className={theme.textMuted}>Capture PAN</span></button>}</div></div>)}
                </div>

                <button onClick={handleBankSubmit} disabled={loading} className="w-full mt-6 bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">{loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <CheckCircle className="w-5 h-5" />}Complete Submission</button>
              </div>
            )}
          </div>
        </main>
      </div>

      {cameraActive && (<div className="fixed inset-0 bg-black/95 flex items-center justify-center z-50 p-4"><div className={`${theme.card} rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col`}><h3 className={`text-xl font-bold ${theme.text} mb-4 text-center`}>📸 Capture Photo</h3><div className="relative bg-black rounded-xl overflow-hidden mb-4 flex-1"><video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" /><canvas ref={canvasRef} className="hidden" /></div><div className="flex gap-4"><button onClick={stopCamera} className={`flex-1 py-4 rounded-xl font-bold ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-200 text-gray-700'}`}>Cancel</button><button onClick={capturePhoto} className="flex-1 bg-[#EFAC35] text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2"><Camera className="w-5 h-5" />Capture</button></div></div></div>)}
      
      <button onClick={() => router.push('/dashboard/affiliate/chat')} className="fixed bottom-6 right-6 w-14 h-14 bg-[#EFAC35] rounded-full shadow-xl flex items-center justify-center text-white hover:bg-[#D99A2B] z-40 hover:scale-110"><MessageCircle className="w-6 h-6" /></button>
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
    </div>
  );
}