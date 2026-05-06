import React from 'react';

export default function BarberPicker({ barbeiros, onSelect }) {
  return (
    <div style={{ padding: '0 16px 12px' }}>
      <div style={{ fontSize: 11, color: 'var(--text-subtle)', letterSpacing: 1, marginBottom: 8 }}>
        SELECIONE O PROFISSIONAL:
      </div>
      {barbeiros.map((b) => (
        <div
          key={b.id}
          onClick={() => onSelect(b)}
          style={{
            display: 'flex', alignItems: 'center', gap: 14,
            backgroundColor: 'var(--surface-el)', borderRadius: 12,
            padding: '12px 16px', marginBottom: 8,
            border: '1px solid var(--border)', cursor: 'pointer',
          }}
        >
          <div style={{
            width: 40, height: 40, borderRadius: 20,
            backgroundColor: 'var(--primary-muted)',
            border: '1px solid var(--primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 17, fontWeight: '700', color: 'var(--primary)',
          }}>
            {b.nome.charAt(0).toUpperCase()}
          </div>
          <span style={{ fontSize: 15, color: 'var(--text)', fontWeight: '600' }}>{b.nome}</span>
        </div>
      ))}
    </div>
  );
}
