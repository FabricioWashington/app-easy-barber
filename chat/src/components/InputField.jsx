import React, { useState } from 'react';

export default function InputField({ placeholder, type = 'text', onSend, extraButton }) {
  const [value, setValue] = useState('');

  function handleSend() {
    if (!value.trim()) return;
    onSend(value.trim());
    setValue('');
  }

  return (
    <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', backgroundColor: 'var(--bg)' }}>
      <input
        type={type}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        placeholder={placeholder}
        style={{
          width: '100%', backgroundColor: 'var(--surface-el)',
          border: '1px solid var(--border)', borderRadius: 12,
          padding: '14px 16px', fontSize: 15, color: 'var(--text)',
          marginBottom: 8,
        }}
      />
      <button
        onClick={handleSend}
        style={{
          width: '100%', backgroundColor: 'var(--surface-el)',
          borderRadius: 12, padding: 14, fontSize: 15,
          color: 'var(--text-muted)', fontWeight: '500',
        }}
      >
        Enviar
      </button>
      {extraButton}
    </div>
  );
}
