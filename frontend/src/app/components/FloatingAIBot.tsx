// Save this as: src/components/FloatingChatButton.tsx

'use client';

import { useRouter } from 'next/navigation';
import { MessageCircle } from 'lucide-react';

export default function FloatingChatButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push('/dashboard/affiliate/chat')}
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        width: '64px',
        height: '64px',
        zIndex: 10000,
        background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
        borderRadius: '50%',
        border: 'none',
        boxShadow: '0 10px 30px rgba(139, 92, 246, 0.4)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'transform 0.2s',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.1)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
      aria-label="Open AI Assistant Chat"
    >
      <MessageCircle style={{ width: '32px', height: '32px', color: 'white' }} />
      <span style={{
        position: 'absolute',
        top: '-4px',
        right: '-4px',
        width: '20px',
        height: '20px',
        background: '#ef4444',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '12px',
        fontWeight: 'bold',
        color: 'white'
      }}>!</span>
    </button>
  );
}