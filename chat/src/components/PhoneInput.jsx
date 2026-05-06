import React, { useState } from 'react';

export default function PhoneInput({ onSend }) {
  const [value, setValue] = useState('');

  return (
    <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', backgroundColor: 'var(--bg)' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        <div style={{
          backgroundColor: 'var(--surface-el)', border: '1px solid var(--border)',
          borderRadius: 12, padding: '14px 12px', fontSize: 20,
        }}>🇧🇷</div>
        <input
          type="tel"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && value.trim() && onSend(value.trim())}
          placeholder="Telefone"
          style={{
            flex: 1, backgroundColor: 'var(--surface-el)',
            border: '1px solid var(--border)', borderRadius: 12,
            padding: '14px 16px', fontSize: 15, color: 'var(--text)',
          }}
        />
      </div>
      <button
        onClick={() => value.trim() && onSend(value.trim())}
        style={{
          width: '100%', backgroundColor: 'var(--surface-el)',
          borderRadius: 12, padding: 14, fontSize: 15, color: 'var(--text-muted)',
          border: '1px solid var(--border)',
        }}
      >
        Enviar
      </button>
    </div>
  );
}
