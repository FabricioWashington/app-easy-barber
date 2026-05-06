import React from 'react';

export default function ChatBubble({ role, text }) {
  const isBot = role === 'bot';
  return (
    <div style={{
      display: 'flex',
      justifyContent: isBot ? 'flex-start' : 'flex-end',
      marginBottom: 8,
      padding: '0 16px',
    }}>
      <div style={{
        maxWidth: '80%',
        backgroundColor: isBot ? 'var(--primary)' : 'var(--surface-el)',
        color: isBot ? '#1a1000' : 'var(--text)',
        borderRadius: isBot ? '18px 18px 18px 4px' : '18px 18px 4px 18px',
        padding: '12px 16px',
        fontSize: 15,
        lineHeight: 1.5,
        fontWeight: isBot ? '500' : '400',
      }}>
        {text}
      </div>
    </div>
  );
}
