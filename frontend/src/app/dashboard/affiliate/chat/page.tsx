'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, Send, MessageCircle, Sun, Moon, Bot, User,
  Sparkles, FileText, DollarSign, HelpCircle, BookOpen
} from 'lucide-react';

interface Message {
  id: number;
  type: 'user' | 'bot';
  text: string;
  time: string;
}

export default function AIChatPage() {
  const router = useRouter();
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [userName, setUserName] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const quickPrompts = [
    { icon: FileText, label: 'Submit a lead', prompt: 'How do I submit a new lead?' },
    { icon: DollarSign, label: 'Check earnings', prompt: 'What are my current earnings?' },
    { icon: Sparkles, label: 'Commission info', prompt: 'Explain the commission structure' },
    { icon: HelpCircle, label: 'KYC help', prompt: 'What documents do I need for KYC?' },
    { icon: BookOpen, label: 'Training', prompt: 'Show me training resources' },
  ];

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUserName(userData.full_name || userData.email || 'Affiliate');
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode === 'true') {
      setDarkMode(true);
    }

    // Initial greeting
    const greeting: Message = {
      id: 1,
      type: 'bot',
      text: `Hi ${userData.full_name || 'there'}! 👋 I'm Flarize AI Assistant. I'm here to help you with:\n\n• Submitting leads\n• Checking commission\n• Understanding KYC process\n• Tracking earnings\n• General questions\n\nHow can I help you today?`,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([greeting]);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode.toString());
  }, [darkMode]);

  const handleSendMessage = (text?: string) => {
    const msgText = text || message;
    if (!msgText.trim()) return;

    const newUserMessage: Message = {
      id: Date.now(),
      type: 'user',
      text: msgText,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, newUserMessage]);
    setMessage('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      let response = "I'm here to help! Could you please provide more details about your question?";
      const lowerMsg = msgText.toLowerCase();

      if (lowerMsg.includes('lead') || lowerMsg.includes('submit')) {
        response = "📋 **How to Submit a Lead:**\n\n1. Click 'Submit Lead' in the sidebar\n2. Fill in customer details:\n   • Name & Phone\n   • Email & Location\n   • Property type\n3. Add any notes\n4. Click Submit!\n\nYour lead will be tracked in 'My Leads' section.";
      } else if (lowerMsg.includes('commission') || lowerMsg.includes('earning') || lowerMsg.includes('incentive')) {
        response = "💰 **Commission Structure:**\n\n• **Bronze** (0-5 conversions): 15%\n• **Silver** (6-15 conversions): 18%\n• **Gold** (16-30 conversions): 22%\n• **Platinum** (31+ conversions): 25%\n\nBonuses available for:\n✓ First conversion: ₹1,000\n✓ 10 conversions/month: ₹5,000\n✓ Top performer: ₹10,000";
      } else if (lowerMsg.includes('kyc') || lowerMsg.includes('document') || lowerMsg.includes('verification')) {
        response = "📄 **KYC Requirements:**\n\n**Required Documents:**\n1. Government ID (Aadhaar/PAN/Passport)\n2. Address Proof\n3. Bank Account Details\n4. Passport Photo\n\n**Steps:**\n1. Go to Profile → KYC Section\n2. Upload documents\n3. Wait for verification (24-48 hrs)\n4. Start earning!";
      } else if (lowerMsg.includes('payment') || lowerMsg.includes('withdraw') || lowerMsg.includes('wallet')) {
        response = "💳 **Payment Information:**\n\n• Minimum withdrawal: ₹1,000\n• Processing time: 3-5 business days\n• Payment methods: Bank Transfer, UPI\n\n**To withdraw:**\n1. Go to Wallet\n2. Click 'Withdraw'\n3. Enter amount\n4. Confirm bank details\n5. Submit request";
      } else if (lowerMsg.includes('training') || lowerMsg.includes('learn') || lowerMsg.includes('course')) {
        response = "📚 **Training Resources:**\n\n**Available Courses:**\n1. Solar Basics 101\n2. Lead Conversion Mastery\n3. Customer Communication\n4. Objection Handling\n5. Closing Techniques\n\nAccess via Training section in sidebar. Complete courses to unlock badges and bonuses!";
      } else if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey')) {
        response = `Hello ${userName}! 😊 How can I assist you today?\n\nYou can ask me about:\n• Lead submission\n• Commission & earnings\n• KYC verification\n• Training materials\n• Payment & withdrawals`;
      } else if (lowerMsg.includes('thank')) {
        response = "You're welcome! 😊 Is there anything else I can help you with?";
      }

      const botMessage: Message = {
        id: Date.now() + 1,
        type: 'bot',
        text: response,
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMessage]);
    }, 1200);
  };

  const theme = {
    bg: darkMode ? 'bg-[#0f172a]' : 'bg-[#FFFDF7]',
    card: darkMode ? 'bg-[#1e293b]' : 'bg-white',
    text: darkMode ? 'text-white' : 'text-gray-800',
    textMuted: darkMode ? 'text-gray-400' : 'text-gray-500',
    border: darkMode ? 'border-gray-700' : 'border-gray-200',
    input: darkMode ? 'bg-gray-700 text-white placeholder-gray-400' : 'bg-gray-100 text-gray-800',
  };

  return (
    <div className={`min-h-screen ${theme.bg} flex flex-col`}>
      {/* Header */}
      <header className={`${theme.card} border-b ${theme.border} px-4 py-4 sticky top-0 z-10`}>
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => router.push('/dashboard/affiliate')}
              className={`p-2 rounded-xl ${theme.border} border ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition`}
            >
              <ArrowLeft className={`w-5 h-5 ${theme.text}`} />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[#EFAC35] rounded-xl flex items-center justify-center shadow-lg">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className={`font-bold text-lg ${theme.text}`}>Flarize AI Assistant</h1>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  <span className={`text-sm ${theme.textMuted}`}>Online - Always here to help</span>
                </div>
              </div>
            </div>
          </div>
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className={`p-3 rounded-xl ${darkMode ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-100 text-gray-600'} transition`}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-3 max-w-[85%] ${msg.type === 'user' ? 'flex-row-reverse' : ''}`}>
                {/* Avatar */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-md ${
                  msg.type === 'user' ? 'bg-[#EFAC35]' : 'bg-[#EFAC35]'
                }`}>
                  {msg.type === 'user' ? (
                    <span className="text-white font-bold">{userName.charAt(0).toUpperCase()}</span>
                  ) : (
                    <Bot className="w-5 h-5 text-white" />
                  )}
                </div>
                {/* Message */}
                <div className={`p-4 rounded-2xl ${
                  msg.type === 'user' 
                    ? 'bg-[#EFAC35] text-white rounded-tr-md' 
                    : `${theme.card} ${theme.text} border ${theme.border} rounded-tl-md shadow-sm`
                }`}>
                  <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                  <p className={`text-xs mt-2 ${msg.type === 'user' ? 'text-white/60' : theme.textMuted}`}>
                    {msg.time}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex gap-3 max-w-[85%]">
                <div className="w-10 h-10 rounded-full bg-[#EFAC35] flex items-center justify-center flex-shrink-0 shadow-md">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className={`${theme.card} border ${theme.border} p-4 rounded-2xl rounded-tl-md shadow-sm`}>
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 bg-[#EFAC35] rounded-full animate-bounce"></span>
                    <span className="w-2.5 h-2.5 bg-[#EFAC35] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                    <span className="w-2.5 h-2.5 bg-[#EFAC35] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Quick Prompts */}
      {messages.length <= 2 && (
        <div className="px-4 pb-4">
          <div className="max-w-4xl mx-auto">
            <p className={`text-sm ${theme.textMuted} mb-3`}>Quick actions:</p>
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((prompt, index) => {
                const Icon = prompt.icon;
                return (
                  <button
                    key={index}
                    onClick={() => handleSendMessage(prompt.prompt)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border ${theme.border} ${theme.card} ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-[#FFF8E7]'} transition`}
                  >
                    <Icon className="w-4 h-4 text-[#EFAC35]" />
                    <span className={`text-sm font-medium ${theme.text}`}>{prompt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className={`${theme.card} border-t ${theme.border} p-4 sticky bottom-0`}>
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-3">
            <input
              ref={inputRef}
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type your question..."
              className={`flex-1 px-5 py-4 ${theme.input} rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-[#EFAC35]`}
            />
            <button 
              onClick={() => handleSendMessage()}
              disabled={!message.trim()}
              className={`w-14 h-14 rounded-xl flex items-center justify-center text-white transition shadow-lg ${
                message.trim() ? 'bg-[#EFAC35] hover:bg-[#D99A2B]' : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              <Send className="w-6 h-6" />
            </button>
          </div>
          <p className={`text-center text-xs ${theme.textMuted} mt-3`}>
            AI Assistant • Instant answers to your questions
          </p>
        </div>
      </div>
    </div>
  );
}